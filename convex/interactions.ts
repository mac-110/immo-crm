import { v } from "convex/values";
import { query, mutation } from "./_generated/server";

export const listByLead = query({
  args: { leadId: v.id("leads") },
  handler: async (ctx, args) => {
    return await ctx.db
      .query("interactions")
      .withIndex("by_leadId", (q) => q.eq("leadId", args.leadId))
      .order("desc")
      .collect();
  },
});

export const recent = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const limit = args.limit ?? 20;
    const interactions = await ctx.db
      .query("interactions")
      .order("desc")
      .take(limit);
    // Enrich with lead names
    const enriched = await Promise.all(
      interactions.map(async (i) => {
        const lead = await ctx.db.get(i.leadId);
        return { ...i, leadName: lead?.name ?? "Unknown" };
      })
    );
    return enriched;
  },
});

export const create = mutation({
  args: {
    leadId: v.id("leads"),
    type: v.string(),
    subject: v.optional(v.string()),
    content: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    return await ctx.db.insert("interactions", {
      ...args,
      createdAt: Date.now(),
    });
  },
});
