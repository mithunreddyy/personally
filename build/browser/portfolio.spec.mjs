import { expect, test } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test('home links reach prerendered pages and the games', async ({ page }) => {
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  for (const [tile, destination] of Object.entries({
    '#tile-about': '/cv',
    '#tile-sieve': '/work/sieve',
    '#tile-stepboard': '/work/stepboard',
    '#tile-dropster': '/work/dropster',
    '#tile-nook': '/work/nook',
    '.nest-head': '/writing',
    '.nest-posts a': '/blog/chatgpt-has-no-zdr',
    '#tile-stack': '/stack',
    '#tile-activity': '/activity',
    '#tile-play': '/#games',
  })) {
    await page.goto('/');
    await page.locator(tile).first().click();
    await expect(page).toHaveURL(url => url.pathname + url.hash === destination);
    if (destination === '/#games') await expect(page.locator('#games')).toBeVisible();
    else await expect(page.getByRole('heading', { level: 1 })).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test('pause survives navigation and results stay visible with reduced motion', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Pause the live tiles' }).click();
  await page.locator('#tile-sieve').click();
  await expect(page).toHaveURL(/\/work\/sieve$/);
  await page.locator('.band-start').click();
  await expect(page.getByRole('button', { name: 'Play the live tiles' })).toBeVisible();
  await expect(page.locator('.tiles')).toHaveAttribute('data-still', 'true');
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.reload();
  await expect(page.locator('.tiles')).toHaveAttribute('data-still', 'true');
  await expect(page.locator('#tile-sieve .t-result')).toBeVisible();
  await expect(page.locator('#tile-dropster .t-result')).toBeVisible();
});

test('clicks during a page change: a repeat is ignored, another page is opened next', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Pause the live tiles' }).waitFor();
  const before = await page.evaluate(() => history.length);
  await page.locator('#tile-sieve').evaluate(tile => { tile.click(); tile.click(); });
  await expect(page).toHaveURL(/\/work\/sieve$/);
  await page.waitForTimeout(1500);
  expect(await page.evaluate(() => history.length)).toBe(before + 1);
  await page.goto('/');
  await page.getByRole('button', { name: 'Pause the live tiles' }).waitFor();
  await page.evaluate(() => {
    document.querySelector('#tile-sieve').click();
    document.querySelector('#tile-nook').click();
  });
  await expect(page).toHaveURL(/\/work\/nook$/);
});

test('the way back stays clickable while the title sets', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Pause the live tiles' }).waitFor();
  await page.locator('#tile-sieve').click();
  await page.locator('.band-start').waitFor();
  const covered = await page.evaluate(async () => {
    const start = document.querySelector('.band-start');
    const by = new Set();
    for (const began = performance.now(); performance.now() - began < 1500; ) {
      const box = start.getBoundingClientRect();
      const top = document.elementFromPoint(box.x + box.width / 2, box.y + box.height / 2);
      // The browser reports the page itself while the band grows; the next test clicks through that
      if (!start.contains(top) && !(top === document.documentElement && top.dataset.vt)) by.add(top?.outerHTML.slice(0, 80));
      await new Promise(requestAnimationFrame);
    }
    return [...by];
  });
  expect(covered).toEqual([]);
});

test('a click on Start while the band is still growing goes back', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Pause the live tiles' }).waitFor();
  await page.locator('#tile-sieve').click();
  const at = await page.waitForFunction(() => {
    const start = document.querySelector('.band-start');
    if (!start || !document.documentElement.dataset.vt) return null;
    const box = start.getBoundingClientRect();
    return { x: box.x + box.width / 2, y: box.y + box.height / 2 };
  });
  const { x, y } = await at.jsonValue();
  await page.mouse.click(x, y);
  await expect(page).toHaveURL(/\/$/, { timeout: 4000 });
});

