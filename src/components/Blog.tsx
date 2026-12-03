import { CSSProperties, useEffect, useState } from "react";

import { postTone } from "../lib/palette";
import { BLOG_POSTS } from "../constants";
import { FINISHED, readProgress, STARTED, timeLeft } from "../lib/readingProgress";
import { formatPostDate } from "../lib/utils";
import { BlogPost, TileTone } from "../types";
import { TransitionLink } from "./List";

/** The id a post's tile carries, so the post's band can shrink back into it (Band.tsx) */
export const postTile = (slug: string) => `post-${slug}`;

export const postTitle = (post: BlogPost) => post.title.replace(/\n/g, " ");

/** The excerpt's first sentence, where a tile has no room for all of it */
export const firstSentence = (text: string) => text.match(/^.+?[.!?](?=\s|$)/)?.[0] ?? text;

/** How far this browser got through each post it has started. Read after mount, so the prerendered page (which
    knows no reader) matches the first render */
function useReading(posts: BlogPost[]) {
  const [reading, setReading] = useState<Record<string, number>>({});
  const key = posts.map(p => p.slug).join("|");
  useEffect(() => {
    const found: Record<string, number> = {};
    posts.forEach(post => {
      const progress = readProgress(post.slug);
      if (progress !== null && progress >= STARTED) found[post.slug] = progress;
    });
    setReading(found);
    // posts is rebuilt on every render; key changes only when the list does
  }, [key]);
  return reading;
}

/** One post as a tile: its day set large like a calendar leaf, the title, what it is about, and how long it
    takes (or how long is left, with a bar as far as the reader got). The tile grows into the post's band */
function PostTile({ post, progress }: { post: BlogPost; progress?: number }) {
  const tone = postTone(BLOG_POSTS.findIndex(p => p.slug === post.slug));
  const finished = progress !== undefined && progress >= FINISHED;
  const detail = progress === undefined ? post.readTime : finished ? "finished" : timeLeft(post.readTime, progress);
  const [day, ...month] = formatPostDate(post.date, "long").split(" ");
  return (
    <TransitionLink to={`/blog/${post.slug}`} id={`tile-${postTile(post.slug)}`} data-band={postTile(post.slug)} className={`cell post tone-${tone}`}>
      <time className="post-date" dateTime={post.date}>
        <span className="post-day">{day}</span>
        <span className="post-month">{month.join(" ")}</span>
      </time>
      <span className="cell-title">{postTitle(post)}</span>
      {post.excerpt && <span className="cell-sub">{firstSentence(post.excerpt)}</span>}
      <span className="cell-foot">
        {post.category}, {detail}
        {post.slug === BLOG_POSTS[0]?.slug && <span className="post-new">Newest</span>}
      </span>
      {progress !== undefined && <span className="cell-read" aria-hidden="true" style={{ "--read": finished ? 1 : progress } as CSSProperties} />}
    </TransitionLink>
  );
}

/** A set of posts as one parent tile: its name down the side, a tile for each post inside */
export function PostGroup({ id, title, posts, tone = "writing-5" }: { id: string; title: string; posts: BlogPost[]; tone?: TileTone }) {
  const reading = useReading(posts);
  return (
    <section id={id} aria-labelledby={`${id}-title`} className={`panel group tone-${tone}`}>
      <header className="group-head">
        <h2 id={`${id}-title`} className="group-title">
          {title}
        </h2>
        <p className="panel-k">
          {posts.length} {posts.length === 1 ? "post" : "posts"}
        </p>
      </header>
      <ol className="group-posts">
        {posts.map(post => (
          <li key={post.id}>
            <PostTile post={post} progress={reading[post.slug]} />
          </li>
        ))}
      </ol>
    </section>
  );
}
