import { describe, expect, it } from 'vitest';
import { asRedditCommentId, asRedditPostId, asRedditUserId } from '../src/server/redditIds';

describe('Reddit thing ID boundary validation', () => {
  it('accepts the expected Reddit ID prefixes', () => {
    expect(asRedditPostId('t3_abc123')).toBe('t3_abc123');
    expect(asRedditCommentId('t1_def456')).toBe('t1_def456');
    expect(asRedditUserId('t2_ghi789')).toBe('t2_ghi789');
  });

  it('rejects IDs with the wrong thing prefix', () => {
    expect(() => asRedditPostId('t1_abc123')).toThrow('Expected a Reddit t3 thing ID');
    expect(() => asRedditCommentId('t3_abc123')).toThrow('Expected a Reddit t1 thing ID');
    expect(() => asRedditUserId('not-a-reddit-id')).toThrow('Expected a Reddit t2 thing ID');
  });
});
