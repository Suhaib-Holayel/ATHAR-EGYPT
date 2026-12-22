import { v } from 'convex/values';
import { mutation, query } from './_generated/server';
import { bump, clean, device, fail, limiter } from './lib';

export const list = query({
  args: { device: v.string() },
  handler: async (ctx, args) => {
    const dev = device(args.device);
    const approved = await ctx.db
      .query('visions')
      .withIndex('by_status', (q) => q.eq('status', 'approved'))
      .order('desc')
      .take(120);
    const own = await ctx.db
      .query('visions')
      .withIndex('by_owner', (q) => q.eq('owner', dev))
      .order('desc')
      .take(20);
    return [...own.filter((d) => d.status !== 'approved'), ...approved].map((d) => ({
      id: d._id,
      name: d.name,
      city: d.city,
      dream: d.dream,
      at: d._creationTime,
      mine: d.owner === dev,
      pending: d.status !== 'approved',
      rejected: d.status === 'rejected',
    }));
  },
});

export const submit = mutation({
  args: { device: v.string(), name: v.string(), city: v.string(), dream: v.string() },
  handler: async (ctx, args) => {
    const dev = device(args.device);
    const name = clean(args.name, 60);
    const dream = clean(args.dream, 320);
    if (!name || dream.length < 10) fail('TOO_SHORT');
    await limiter.limit(ctx, 'post', { key: dev, throws: true });
    await limiter.limit(ctx, 'postAll', { throws: true });
    return await ctx.db.insert('visions', { owner: dev, name, city: clean(args.city, 60), dream, status: 'pending' });
  },
});

export const remove = mutation({
  args: { device: v.string(), id: v.id('visions') },
  handler: async (ctx, args) => {
    const dev = device(args.device);
    const doc = await ctx.db.get('visions', args.id);
    if (!doc || doc.owner !== dev) fail('NOT_YOURS');
    if (doc.status === 'approved') await bump(ctx, 'total', 'visions', -1);
    await ctx.db.delete('visions', args.id);
  },
});
