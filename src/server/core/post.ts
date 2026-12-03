import { context, reddit, redis } from '@devvit/web/server';
import { gleamFor, gleamRegionFor, species, todayUTC } from '../../shared/game';

/** One post per subreddit+date announcing the day's gleaming creature; returns the existing one if already made. */
export const createDailyPost = async (date = todayUTC()) => {
  const key = `daily:${context.subredditName ?? ''}:${date}`;
  const existing = await redis.get(key);
  if (existing) return { id: existing, created: false };
  const where = gleamRegionFor(date);
  const post = await reddit.submitCustomPost({
    title: `Bramblebound · a gleaming ${species(gleamFor(date)).name} was spotted ${where ? `in ${where.name}` : 'today'}`,
    postData: { date },
  });
  await redis.set(key, post.id);
  return { id: post.id, created: true };
};
