import OpenAI from "openai";

import { isOpenAIConfigured } from "@/lib/config";

export const OPENAI_MODEL = "gpt-4o-mini";

let client: OpenAI | null = null;

function getClient() {
  if (!client) {
    const apiKey = process.env.OPENAI_API_KEY;
    if (!apiKey) {
      throw new Error("Missing OPENAI_API_KEY");
    }
    client = new OpenAI({ apiKey });
  }
  return client;
}

function stripFence(text: string) {
  const trimmed = text.trim();
  const fenced = trimmed.match(/^```(?:json)?\s*([\s\S]*?)\s*```$/i);
  return fenced?.[1]?.trim() ?? trimmed;
}

function extractJsonObject(text: string): unknown | null {
  const stripped = stripFence(text);
  try {
    return JSON.parse(stripped);
  } catch {
    const start = stripped.indexOf("{");
    const end = stripped.lastIndexOf("}");
    if (start >= 0 && end > start) {
      try {
        return JSON.parse(stripped.slice(start, end + 1));
      } catch {
        return null;
      }
    }
    return null;
  }
}

export async function completeJson<T>(input: {
  system: string;
  user: string;
  temperature?: number;
  maxTokens?: number;
}): Promise<T | null> {
  if (!isOpenAIConfigured()) return null;
  try {
    const openai = getClient();
    const system = /json/i.test(input.system)
      ? input.system
      : `${input.system}\n\nRespond with a JSON object.`;
    const response = await openai.chat.completions.create({
      model: OPENAI_MODEL,
      temperature: input.temperature ?? 0.5,
      max_tokens: input.maxTokens ?? 1200,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: system },
        { role: "user", content: input.user },
      ],
    });
    const text = response.choices[0]?.message?.content?.trim();
    if (!text) return null;
    const parsed = extractJsonObject(text);
    return parsed ? (parsed as T) : null;
  } catch (error) {
    console.error("[openai] completeJson failed", error);
    return null;
  }
}

export async function completeText(input: {
  system: string;
  user: string;
  temperature?: number;
  maxTokens?: number;
}): Promise<string | null> {
  if (!isOpenAIConfigured()) return null;
  try {
    const openai = getClient();
    const response = await openai.chat.completions.create({
      model: OPENAI_MODEL,
      temperature: input.temperature ?? 0.55,
      max_tokens: input.maxTokens ?? 700,
      messages: [
        { role: "system", content: input.system },
        { role: "user", content: input.user },
      ],
    });
    const text = response.choices[0]?.message?.content?.trim();
    return text || null;
  } catch (error) {
    console.error("[openai] completeText failed", error);
    return null;
  }
}
