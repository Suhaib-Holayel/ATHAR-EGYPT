import { v } from 'convex/values';
import { mutation } from './_generated/server';
import { clean, device, fail, limiter } from './lib';

const KINDS = ['correction', 'suggestion', 'other'];

// A correction or a suggested project, read only by the owner on the moderation page.
export const send = mutation({
  args: { device: v.string(), kind: v.string(), projectId: v.string(), message: v.string(), contact: v.string() },
  handler: async (ctx, args) => {
    const dev = device(args.device);
    const message = clean(args.message, 800);
    if (!KINDS.includes(args.kind)) fail('BAD_KIND');
    if (message.length < 10) fail('TOO_SHORT');
    await limiter.limit(ctx, 'post', { key: dev, throws: true });
    await limiter.limit(ctx, 'postAll', { throws: true });
    await ctx.db.insert('feedback', {
      owner: dev,
      kind: args.kind,
      projectId: clean(args.projectId, 64),
      message,
      contact: clean(args.contact, 120),
      handled: false,
    });
  },
});
