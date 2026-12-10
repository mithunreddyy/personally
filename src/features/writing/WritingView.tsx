import { BLOG_POSTS, PERSONAL_INFO } from '../../constants';
import { categoryTone } from '../../lib/palette';
import { Band } from '../home/Band';
import { PostGroup, postTitle } from './Blog';
import { appear } from '../../shared/List';
import { SEO, SITE_URL } from '../../shared/SEO';

/** The categories in the order their newest post appears, each with its posts */
function byCategory() {
  const names = [...new Set(BLOG_POSTS.map(post => post.category))];
  return names.map((name, i) => ({
    name,
    slug: `writing-${name.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
    tone: categoryTone(i),
    posts: BLOG_POSTS.filter(post => post.category === name),
  }));
}

const blogSchema = () => ({
  '@context': 'https://schema.org',
  '@type': 'Blog',
  url: `${SITE_URL}/writing`,
  author: { '@id': `${SITE_URL}/#person` },
  blogPost: BLOG_POSTS.map(post => ({ '@type': 'BlogPosting', headline: postTitle(post), url: `${SITE_URL}/blog/${post.slug}`, datePublished: post.date })),
});

/** /writing: the band with a jump to each category and the feed, then a parent tile per category holding its
    posts. Each post's tile grows into its band */
export function WritingView() {
  const groups = byCategory();
  const count = `${BLOG_POSTS.length} ${BLOG_POSTS.length === 1 ? 'post' : 'posts'}`;

  const names = groups.map(g => (g.name === 'AI' ? g.name : g.name.toLowerCase()));
  const topics = names.length > 1 ? `${names.slice(0, -1).join(', ')} and ${names.at(-1)}` : names.join();

  return (
    <>
      <SEO title="Writing" noindex={!groups.length}
        description={groups.length ? `${count} by ${PERSONAL_INFO.name} on ${topics}. Latest: ${BLOG_POSTS.slice(0, 2).map(post => postTitle(post)).join('; ')}.` : `Writing by ${PERSONAL_INFO.name}.`}
        schema={blogSchema()} path="/writing" />

      <Band tone="writing" app="writing" tile="writing" compact>
        <p className="band-summary">{groups.length ? `${count} on ${topics}.` : 'No posts are published right now.'}</p>
        {groups.length > 0 && (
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
        )}
      </Band>

      {groups.length ? (
        <div className="appear flex flex-col gap-3" style={appear(80)}>
          {groups.map(group => (
            <PostGroup key={group.slug} id={group.slug} title={group.name} posts={group.posts} tone={group.tone} />
          ))}
        </div>
      ) : (
        null
      )}
    </>
  );
}
