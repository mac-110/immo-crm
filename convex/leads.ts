import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const list = query({
  args: {
    status: v.optional(v.string()),
    search: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    let leads;
    if (args.status && args.status !== "all") {
      leads = await ctx.db
        .query("leads")
        .withIndex("by_status", (q) => q.eq("status", args.status!))
        .order("desc")
        .collect();
    } else {
      leads = await ctx.db
        .query("leads")
        .withIndex("by_createdAt")
        .order("desc")
        .collect();
    }
    if (args.search) {
      const s = args.search.toLowerCase();
      leads = leads.filter(
        (l) =>
          l.name.toLowerCase().includes(s) ||
          l.company?.toLowerCase().includes(s) ||
          l.email?.toLowerCase().includes(s)
      );
    }
    return leads;
  },
});

export const get = query({
  args: { id: v.id("leads") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.id);
  },
});

export const stats = query({
  args: {},
  handler: async (ctx) => {
    const all = await ctx.db.query("leads").collect();
    const now = Date.now();
    const weekAgo = now - 7 * 24 * 60 * 60 * 1000;
    const newThisWeek = all.filter((l) => l.createdAt > weekAgo).length;
    const contacted = all.filter((l) => l.status === "Contacted").length;
    const won = all.filter((l) => l.status === "Won").length;
    const conversionRate = all.length > 0 ? Math.round((won / all.length) * 100) : 0;
    const scoreDistribution = Array.from({ length: 10 }, (_, i) => ({
      score: i + 1,
      count: all.filter((l) => l.score === i + 1).length,
    }));
    return {
      total: all.length,
      newThisWeek,
      contacted,
      won,
      conversionRate,
      scoreDistribution,
    };
  },
});

export const create = mutation({
  args: {
    name: v.string(),
    company: v.optional(v.string()),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    website: v.optional(v.string()),
    address: v.optional(v.string()),
    source: v.string(),
    sourceUrl: v.optional(v.string()),
    score: v.number(),
    status: v.string(),
    notes: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    return await ctx.db.insert("leads", {
      ...args,
      createdAt: now,
      updatedAt: now,
    });
  },
});

export const update = mutation({
  args: {
    id: v.id("leads"),
    name: v.optional(v.string()),
    company: v.optional(v.string()),
    email: v.optional(v.string()),
    phone: v.optional(v.string()),
    website: v.optional(v.string()),
    address: v.optional(v.string()),
    source: v.optional(v.string()),
    sourceUrl: v.optional(v.string()),
    score: v.optional(v.number()),
    status: v.optional(v.string()),
    notes: v.optional(v.string()),
    tags: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const { id, ...fields } = args;
    const updates: Record<string, unknown> = { updatedAt: Date.now() };
    for (const [k, val] of Object.entries(fields)) {
      if (val !== undefined) updates[k] = val;
    }
    await ctx.db.patch(id, updates);
  },
});

export const remove = mutation({
  args: { id: v.id("leads") },
  handler: async (ctx, args) => {
    await ctx.db.delete(args.id);
  },
});

export const importLeads = mutation({
  args: {
    leads: v.array(
      v.object({
        name: v.string(),
        company: v.optional(v.string()),
        email: v.optional(v.string()),
        phone: v.optional(v.string()),
        website: v.optional(v.string()),
        address: v.optional(v.string()),
        source: v.string(),
        sourceUrl: v.optional(v.string()),
        score: v.number(),
        status: v.string(),
        notes: v.optional(v.string()),
        tags: v.optional(v.array(v.string())),
      })
    ),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    let count = 0;
    for (const lead of args.leads) {
      await ctx.db.insert("leads", {
        ...lead,
        createdAt: now,
        updatedAt: now,
      });
      count++;
    }
    return count;
  },
});
