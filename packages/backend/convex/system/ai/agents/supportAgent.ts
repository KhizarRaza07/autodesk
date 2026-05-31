import { customOpenAI as openai } from "../../../lib/aiProvider";
import { Agent } from "@convex-dev/agent";
import { components } from "../../../_generated/api";
import { SUPPORT_AGENT_PROMPT } from "../constants";

export const supportAgent = new Agent(components.agent, {
  chat: openai("gemini-2.5-flash") as any,
  instructions: SUPPORT_AGENT_PROMPT,
});
