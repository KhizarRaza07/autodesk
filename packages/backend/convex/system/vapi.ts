import { ConvexError, v } from "convex/values";
import { internalMutation } from "../_generated/server";
import { components } from "../_generated/api";
import { saveMessage } from "@convex-dev/agent";

export const processCallReport = internalMutation({
    args: {
        organizationId: v.string(),
        phoneNumber: v.string(),
        messages: v.array(
            v.object({
                role: v.union(v.literal("user"), v.literal("assistant"), v.literal("system"), v.literal("tool"), v.literal("bot")),
                message: v.string(),
            })
        ),
        status: v.union(v.literal("resolved"), v.literal("escalated"), v.literal("unresolved")),
    },
    handler: async (ctx, args) => {
        // 1. Create Contact Session for the caller
        const contactSessionId = await ctx.db.insert("contactSessions", {
            name: `Call from ${args.phoneNumber || "Unknown"}`,
            email: "",
            organizationId: args.organizationId,
            expiresAt: Date.now() + 1000 * 60 * 60 * 24 * 7, // 7 days
        });

        const threadId = `vapi_${crypto.randomUUID()}`;

        // 2. Create the Conversation
        await ctx.db.insert("conversations", {
            threadId,
            organizationId: args.organizationId,
            contactSessionId,
            status: args.status,
        });

        // 3. Save the transcript messages into the Convex Agent Component
        for (const msg of args.messages) {
            if (!msg.message) continue;

            const role = msg.role === "bot" ? "assistant" : msg.role;

            // Handle simple roles allowed by @convex-dev/agent if needed (user/assistant)
            if (role !== "user" && role !== "assistant") continue;

            try {
                await saveMessage(ctx, components.agent, {
                    threadId,
                    message: {
                        role: role as "user" | "assistant",
                        content: msg.message,
                    },
                });
            } catch (err) {
                console.error("Failed to save message", err);
            }
        }
    },
});