test('every project tile shows its result or what it is, at every width', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  for (const width of [320, 375, 520, 720, 721, 844, 960, 961, 1024, 1440]) {
    await page.setViewportSize({ width, height: 820 });
    const wrong = await page.locator('.t-proj').evaluateAll(tiles => tiles.flatMap(tile => {
      const box = tile.getBoundingClientRect();
      const lines = [...tile.querySelectorAll('.t-short, .t-result, .t-sm')].map(line => line.getBoundingClientRect()).filter(line => line.height > 1);
      const proof = tile.querySelector('.t-result') ? [...tile.querySelectorAll('.t-short, .t-result')].filter(line => line.offsetHeight > 1).length === 1 : lines.length > 0;
      return proof && lines.every(line => line.right <= box.right && line.bottom <= box.bottom) ? [] : [tile.id];
    }));
    expect(wrong, `hidden, doubled or cut off at ${width}px`).toEqual([]);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
  }
});

test('light mode stays light when the browser darkens pages by itself', async ({ page }) => {
  await page.addInitScript(() => localStorage.setItem('theme', 'light'));
  await page.goto('/');
  const plain = await page.screenshot({ clip: { x: 0, y: 0, width: 8, height: 8 } });
  await (await page.context().newCDPSession(page)).send('Emulation.setAutoDarkModeOverride', { enabled: true });
  await page.reload();
  expect(await page.screenshot({ clip: { x: 0, y: 0, width: 8, height: 8 } })).toEqual(plain);
});

test('mobile introduction is visible without an entrance animation', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 820 });
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await page.goto('/');
  const about = page.locator('#tile-about');
  await expect(about).toHaveCSS('animation-name', 'none');
  await expect(about).toHaveCSS('opacity', '1');
});

test('keyboard users can skip navigation, use the CV and dismiss the command menu', async ({ page }) => {
  await page.goto('/cv');
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Skip to content' })).toBeFocused();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  const theme = page.getByRole('button', { name: /^(Light|Dark) mode$/ });
  await expect(async () => {
    if ((await theme.textContent()).includes('Light mode')) await theme.click();
    await expect(theme).toHaveAccessibleName('Dark mode', { timeout: 500 });
  }).toPass({ timeout: 7000 });
  const turn = page.getByRole('button', { name: 'Turn over Pentagram InfoTech' });
  await turn.focus();
  await page.keyboard.press('Space');
  await expect(turn).toHaveAttribute('aria-pressed', 'true');
  const download = page.waitForEvent('download');
  await page.getByRole('link', { name: 'Download CV PDF' }).press('Enter');
  expect((await download).suggestedFilename()).toMatch(/\.pdf$/);
  const menu = page.getByRole('button', { name: /menu/i });
  await menu.click();
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('dialog')).toBeHidden();
  await expect(menu).toBeFocused();
});

test('a CV tile turns when pressed, stays turned, and turns home', async ({ page }) => {
  await page.goto('/cv');
  await page.getByRole('button', { name: 'Pause the live tiles' }).click();
  const tile = page.locator('.cv-job', { hasText: 'Zensar' });
  const words = tile.locator('.cv-back');
  await expect(words).toHaveCSS('opacity', '0');
  await tile.click({ position: { x: 60, y: 60 } });
  await expect(words).toHaveCSS('opacity', '1');
  await page.mouse.move(0, 0);
  await page.waitForTimeout(1500);
  await expect(tile).toHaveAttribute('data-side', 'back');
  await tile.locator('.t-turn').press('Enter');
  await expect(words).toHaveCSS('opacity', '0');
});

