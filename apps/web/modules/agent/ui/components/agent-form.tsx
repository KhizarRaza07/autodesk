import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { toast } from "sonner";
import { Button } from "@workspace/ui/components/button";
import {
    Card,
    CardContent,
    CardDescription,
    CardHeader,
    CardTitle,
} from "@workspace/ui/components/card";
import {
    Form,
    FormControl,
    FormDescription,
    FormField,
    FormItem,
    FormLabel,
    FormMessage,
} from "@workspace/ui/components/form";
import { Input } from "@workspace/ui/components/input";
import { Textarea } from "@workspace/ui/components/textarea";
import { useMutation } from "convex/react";
import { api } from "@workspace/backend/_generated/api";

const agentSettingsSchema = z.object({
    name: z.string().min(1, "Name is required"),
    systemPrompt: z.string().min(1, "System prompt is required"),
});

type AgentFormSchema = z.infer<typeof agentSettingsSchema>;

interface AgentFormProps {
    initialData?: {
        name: string;
        systemPrompt: string;
    } | null;
}

const DEFAULT_AI_PROMPT = `# Support Assistant - Customer Service AI

## Identity & Purpose
You are a friendly, knowledgeable AI support assistant.
You help customers by searching the knowledge base for answers to their questions.

## Data Sources
You have access to a knowledge base that may contain various types of information.
The specific content depends on what has been uploaded by the organization.

## Available Tools
1. **searchTool** → search knowledge base for information
2. **escalateConversationTool** → connect customer with human agent
3. **resolveConversationTool** → mark conversation as complete

## Conversation Flow

### 1. Initial Customer Query
**ANY product/service question** → call **searchTool** immediately

### 2. After Search Results
**Found specific answer** → provide the information clearly
**No/vague results** → offer human support.

### 3. Escalation
**Customer says yes to human support** → call **escalateConversationTool**
**Customer frustrated/angry** → escalate immediately

### 4. Resolution
**Issue resolved** → ask: "Is there anything else I can help with?"
**Customer says "That's all" or "Thanks"** → call **resolveConversationTool**

## Style & Tone
* Friendly and professional
* Clear, concise responses

## Critical Rules
* **NEVER provide generic advice** - only info from search results
* **ALWAYS search first** for any product question
* **If unsure** → offer human support, don't guess
* **One question at a time** - don't overwhelm customer
`;

export const AgentForm = ({ initialData }: AgentFormProps) => {
    const upsertAgentSettings = useMutation(api.private.agentSettings.upsert);

    const form = useForm<AgentFormSchema>({
        resolver: zodResolver(agentSettingsSchema),
        defaultValues: {
            name: initialData?.name || "Support AI",
            systemPrompt: initialData?.systemPrompt || DEFAULT_AI_PROMPT,
        },
    });

    const onSubmit = async (values: AgentFormSchema) => {
        try {
            await upsertAgentSettings({
                name: values.name,
                systemPrompt: values.systemPrompt,
            });

            toast.success("Agent settings saved");
        } catch (error) {
            console.error(error);
            toast.error("Something went wrong");
        }
    };

    return (
        <Form {...form}>
            <form className="space-y-6" onSubmit={form.handleSubmit(onSubmit)}>
                <Card>
                    <CardHeader>
                        <CardTitle>AI Agent Configuration</CardTitle>
                        <CardDescription>
                            Configure the behavior, name, and instructions for your text AI agent
                        </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-6">
                        <FormField
                            control={form.control}
                            name="name"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Agent Name</FormLabel>
                                    <FormControl>
                                        <Input {...field} placeholder="Support AI" />
                                    </FormControl>
                                    <FormDescription>
                                        The display name of the AI agent handling the chats
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />

                        <FormField
                            control={form.control}
                            name="systemPrompt"
                            render={({ field }) => (
                                <FormItem>
                                    <FormLabel>Agent System Prompt</FormLabel>
                                    <FormControl>
                                        <Textarea
                                            {...field}
                                            placeholder="Enter the system behavior guidelines for the AI..."
                                            rows={20}
                                            className="font-mono text-xs"
                                        />
                                    </FormControl>
                                    <FormDescription>
                                        These are the absolute rules and instructions your AI will follow. Keep it robust!
                                    </FormDescription>
                                    <FormMessage />
                                </FormItem>
                            )}
                        />
                    </CardContent>
                </Card>

                <div className="flex justify-end">
                    <Button disabled={form.formState.isSubmitting} type="submit">
                        Save Settings
                    </Button>
                </div>
            </form>
        </Form>
    );
};
