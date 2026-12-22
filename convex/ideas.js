import { v } from 'convex/values';
import { mutation, query } from './_generated/server';
import { SECTORS, bump, clean, device, fail, findMark, limiter, marksOf } from './lib';

const publicIdea = (doc, dev, starred) => ({
  id: doc._id,
  name: doc.name,
  city: doc.city,
  title: doc.title,
  sector: doc.sector,
  related: doc.related,
  problem: doc.problem,
  solution: doc.solution,
  impact: doc.impact,
  step: doc.step,
  link: doc.link,
  stars: doc.stars,
  featured: doc.featured,
  at: doc._creationTime,
  mine: doc.owner === dev,
  pending: doc.status !== 'approved',
  rejected: doc.status === 'rejected',
  starred: starred.has(doc._id),
});

// Approved ideas for everyone, plus the visitor's own ideas that still wait for review.
export const list = query({
  args: { device: v.string() },
  handler: async (ctx, args) => {
    const dev = device(args.device);
    const approved = await ctx.db
      .query('ideas')
      .withIndex('by_status', (q) => q.eq('status', 'approved'))
      .order('desc')
      .take(150);
    const own = await ctx.db
      .query('ideas')
      .withIndex('by_owner', (q) => q.eq('owner', dev))
      .order('desc')
      .take(30);
    const starred = new Set(await marksOf(ctx, dev, 'star'));
    const waiting = own.filter((d) => d.status !== 'approved');
    return [...waiting, ...approved].map((d) => publicIdea(d, dev, starred));
  },
});

export const submit = mutation({
  args: {
    device: v.string(),
    name: v.string(),
    city: v.string(),
    title: v.string(),
    sector: v.string(),
    related: v.string(),
    problem: v.string(),
    solution: v.string(),
    impact: v.string(),
    step: v.string(),
    link: v.string(),
  },
  handler: async (ctx, args) => {
    const dev = device(args.device);
    const idea = {
      name: clean(args.name, 60),
      city: clean(args.city, 60),
      title: clean(args.title, 90),
      sector: args.sector,
      related: clean(args.related, 64),
      problem: clean(args.problem, 400),
      solution: clean(args.solution, 400),
      impact: clean(args.impact, 400),
      step: clean(args.step, 400),
      link: clean(args.link, 200),
    };
    if (!idea.name || idea.title.length < 4 || idea.problem.length < 15 || idea.solution.length < 15) fail('TOO_SHORT');
    if (!SECTORS.includes(idea.sector)) fail('BAD_SECTOR');
    if (idea.link && !/^https:\/\/\S+$/.test(idea.link)) fail('BAD_LINK');
    if (idea.related && !/^[a-z0-9-]+$/.test(idea.related)) fail('BAD_OPTION');
    await limiter.limit(ctx, 'post', { key: dev, throws: true });
    await limiter.limit(ctx, 'postAll', { throws: true });
    return await ctx.db.insert('ideas', { ...idea, owner: dev, status: 'pending', stars: 0, featured: false });
  },
});

// Only the browser that wrote an idea can withdraw it.
export const remove = mutation({
  args: { device: v.string(), id: v.id('ideas') },
  handler: async (ctx, args) => {
    const dev = device(args.device);
    const doc = await ctx.db.get('ideas', args.id);
    if (!doc || doc.owner !== dev) fail('NOT_YOURS');
    if (doc.status === 'approved') await bump(ctx, 'total', 'ideas', -1);
    await ctx.db.delete('ideas', args.id);
  },
});

export const toggleStar = mutation({
  args: { device: v.string(), id: v.id('ideas') },
  handler: async (ctx, args) => {
    const dev = device(args.device);
    await limiter.limit(ctx, 'tap', { key: dev, throws: true });
    const doc = await ctx.db.get('ideas', args.id);
    if (!doc || doc.status !== 'approved') fail('NOT_FOUND');
    const mark = await findMark(ctx, dev, 'star', args.id);
    if (mark) await ctx.db.delete('marks', mark._id);
    else await ctx.db.insert('marks', { device: dev, scope: 'star', option: args.id });
    await ctx.db.patch('ideas', args.id, { stars: Math.max(0, doc.stars + (mark ? -1 : 1)) });
  },
});
