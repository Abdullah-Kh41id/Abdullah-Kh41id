import OpenAI from "openai";

let client: OpenAI | null = null;

function getClient() {
  if (!client) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("Missing OPENAI_API_KEY env var");
    }
    client = new OpenAI({ apiKey });
  }
  return client;
}

export interface GenerateQuoteSummaryInput {
  jobDescription: string;
  labourCost: number;
  materialCost: number;
}

const SYSTEM_PROMPT = `You are an assistant that writes short, professional quote descriptions for a plumbing business.
Rewrite the tradesperson's rough job notes into 1-3 clear, professional sentences suitable for a customer-facing quote.
Rules:
- Use plain, confident, professional language a plumber would use on an invoice.
- Do not invent work that wasn't mentioned.
- Do not mention prices, currency, or costs.
- Do not use markdown, bullet points, or headings.
- Keep it concise (roughly 20-60 words).`;

/**
 * Turns rough job notes into a polished, customer-facing quote summary.
 * Falls back to the raw job description if OpenAI is unavailable, so
 * quote creation never fully breaks because of a third-party outage.
 */
export async function generateQuoteSummary({
  jobDescription,
  labourCost,
  materialCost,
}: GenerateQuoteSummaryInput): Promise<string> {
  if (!process.env.OPENAI_API_KEY) {
    return jobDescription;
  }

  try {
    const openai = getClient();

    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: 0.4,
      max_tokens: 150,
      messages: [
        { role: "system", content: SYSTEM_PROMPT },
        {
          role: "user",
          content: `Job notes: "${jobDescription}"\nLabour cost: ${labourCost}\nMaterial cost: ${materialCost}\n\nWrite the professional quote summary now.`,
        },
      ],
    });

    const summary = response.choices[0]?.message?.content?.trim();
    return summary && summary.length > 0 ? summary : jobDescription;
  } catch (error) {
    console.error("[openai] generateQuoteSummary failed", error);
    return jobDescription;
  }
}
