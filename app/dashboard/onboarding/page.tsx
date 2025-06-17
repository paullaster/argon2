import { AdvanceContextProvider } from "@/app/context/AdvanceContext";
import OnboardingClient from "@/app/dashboard/onboarding/OnboardingClient";

export const metadata = {
    title: "Médecins Sans Frontières - Onboarding",
};

export default function OnboardingPage() {
    return (
        <>
            <AdvanceContextProvider>
                <OnboardingClient />
            </AdvanceContextProvider>
        </>
    );

}
