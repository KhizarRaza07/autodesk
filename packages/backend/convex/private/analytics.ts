import { ConvexError } from "convex/values";
import { query } from "../_generated/server";

export const getDashboardStats = query({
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

        const conversations = await ctx.db
            .query("conversations")
            .withIndex("by_organization_id", (q) => q.eq("organizationId", orgId))
            .collect();

        const stats = {
            total: conversations.length,
            unresolved: conversations.filter(c => c.status === "unresolved").length,
            escalated: conversations.filter(c => c.status === "escalated").length,
            resolved: conversations.filter(c => c.status === "resolved").length,
        };

        return stats;
    },
});