test('CV tiles fit their words and leave no holes, and groups that touch differ in colour', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/cv');
  for (const width of [320, 360, 390, 430, 600, 641, 768, 844, 1041, 1440]) {
    await page.setViewportSize({ width, height: 900 });
    const faults = await page.evaluate(() => {
      const tiles = [...document.querySelectorAll('.cv-t')].map(el => ({ el, box: el.getBoundingClientRect(), tone: el.className.match(/tone-[\w-]+/)[0], bg: getComputedStyle(el).backgroundColor }));
      const out = [];
      for (const [i, a] of tiles.entries()) {
        for (const e of a.el.querySelectorAll('.cv-front *, .cv-back *, :scope > span')) {
          if (e.closest('.sr-only')) continue;
          const r = e.getBoundingClientRect();
          if (r.right > a.box.right + 1 || r.left < a.box.left - 1 || r.bottom > a.box.bottom + 1 || r.top < a.box.top - 1 || e.scrollWidth > e.clientWidth + 1 && e.clientWidth) out.push(`cut: ${e.textContent.slice(0, 30)}`);
        }
        for (const b of tiles.slice(i + 1)) {
          const near = a.box.left < b.box.right + 14 && b.box.left < a.box.right + 14 && a.box.top < b.box.bottom + 14 && b.box.top < a.box.bottom + 14;
          if (near && a.tone !== b.tone && a.bg === b.bg) out.push(`alike: ${a.tone} / ${b.tone}`);
        }
      }
      const grid = document.querySelector('.cv-grid').getBoundingClientRect();
      for (let y = grid.top + 20; y < grid.bottom; y += 20) {
        for (let x = grid.left + 20; x < grid.right; x += 20) {
          if (!tiles.some(({ box }) => x > box.left - 12 && x < box.right + 12 && y > box.top - 12 && y < box.bottom + 12)) out.push(`hole at ${Math.round(x)},${Math.round(y)}`);
        }
      }
      return out.slice(0, 6);
    });
    expect.soft(faults, `${width}px`).toEqual([]);
  }
});

test('an opening tile stays solid while the page changes', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Pause the live tiles' }).waitFor();
  const old = await page.evaluate(() => new Promise(resolve => {
    const start = document.startViewTransition;
    document.startViewTransition = change => {
      const transition = start.call(document, change);
      transition.ready.then(() => {
        const style = getComputedStyle(document.documentElement, '::view-transition-old(app-band)');
        resolve([style.animationName, style.opacity]);
      });
      return transition;
    };
    document.querySelector('#tile-sieve').click();
  }));
  expect(old).toEqual(['none', '1']);
});

for (const route of ['/', '/brief', '/cv', '/work/sieve', '/writing', '/stack', '/activity']) {
  for (const [theme, width] of [['dark', 320], ['light', 1440]]) {
    test(`accessibility on ${route} at ${width}px in ${theme}`, async ({ page }) => {
      await page.setViewportSize({ width, height: 850 });
      await page.emulateMedia({ reducedMotion: 'reduce' });
      await page.addInitScript(theme => localStorage.setItem('theme', theme), theme);
      await page.goto(route);
      const appearance = page.getByRole('button', { name: /^(Light|Dark) mode$/ });
      await expect(appearance).toHaveAccessibleName(theme === 'dark' ? 'Light mode' : 'Dark mode');
      await page.evaluate(() => document.fonts.ready);
      expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(width);
      const result = await new AxeBuilder({ page }).withTags([
        'wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa',
      ]).analyze();
      expect(result.violations.map(({ id, impact, nodes }) => ({
        id, impact, targets: nodes.map(node => node.target),
      }))).toEqual([]);
    });
  }
}

test('a stamp travels in the email link and reopens for editing', async ({ page, context }) => {
  await context.grantPermissions(['clipboard-read', 'clipboard-write']);
  await page.goto('/?stamp=invalid#contact');
  await expect(page.locator('#contact a[href^="mailto:"]')).toHaveAttribute('href', /^mailto:[^?]+$/);
  const opener = page.locator('.stamp-open');
  await opener.press('Enter');
  const editor = page.getByRole('dialog');
  await editor.getByText('Clear').click();
  const pixel = editor.getByRole('button', { name: 'Row 1, column 1' });
  await pixel.press('ArrowDown');
  await expect(editor.getByRole('button', { name: 'Row 2, column 1' })).toBeFocused();
  await pixel.press('Space');
  await expect(pixel).toHaveAttribute('aria-pressed', 'true');
  const draft = await editor.getByRole('link', { name: 'Email me' }).getAttribute('href');
  const link = new URL(draft).searchParams.get('body');
  expect(link).toMatch(/\?stamp=1000000#contact$/);
  await editor.getByText('Copy link').click();
  await expect(editor.getByRole('status')).toHaveText('Stamp link copied');
  expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(link);
  await page.keyboard.press('Escape');
  await expect(opener).toBeFocused();
  await page.goto(link);
  await expect(opener).toContainText('Edit');
  await opener.click();
  await expect(pixel).toHaveAttribute('aria-pressed', 'true');
  await expect(editor.locator('[aria-pressed=true]')).toHaveCount(1);
  const scan = await new AxeBuilder({ page }).include('.stamp-editor').analyze();
  expect(scan.violations.map(v => v.id)).toEqual([]);
});

test('homepage tiles have distinct fills and the project band keeps its colour', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await page.goto('/');
  const fills = await page.locator('.tiles > .t, .nest-posts .sub').evaluateAll(
    tiles => tiles.map(tile => getComputedStyle(tile).backgroundColor)
  );
  expect(new Set(fills).size).toBe(fills.length);
  const sieve = page.locator('#tile-sieve');
  const ink = await sieve.evaluate(tile => getComputedStyle(tile).backgroundColor);
  await sieve.click();
  await expect(page.locator('.band')).toHaveCSS('background-color', ink);
  await page.locator('.band-start').click();
  await expect(sieve).toHaveCSS('background-color', ink);
});

