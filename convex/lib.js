import { ConvexError } from 'convex/values';
import { RateLimiter, HOUR, MINUTE } from '@convex-dev/rate-limiter';
import { components } from './_generated/api';

export const SECTORS = ['transport', 'cities', 'energy', 'agri', 'industry', 'human', 'water', 'culture'];

export const limiter = new RateLimiter(components.rateLimiter, {
  // per browser
  post: { kind: 'token bucket', rate: 6, period: HOUR, capacity: 3 },
  tap: { kind: 'token bucket', rate: 60, period: MINUTE, capacity: 20 },
  // whole site, so a flood cannot fill the moderation queue
  postAll: { kind: 'fixed window', rate: 150, period: HOUR },
  adminTry: { kind: 'fixed window', rate: 20, period: HOUR },
});

export const fail = (code) => {
  throw new ConvexError({ code });
};

// Trim, drop control characters, collapse long runs of blank lines, enforce a length cap.
export function clean(value, max) {
  const text = String(value ?? '')
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  return text.slice(0, max);
}

export function device(value) {
  if (!/^[A-Za-z0-9-]{16,64}$/.test(value)) fail('BAD_DEVICE');
  return value;
}

export function slug(value) {
  if (!/^[a-z0-9][a-z0-9:-]{0,63}$/.test(value)) fail('BAD_OPTION');
  return value;
}

// Adds `by` to a shared counter and returns the new value. Creating the row here keeps reads cheap.
export async function bump(ctx, scope, option, by) {
  const row = await ctx.db
    .query('tallies')
    .withIndex('by_scope_option', (q) => q.eq('scope', scope).eq('option', option))
    .unique();
  if (!row) {
    const count = Math.max(0, by);
    await ctx.db.insert('tallies', { scope, option, count });
    return count;
  }
  const count = Math.max(0, row.count + by);
  await ctx.db.patch('tallies', row._id, { count });
  return count;
}

export function findMark(ctx, dev, scope, option) {
  return ctx.db
    .query('marks')
    .withIndex('by_device_scope_option', (q) => q.eq('device', dev).eq('scope', scope).eq('option', option))
    .unique();
}

export async function marksOf(ctx, dev, scope) {
  const rows = await ctx.db
    .query('marks')
    .withIndex('by_device_scope_option', (q) => q.eq('device', dev).eq('scope', scope))
    .take(500);
  return rows.map((r) => r.option);
}
