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
      if (!start.contains(top)) by.add(top?.outerHTML.slice(0, 80));
      await new Promise(requestAnimationFrame);
    }
    return [...by];
  });
  expect(covered).toEqual([]);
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
  const job = page.locator('summary').nth(1);
  await job.focus();
  await page.keyboard.press('Space');
  await expect(page.locator('.job details[open] summary')).toContainText('Pentagram InfoTech');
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

for (const route of ['/', '/cv', '/work/sieve', '/writing', '/stack', '/activity']) {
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