const order = page => page.locator('.start .tiles > .t').evaluateAll(tiles => tiles.map(tile => tile.id.replace('tile-', '')));

test('tiles are moved and resized by keyboard, kept after a reload, and reset', async ({ page }) => {
  await page.goto('/');
  const usual = await order(page);
  await page.getByRole('button', { name: 'Arrange the tiles' }).press('Enter');
  await page.locator('#tile-nook').press('Enter');
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator('.arrange-bar')).toContainText('nook medium');
  await page.getByRole('button', { name: 'Smaller' }).press('Enter');
  await page.getByRole('button', { name: 'Earlier' }).press('Enter');
  await expect(page.locator('.arrange-bar')).toContainText(`nook small, ${usual.indexOf('nook')} of ${usual.length}`);
  await page.keyboard.press('Escape');
  await expect(page.locator('.arrange-bar')).toHaveCount(0);
  const mine = await order(page);
  expect(mine.indexOf('nook')).toBe(usual.indexOf('nook') - 1);
  await page.reload();
  await expect(page.locator('#tile-nook')).toHaveClass(/s1/);
  await expect(page.locator('#tile-nook')).toBeVisible();
  expect(await order(page)).toEqual(mine);
  await page.getByRole('button', { name: 'Arrange the tiles' }).click();
  await page.getByRole('button', { name: 'Reset' }).click();
  await page.getByRole('button', { name: 'Done' }).click();
  expect(await order(page)).toEqual(usual);
  await page.locator('#tile-nook').click();
  await expect(page).toHaveURL(/work\/nook/);
});

test('holding a tile starts arranging without opening it, and a drag drops it on another', async ({ page }) => {
  await page.goto('/');
  await page.getByRole('button', { name: 'Pause the live tiles' }).click();
  const usual = await order(page);
  const middle = async id => {
    const box = await page.locator(id).boundingBox();
    return [box.x + box.width / 2, box.y + box.height / 2];
  };
  await page.mouse.move(...await middle('#tile-sieve'));
  await page.mouse.down();
  await expect(page.locator('.arrange-bar')).toContainText('sieve');
  await page.mouse.up();
  await expect(page).toHaveURL(/\/$/);
  await page.mouse.move(...await middle('#tile-sieve'));
  await page.mouse.down();
  await page.mouse.move(...await middle('#tile-dropster'), { steps: 6 });
  await page.mouse.up();
  const now = await order(page);
  expect(now.indexOf('sieve')).toBe(usual.indexOf('dropster'));
  await expect(page).toHaveURL(/\/$/);
});

test('the brief fits one screen on a laptop and a phone', async ({ page }) => {
  for (const [width, height] of [[1440, 900], [390, 844]]) {
    await page.setViewportSize({ width, height });
    await page.goto('/brief');
    const end = await page.locator('.brief-more').evaluate(el => el.getBoundingClientRect().bottom);
    expect(end, `${width}x${height}`).toBeLessThanOrEqual(height);
    expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBe(0);
  }
});
