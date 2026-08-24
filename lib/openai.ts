import OpenAI from "openai";

import { isOpenAIConfigured } from "@/lib/config";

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

export async function completeJson<T>(input: {
  system: string;
  user: string;
  temperature?: number;
  maxTokens?: number;
}): Promise<T | null> {
  if (!isOpenAIConfigured()) return null;
  try {
    const openai = getClient();
    const response = await openai.chat.completions.create({
      model: "gpt-4o-mini",
      temperature: input.temperature ?? 0.5,
      max_tokens: input.maxTokens ?? 1200,
      response_format: { type: "json_object" },
      messages: [
        { role: "system", content: input.system },
        { role: "user", content: input.user },
      ],
    });
    const text = response.choices[0]?.message?.content?.trim();
    if (!text) return null;
    return JSON.parse(text) as T;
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
      model: "gpt-4o-mini",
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
