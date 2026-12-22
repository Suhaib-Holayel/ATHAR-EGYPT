import { v } from 'convex/values';
import { mutation, query } from './_generated/server';
import { bump, device, fail, findMark, limiter, marksOf, slug } from './lib';

// What visitors may count. `multi` scopes are on/off per option; `single` scopes hold one choice per browser.
const MULTI = ['like', 'pledge'];
const SINGLE = ['poll:sector'];
const ONCE = ['view', 'visit'];
const READABLE = [...MULTI, ...SINGLE, ...ONCE, 'total'];
const MAX_OPTIONS = 400;

const scopeOf = (value, allowed) => (allowed.includes(value) ? value : fail('BAD_SCOPE'));

export const get = query({
  args: { scope: v.string() },
  handler: async (ctx, args) => {
    const scope = scopeOf(args.scope, READABLE);
    const rows = await ctx.db
      .query('tallies')
      .withIndex('by_scope_option', (q) => q.eq('scope', scope))
      .take(MAX_OPTIONS);
    return Object.fromEntries(rows.map((r) => [r.option, r.count]));
  },
});

export const mine = query({
  args: { scope: v.string(), device: v.string() },
  handler: async (ctx, args) => marksOf(ctx, device(args.device), scopeOf(args.scope, [...MULTI, ...SINGLE])),
});

async function guardNewOption(ctx, scope, option) {
  const rows = await ctx.db
    .query('tallies')
    .withIndex('by_scope_option', (q) => q.eq('scope', scope))
    .take(MAX_OPTIONS);
  if (rows.length >= MAX_OPTIONS && !rows.some((r) => r.option === option)) fail('TOO_MANY');
}

// Like a project or take a pledge; a second tap takes it back.
export const toggle = mutation({
  args: { scope: v.string(), option: v.string(), device: v.string() },
  handler: async (ctx, args) => {
    const dev = device(args.device);
    const scope = scopeOf(args.scope, MULTI);
    const option = slug(args.option);
    await limiter.limit(ctx, 'tap', { key: dev, throws: true });
    const mark = await findMark(ctx, dev, scope, option);
    if (mark) {
      await ctx.db.delete('marks', mark._id);
      await bump(ctx, scope, option, -1);
      return false;
    }
    await guardNewOption(ctx, scope, option);
    await ctx.db.insert('marks', { device: dev, scope, option });
    await bump(ctx, scope, option, 1);
    return true;
  },
});

// One vote per browser in a poll; choosing again moves the vote.
export const choose = mutation({
  args: { scope: v.string(), option: v.string(), device: v.string() },
  handler: async (ctx, args) => {
    const dev = device(args.device);
    const scope = scopeOf(args.scope, SINGLE);
    const option = slug(args.option);
    await limiter.limit(ctx, 'tap', { key: dev, throws: true });
    const previous = await ctx.db
      .query('marks')
      .withIndex('by_device_scope_option', (q) => q.eq('device', dev).eq('scope', scope))
      .take(5);
    for (const mark of previous) {
      if (mark.option === option) return;
      await ctx.db.delete('marks', mark._id);
      await bump(ctx, scope, mark.option, -1);
    }
    await guardNewOption(ctx, scope, option);
    await ctx.db.insert('marks', { device: dev, scope, option });
    await bump(ctx, scope, option, 1);
  },
});

// Counts a plaque view or a site visit once per browser.
export const touch = mutation({
  args: { scope: v.string(), option: v.string(), device: v.string() },
  handler: async (ctx, args) => {
    const dev = device(args.device);
    const scope = scopeOf(args.scope, ONCE);
    const option = slug(args.option);
    if (await findMark(ctx, dev, scope, option)) return;
    await limiter.limit(ctx, 'tap', { key: dev, throws: true });
    await guardNewOption(ctx, scope, option);
    await ctx.db.insert('marks', { device: dev, scope, option });
    await bump(ctx, scope, option, 1);
  },
});
