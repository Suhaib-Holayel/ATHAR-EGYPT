import { defineSchema, defineTable } from 'convex/server';
import { v } from 'convex/values';

const status = v.union(v.literal('pending'), v.literal('approved'), v.literal('rejected'));

export default defineSchema({
  // Youth think tank proposals. Nothing is public until the owner approves it.
  ideas: defineTable({
    owner: v.string(), // random id of the visitor's browser, never returned to other visitors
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
    status,
    stars: v.number(),
    featured: v.boolean(),
  })
    .index('by_status', ['status'])
    .index('by_owner', ['owner']),

  // Vision Wall cards.
  visions: defineTable({
    owner: v.string(),
    name: v.string(),
    city: v.string(),
    dream: v.string(),
    status,
  })
    .index('by_status', ['status'])
    .index('by_owner', ['owner']),

  // Shared counters: project likes and views, poll votes, pledges, idea stars, site totals.
  tallies: defineTable({
    scope: v.string(),
    option: v.string(),
    count: v.number(),
  }).index('by_scope_option', ['scope', 'option']),

  // One row per browser per counted thing, so nobody is counted twice.
  marks: defineTable({
    device: v.string(),
    scope: v.string(),
    option: v.string(),
  }).index('by_device_scope_option', ['device', 'scope', 'option']),

  // Corrections and suggestions sent to the owner. Never public.
  feedback: defineTable({
    owner: v.string(),
    kind: v.string(),
    projectId: v.string(),
    message: v.string(),
    contact: v.string(),
    handled: v.boolean(),
  }).index('by_handled', ['handled']),
});
