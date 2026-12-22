import { v } from 'convex/values';
import { env, internalMutation, mutation, query } from './_generated/server';
import { bump, fail, limiter } from './lib';

const TABLES = v.union(v.literal('ideas'), v.literal('visions'));
const DECISION = v.union(v.literal('approved'), v.literal('rejected'), v.literal('pending'));

const keyMatches = (key) => Boolean(env.ADMIN_KEY) && env.ADMIN_KEY.length >= 12 && key === env.ADMIN_KEY;

async function requireAdmin(ctx, key) {
  if (keyMatches(key)) return;
  // Wrong guesses are counted for the whole site, which makes guessing the passphrase impractical.
  await limiter.limit(ctx, 'adminTry', { throws: true });
  fail('NOT_ADMIN');
}

async function setStatus(ctx, table, id, status) {
  const doc = await ctx.db.get(table, id);
  if (!doc) fail('NOT_FOUND');
  if (doc.status === status) return;
  if (status === 'approved') await bump(ctx, 'total', table, 1);
  if (doc.status === 'approved') await bump(ctx, 'total', table, -1);
  await ctx.db.patch(table, id, { status });
}

// Tells the moderation page whether a passphrase has been configured at all.
export const ready = query({
  args: {},
  handler: async () => Boolean(env.ADMIN_KEY) && env.ADMIN_KEY.length >= 12,
});

export const queue = query({
  args: { key: v.string() },
  handler: async (ctx, args) => {
    if (!keyMatches(args.key)) return null;
    const of = (table, status, n) =>
      ctx.db
        .query(table)
        .withIndex('by_status', (q) => q.eq('status', status))
        .order('desc')
        .take(n);
    const [pendingIdeas, pendingVisions, liveIdeas, liveVisions, feedback] = await Promise.all([
      of('ideas', 'pending', 100),
      of('visions', 'pending', 100),
      of('ideas', 'approved', 150),
      of('visions', 'approved', 120),
      ctx.db
        .query('feedback')
        .withIndex('by_handled', (q) => q.eq('handled', false))
        .order('desc')
        .take(100),
    ]);
    const strip = ({ owner, ...rest }) => rest;
    return {
      pendingIdeas: pendingIdeas.map(strip),
      pendingVisions: pendingVisions.map(strip),
      liveIdeas: liveIdeas.map(strip),
      liveVisions: liveVisions.map(strip),
      feedback: feedback.map(strip),
    };
  },
});

export const decide = mutation({
  args: { key: v.string(), table: TABLES, id: v.string(), status: DECISION },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.key);
    const id = ctx.db.normalizeId(args.table, args.id);
    if (!id) fail('NOT_FOUND');
    await setStatus(ctx, args.table, id, args.status);
  },
});

export const feature = mutation({
  args: { key: v.string(), id: v.id('ideas'), featured: v.boolean() },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.key);
    await ctx.db.patch('ideas', args.id, { featured: args.featured });
  },
});

export const handled = mutation({
  args: { key: v.string(), id: v.id('feedback') },
  handler: async (ctx, args) => {
    await requireAdmin(ctx, args.key);
    await ctx.db.patch('feedback', args.id, { handled: true });
  },
});

// For the owner's terminal or the Convex dashboard: npx convex run admin:approve '{"table":"ideas","id":"..."}'
export const approve = internalMutation({
  args: { table: TABLES, id: v.string() },
  handler: async (ctx, args) => {
    const id = ctx.db.normalizeId(args.table, args.id);
    if (!id) fail('NOT_FOUND');
    await setStatus(ctx, args.table, id, 'approved');
  },
});

export const reject = internalMutation({
  args: { table: TABLES, id: v.string() },
  handler: async (ctx, args) => {
    const id = ctx.db.normalizeId(args.table, args.id);
    if (!id) fail('NOT_FOUND');
    await setStatus(ctx, args.table, id, 'rejected');
  },
});

// Owner only: npx convex run admin:forget '{"device":"..."}' removes that browser's likes, votes,
// pledges, views and stars, and takes them out of the shared counts.
export const forget = internalMutation({
  args: { device: v.string() },
  handler: async (ctx, args) => {
    const rows = await ctx.db
      .query('marks')
      .withIndex('by_device_scope_option', (q) => q.eq('device', args.device))
      .take(1000);
    for (const mark of rows) {
      await ctx.db.delete('marks', mark._id);
      if (mark.scope === 'star') {
        const id = ctx.db.normalizeId('ideas', mark.option);
        const doc = id ? await ctx.db.get('ideas', id) : null;
        if (doc) await ctx.db.patch('ideas', id, { stars: Math.max(0, doc.stars - 1) });
      } else {
        await bump(ctx, mark.scope, mark.option, -1);
      }
    }
    return rows.length;
  },
});
