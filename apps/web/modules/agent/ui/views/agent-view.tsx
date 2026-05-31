"use client";

import { api } from "@workspace/backend/_generated/api";
import { useQuery } from "convex/react";
import { Loader2Icon } from "lucide-react";
import { AgentForm } from "../components/agent-form";

export const AgentView = () => {
    const agentSettings = useQuery(api.private.agentSettings.getOne);

    const isLoading = agentSettings === undefined;

    if (isLoading) {
        return (
            <div className="min-h-screen flex flex-col items-center justify-center gap-y-2 bg-muted p-8">
                <Loader2Icon className="text-muted-foreground animate-spin" />
                <p className="text-muted-foreground text-sm">Loading agent settings...</p>
            </div>
        );
    }

    return (
        <div className="flex min-h-screen flex-col bg-muted p-8">
            <div className="max-w-screen-md mx-auto w-full">
                <div className="space-y-2">
                    <h1 className="text-2xl md:text-4xl">Agent Configuration</h1>
                    <p className="text-muted-foreground">
                        Configure your AI assistant's persona, boundaries, and decision-making rules.
                    </p>
                </div>

                <div className="mt-8">
                    <AgentForm initialData={agentSettings} />
                </div>
            </div>
        </div>
    );
};
