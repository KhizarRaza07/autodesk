import { Protect } from "@clerk/nextjs";

import { PremiumFeatureOverlay } from "@/modules/billing/ui/components/premium-feature-overlay";
import { AgentView } from "@/modules/agent/ui/views/agent-view";

const Page = () => {
    return (
        <Protect
            condition={(has) => has({ plan: "pro" })}
            fallback={
                <PremiumFeatureOverlay>
                    <AgentView />
                </PremiumFeatureOverlay>
            }
        >
            <AgentView />
        </Protect>
    )
};

export default Page;
