import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  leads: defineTable({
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
    createdAt: v.number(),
    updatedAt: v.number(),
  })
    .index("by_status", ["status"])
    .index("by_score", ["score"])
    .index("by_createdAt", ["createdAt"]),

  interactions: defineTable({
    leadId: v.id("leads"),
    type: v.string(),
    subject: v.optional(v.string()),
    content: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_leadId", ["leadId"]),

  emailTemplates: defineTable({
    name: v.string(),
    subject: v.string(),
    body: v.string(),
    createdAt: v.number(),
  }),
});
