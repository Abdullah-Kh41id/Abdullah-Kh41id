"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";

import { completeOnboardingAction } from "@/actions/onboarding";
import { FadeIn } from "@/components/brand/fade-in";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { EXPEDITION_TEMPLATES, recommendExpeditionSlug } from "@/lib/domain/expeditions";
import {
  EMPTY_ANSWERS,
  ONBOARDING_STEPS,
  PILLAR_CHOICES,
} from "@/lib/domain/onboarding";
import type { OnboardingAnswers, Pillar } from "@/lib/domain/types";
import { cn } from "@/lib/utils";

const TOTAL = ONBOARDING_STEPS.length + 1;

export function OnboardingFlow({ defaultName }: { defaultName: string }) {
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<OnboardingAnswers>({
    ...EMPTY_ANSWERS,
    displayName: defaultName,
  });
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const recommended = useMemo(
    () => recommendExpeditionSlug(answers.growthPillar, answers.ambitions, answers.avoidedChallenge),
    [answers.growthPillar, answers.ambitions, answers.avoidedChallenge]
  );

  const isExpedition = step === ONBOARDING_STEPS.length;
  const current = ONBOARDING_STEPS[step];
  const progress = ((step + 1) / TOTAL) * 100;

  function valueOf() {
    if (isExpedition) return answers.expeditionSlug;
    return String(answers[current.field] ?? "");
  }

  function canAdvance() {
    if (isExpedition) return Boolean(answers.expeditionSlug);
    const value = valueOf().trim();
    if (current.type === "long") return value.length >= 8;
    return value.length >= 1;
  }

  function next() {
    setError(null);
    if (!canAdvance()) {
      setError("Give an honest answer. A few real sentences are enough.");
      return;
    }
    if (step < TOTAL - 1) {
      setStep((s) => s + 1);
      if (step === ONBOARDING_STEPS.length - 1 && !answers.expeditionSlug) {
        setAnswers((a) => ({ ...a, expeditionSlug: recommended }));
      }
      return;
    }
    startTransition(async () => {
      const payload = {
        ...answers,
        expeditionSlug: answers.expeditionSlug || recommended,
      };
      const result = await completeOnboardingAction(payload);
      if ("error" in result) {
        setError(result.error);
        return;
      }
      router.push("/profile?welcome=1");
    });
  }

  return (
    <div>
      <p className="text-[11px] uppercase tracking-[0.28em] text-accent">
        {isExpedition ? "First expedition" : current.kicker}
      </p>
      <div className="mt-4">
        <Progress value={progress} />
        <p className="mt-2 text-xs text-muted-foreground">
          {step + 1} of {TOTAL}
        </p>
      </div>

      {isExpedition ? (
        <FadeIn key="expedition" className="mt-8">
          <h1 className="text-4xl">Choose the mountain</h1>
          <p className="mt-3 text-muted-foreground">
            The assessment will still train all three pillars. This is where the first road begins.
            Recommended:{" "}
            <span className="text-accent">
              {EXPEDITION_TEMPLATES.find((item) => item.slug === recommended)?.title}
            </span>
          </p>
          <ul className="mt-6 grid gap-3">
            {EXPEDITION_TEMPLATES.map((template) => {
              const selected = answers.expeditionSlug === template.slug;
              return (
                <li key={template.slug}>
                  <button
                    type="button"
                    onClick={() => setAnswers((a) => ({ ...a, expeditionSlug: template.slug }))}
                    className={cn(
                      "w-full rounded-xl border px-4 py-4 text-left transition",
                      selected ? "border-accent bg-accent/10" : "border-border bg-card hover:border-accent/40"
                    )}
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="font-medium">{template.title}</p>
                      <span className="text-[10px] uppercase tracking-wider text-muted-foreground">
                        {template.pillar}
                      </span>
                    </div>
                    <p className="mt-1 text-sm text-muted-foreground">{template.description}</p>
                  </button>
                </li>
              );
            })}
          </ul>
        </FadeIn>
      ) : (
        <FadeIn key={current.id} className="mt-8">
          <h1 className="text-4xl text-balance">{current.title}</h1>
          <p className="mt-3 text-muted-foreground">{current.prompt}</p>
          <div className="mt-8">
            {current.type === "pillar" ? (
              <div className="grid gap-3">
                {PILLAR_CHOICES.map((choice) => {
                  const selected = answers.growthPillar === choice.id;
                  return (
                    <button
                      key={choice.id}
                      type="button"
                      onClick={() => setAnswers((a) => ({ ...a, growthPillar: choice.id as Pillar }))}
                      className={cn(
                        "rounded-xl border px-4 py-4 text-left",
                        selected ? "border-accent bg-accent/10" : "border-border bg-card hover:border-accent/40"
                      )}
                    >
                      <p className="font-display text-2xl">{choice.title}</p>
                      <p className="mt-1 text-sm text-muted-foreground">{choice.body}</p>
                    </button>
                  );
                })}
              </div>
            ) : current.type === "select" ? (
              <div className="flex flex-wrap gap-2">
                {current.options?.map((option) => {
                  const selected = String(answers[current.field]) === option;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => setAnswers((a) => ({ ...a, [current.field]: option }))}
                      className={cn(
                        "rounded-full border px-3 py-1.5 text-sm",
                        selected ? "border-accent bg-accent/15 text-foreground" : "border-border text-muted-foreground"
                      )}
                    >
                      {option}
                    </button>
                  );
                })}
              </div>
            ) : current.type === "short" ? (
              <Input
                value={String(answers[current.field] ?? "")}
                onChange={(event) =>
                  setAnswers((a) => ({ ...a, [current.field]: event.target.value }))
                }
                placeholder={current.placeholder}
                autoFocus
              />
            ) : (
              <Textarea
                value={String(answers[current.field] ?? "")}
                onChange={(event) =>
                  setAnswers((a) => ({ ...a, [current.field]: event.target.value }))
                }
                placeholder={current.placeholder}
                className="min-h-36"
                autoFocus
              />
            )}
          </div>
        </FadeIn>
      )}

      {error && <p className="mt-4 text-sm text-destructive">{error}</p>}

      <div className="mt-10 flex items-center justify-between">
        <Button
          type="button"
          variant="ghost"
          disabled={step === 0 || pending}
          onClick={() => {
            setError(null);
            setStep((s) => Math.max(0, s - 1));
          }}
        >
          Back
        </Button>
        <Button type="button" onClick={next} disabled={pending}>
          {pending ? "Reading you…" : isExpedition ? "Generate character" : "Continue"}
        </Button>
      </div>
    </div>
  );
}
