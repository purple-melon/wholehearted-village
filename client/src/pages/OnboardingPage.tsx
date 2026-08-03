import { useState } from "react";
import { useAuth } from "../context/AuthContext";
import * as profilesApi from "../api/profiles";
import { ApiError } from "../api/client";
import { Button } from "../components/ui/Button";
import { StepName } from "../components/onboarding/StepName";
import { StepIntention } from "../components/onboarding/StepIntention";
import { StepLens } from "../components/onboarding/StepLens";
import { StepOffers } from "../components/onboarding/StepOffers";
import type { PendingOffer } from "../components/onboarding/StepOffers";
import { StepLocation } from "../components/onboarding/StepLocation";
import { WelcomeScreen } from "../components/onboarding/WelcomeScreen";
import type { Lens, Reach, Value } from "../types/domain";

const INPUT_STEP_COUNT = 5;

interface OnboardingForm {
  name: string;
  avatarUrl: string;
  intention: string;
  primaryLens: Lens | null;
  threadLenses: Lens[];
  values: Value[];
  offers: PendingOffer[];
  location: string;
  reach: Reach;
}

const EMPTY_FORM: OnboardingForm = {
  name: "",
  avatarUrl: "",
  intention: "",
  primaryLens: null,
  threadLenses: [],
  values: [],
  offers: [],
  location: "",
  reach: "local",
};

function isStepValid(step: number, form: OnboardingForm): boolean {
  switch (step) {
    case 0:
      return form.name.trim().length > 0;
    case 2:
      return form.primaryLens !== null;
    case 3:
      return form.offers.some((offer) => offer.kind === "offer");
    default:
      return true;
  }
}

/** The one-question-per-step onboarding wizard from PRD section 5.1. */
export function OnboardingPage(): JSX.Element {
  const { completeOnboarding, refreshProfile } = useAuth();
  const [step, setStep] = useState(0);
  const [form, setForm] = useState<OnboardingForm>(EMPTY_FORM);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isLastInputStep = step === INPUT_STEP_COUNT - 1;
  const isOnWelcomeScreen = step === INPUT_STEP_COUNT;

  async function handleFinish(): Promise<void> {
    if (!form.primaryLens) return; // guarded by isStepValid, but narrows the type below

    setError(null);
    setIsSubmitting(true);
    try {
      await completeOnboarding({
        name: form.name.trim(),
        avatar_url: form.avatarUrl.trim() || null,
        intention: form.intention.trim(),
        primary_lens: form.primaryLens,
        thread_lenses: form.threadLenses,
        values: form.values,
        location: form.location.trim() || null,
        reach: form.reach,
      });

      // Offers/seeks are added one at a time after the profile exists,
      // since each offer row references the new profile's id.
      for (const offer of form.offers) {
        await profilesApi.addOffer(offer.text, offer.kind);
      }

      setStep(INPUT_STEP_COUNT); // show the welcome screen
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleNext(): void {
    if (isLastInputStep) {
      void handleFinish();
    } else {
      setStep((current) => current + 1);
    }
  }

  if (isOnWelcomeScreen) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
        <WelcomeScreen name={form.name} onEnterVillage={() => void refreshProfile()} />
      </div>
    );
  }

  return (
    <div className="flex min-h-screen items-center justify-center bg-canvas px-4">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-surface p-8">
        <div className="mb-6 flex gap-1.5">
          {Array.from({ length: INPUT_STEP_COUNT }).map((_, index) => (
            <div
              key={index}
              className={`h-1 flex-1 rounded-full ${index <= step ? "bg-hours" : "bg-border"}`}
            />
          ))}
        </div>

        {step === 0 && (
          <StepName
            name={form.name}
            avatarUrl={form.avatarUrl}
            onNameChange={(name) => setForm({ ...form, name })}
            onAvatarUrlChange={(avatarUrl) => setForm({ ...form, avatarUrl })}
          />
        )}
        {step === 1 && (
          <StepIntention
            intention={form.intention}
            values={form.values}
            onIntentionChange={(intention) => setForm({ ...form, intention })}
            onValuesChange={(values) => setForm({ ...form, values })}
          />
        )}
        {step === 2 && (
          <StepLens
            primaryLens={form.primaryLens}
            threadLenses={form.threadLenses}
            onPrimaryLensChange={(primaryLens) => setForm({ ...form, primaryLens, threadLenses: [] })}
            onThreadLensesChange={(threadLenses) => setForm({ ...form, threadLenses })}
          />
        )}
        {step === 3 && (
          <StepOffers offers={form.offers} onOffersChange={(offers) => setForm({ ...form, offers })} />
        )}
        {step === 4 && (
          <StepLocation
            location={form.location}
            reach={form.reach}
            onLocationChange={(location) => setForm({ ...form, location })}
            onReachChange={(reach) => setForm({ ...form, reach })}
          />
        )}

        {error && <p className="mt-4 text-sm text-red-700">{error}</p>}

        <div className="mt-6 flex items-center justify-between">
          <button
            type="button"
            onClick={() => setStep((current) => Math.max(0, current - 1))}
            disabled={step === 0}
            className="text-sm text-ink-muted hover:text-ink disabled:opacity-0"
          >
            ← Back
          </button>
          <Button
            type="button"
            onClick={handleNext}
            disabled={!isStepValid(step, form) || isSubmitting}
          >
            {isLastInputStep ? "Finish" : "Next"}
          </Button>
        </div>
      </div>
    </div>
  );
}
