import { BLOG_POSTS } from '../constants';
import { TileTone } from '../types';
import { Band } from './Band';
import { PostGroup } from './Blog';
import { appear } from './List';
import { SEO } from './SEO';

const TONES: TileTone[] = ['navy', 'mint', 'indigo', 'salmon', 'pane', 'ink'];

/** The categories in the order their newest post appears, each with its posts */
function byCategory() {
  const names = [...new Set(BLOG_POSTS.map(post => post.category))];
  return names.map((name, i) => ({
    name,
    slug: `writing-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    tone: TONES[i % TONES.length],
    posts: BLOG_POSTS.filter(post => post.category === name),
  }));
}

/** /writing: the band with a jump to each category and the feed, then a parent tile per category holding its
    posts. Each post's tile grows into its band */
export function WritingView() {
  const groups = byCategory();
  const count = `${BLOG_POSTS.length} ${BLOG_POSTS.length === 1 ? 'post' : 'posts'}`;

  return (
    <>
      <SEO title="Writing" description={`${count} on how things work, under ${groups.map(g => g.name).join(', ')}.`} path="/writing" />

      <Band tone="ink" app="writing" tile="writing">
        <p className="band-summary">Notes on how things work. {count}.</p>
        <nav aria-label="Categories" className="band-pills">
          {groups.map(group => (
            <a key={group.slug} href={`#${group.slug}`} className="chip">
              {group.name}
            </a>
          ))}
          <a href={`${import.meta.env.BASE_URL}feed.xml`} className="chip">
            RSS feed
          </a>
        </nav>
      </Band>

      {groups.length ? (
        <div className="appear flex flex-col gap-3" style={appear(80)}>
          {groups.map(group => (
            <PostGroup key={group.slug} id={group.slug} title={group.name} posts={group.posts} tone={group.tone} />
          ))}
        </div>
      ) : (
        <p className="text-muted">No posts yet. New writing will show up here.</p>
      )}
    </>
  );
}
