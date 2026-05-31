import { ConvexError, v } from "convex/values";
import { mutation, query } from "../_generated/server";

export const upsert = mutation({
    args: {
        name: v.string(),
        systemPrompt: v.string(),
    },
    handler: async (ctx, args) => {
        const identity = await ctx.auth.getUserIdentity();

        if (identity === null) {
            throw new ConvexError({
                code: "UNAUTHORIZED",
                message: "Identity not found",
            });
        }

        const orgId = identity.orgId as string;

        if (!orgId) {
            throw new ConvexError({
                code: "UNAUTHORIZED",
                message: "Organization not found",
            });
        }

        const existingAgentSettings = await ctx.db
            .query("agentSettings")
            .withIndex("by_organization_id", (q) => q.eq("organizationId", orgId))
            .unique();

        if (existingAgentSettings) {
            await ctx.db.patch(existingAgentSettings._id, {
                name: args.name,
                systemPrompt: args.systemPrompt,
            });
        } else {
            await ctx.db.insert("agentSettings", {
                organizationId: orgId,
                name: args.name,
                systemPrompt: args.systemPrompt,
            });
        }
    },
});

export const getOne = query({
    args: {},
    handler: async (ctx) => {
        const identity = await ctx.auth.getUserIdentity();

        if (identity === null) {
            throw new ConvexError({
                code: "UNAUTHORIZED",
                message: "Identity not found",
            });
        }

        const orgId = identity.orgId as string;

        if (!orgId) {
            throw new ConvexError({
                code: "UNAUTHORIZED",
                message: "Organization not found",
            });
        }

        const agentSettings = await ctx.db
            .query("agentSettings")
            .withIndex("by_organization_id", (q) => q.eq("organizationId", orgId))
            .unique();

        return agentSettings;
    },
});
