import type { reddit } from '@devvit/web/server';

export type RedditPostId = Parameters<typeof reddit.getPostById>[0];
export type RedditCommentId = Parameters<typeof reddit.getCommentById>[0];
export type RedditUserId = Parameters<typeof reddit.getUserById>[0];

function validateThingId(value: string, prefix: 't1_' | 't2_' | 't3_'): string {
  if (!new RegExp(`^${prefix}[a-z0-9]+$`, 'i').test(value)) {
    throw new TypeError(`Expected a Reddit ${prefix.slice(0, 2)} thing ID; received an invalid ID.`);
  }
  return value;
}

/** Validate a Redis/context value before passing it to a typed Reddit API. */
export function asRedditPostId(value: string): RedditPostId {
  return validateThingId(value, 't3_') as RedditPostId;
}

export function asRedditCommentId(value: string): RedditCommentId {
  return validateThingId(value, 't1_') as RedditCommentId;
}

export function asRedditUserId(value: string): RedditUserId {
  return validateThingId(value, 't2_') as RedditUserId;
}
