"use client";

import { useMemo, useState, useTransition } from "react";
import { useActionState } from "react";
import { Sparkles, Loader2 } from "lucide-react";

import { createQuoteAction, generateSummaryAction, type ActionState } from "@/actions/quotes";
import { SubmitButton } from "@/components/submit-button";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { formatCurrency } from "@/lib/utils";

const initialState: ActionState = {};

export function QuoteForm() {
  const [state, formAction] = useActionState(createQuoteAction, initialState);
  const [jobDescription, setJobDescription] = useState("");
  const [labourCost, setLabourCost] = useState("");
  const [materialCost, setMaterialCost] = useState("");
  const [aiSummary, setAiSummary] = useState("");
  const [generateError, setGenerateError] = useState<string | undefined>();
  const [isGenerating, startGenerating] = useTransition();

  const total = useMemo(() => {
    const labour = Number(labourCost) || 0;
    const material = Number(materialCost) || 0;
    return labour + material;
  }, [labourCost, materialCost]);

  function handleGenerate() {
    setGenerateError(undefined);
    startGenerating(async () => {
      const result = await generateSummaryAction({
        jobDescription,
        labourCost: Number(labourCost) || 0,
        materialCost: Number(materialCost) || 0,
      });
      if (result.error) {
        setGenerateError(result.error);
      } else if (result.summary) {
        setAiSummary(result.summary);
      }
    });
  }

  return (
    <form action={formAction} className="flex flex-col gap-6">
      <input type="hidden" name="aiSummary" value={aiSummary} />

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Customer details</CardTitle>
        </CardHeader>
        <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div className="flex flex-col gap-2 sm:col-span-2">
            <Label htmlFor="customerName">Customer name</Label>
            <Input id="customerName" name="customerName" placeholder="John Smith" required />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="customerEmail">Customer email</Label>
            <Input
              id="customerEmail"
              name="customerEmail"
              type="email"
              placeholder="john@example.com"
            />
          </div>
          <div className="flex flex-col gap-2">
            <Label htmlFor="customerPhone">Phone</Label>
            <Input id="customerPhone" name="customerPhone" placeholder="07700 900000" />
          </div>
          <div className="flex flex-col gap-2 sm:col-span-2">
            <Label htmlFor="customerAddress">Address</Label>
            <Input
              id="customerAddress"
              name="customerAddress"
              placeholder="12 High Street, London"
            />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Job details</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
          <div className="flex flex-col gap-2">
            <Label htmlFor="jobDescription">Job description (your rough notes)</Label>
            <Textarea
              id="jobDescription"
              name="jobDescription"
              placeholder="e.g. replace kitchen mixer tap, customer supplied tap, old one leaking"
              value={jobDescription}
              onChange={(e) => setJobDescription(e.target.value)}
              rows={3}
              required
            />
          </div>

          <div>
            <Button
              type="button"
              variant="outline"
              onClick={handleGenerate}
              disabled={isGenerating || jobDescription.trim().length < 5}
              className="gap-2"
            >
              {isGenerating ? (
                <Loader2 className="size-4 animate-spin" />
              ) : (
                <Sparkles className="size-4" />
              )}
              {isGenerating ? "Writing your quote…" : "Generate Quote"}
            </Button>
            {generateError && (
              <p className="mt-2 text-sm text-destructive">{generateError}</p>
            )}
          </div>

          {aiSummary && (
            <div className="flex flex-col gap-2 rounded-lg border border-dashed border-primary/40 bg-accent/40 p-4">
              <Label htmlFor="aiSummaryDisplay" className="flex items-center gap-1.5 text-primary">
                <Sparkles className="size-3.5" />
                Professional summary (shown to customer)
              </Label>
              <Textarea
                id="aiSummaryDisplay"
                value={aiSummary}
                onChange={(e) => setAiSummary(e.target.value)}
                rows={3}
                className="bg-background"
              />
            </div>
          )}

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex flex-col gap-2">
              <Label htmlFor="labourCost">Labour cost (£)</Label>
              <Input
                id="labourCost"
                name="labourCost"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={labourCost}
                onChange={(e) => setLabourCost(e.target.value)}
                required
              />
            </div>
            <div className="flex flex-col gap-2">
              <Label htmlFor="materialCost">Material cost (£)</Label>
              <Input
                id="materialCost"
                name="materialCost"
                type="number"
                inputMode="decimal"
                min="0"
                step="0.01"
                placeholder="0.00"
                value={materialCost}
                onChange={(e) => setMaterialCost(e.target.value)}
                required
              />
            </div>
          </div>

          <div className="flex items-center justify-between rounded-lg bg-muted px-4 py-3">
            <span className="text-sm font-medium text-muted-foreground">Total</span>
            <span className="text-xl font-bold">{formatCurrency(total)}</span>
          </div>
        </CardContent>
      </Card>

      {state?.error && (
        <p className="rounded-md bg-destructive/10 px-3 py-2 text-sm text-destructive">
          {state.error}
        </p>
      )}

      <div className="flex flex-col gap-3 sm:flex-row-reverse">
        <SubmitButton
          name="intent"
          value="send"
          size="lg"
          className="flex-1"
          pendingText="Sending quote…"
        >
          Create &amp; Send Quote
        </SubmitButton>
        <SubmitButton
          name="intent"
          value="draft"
          size="lg"
          variant="outline"
          className="flex-1"
          pendingText="Saving…"
        >
          Save as Draft
        </SubmitButton>
      </div>
    </form>
  );
}
