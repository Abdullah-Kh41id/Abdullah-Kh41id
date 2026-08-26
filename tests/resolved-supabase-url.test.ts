import { describe, expect, it } from "vitest";
import { resolvedSupabaseUrl } from "@/lib/config";

describe("resolvedSupabaseUrl", () => {
  it("returns null for missing, blank, or placeholder values", () => {
    expect(resolvedSupabaseUrl()).toBeNull();
    expect(resolvedSupabaseUrl(null)).toBeNull();
    expect(resolvedSupabaseUrl("")).toBeNull();
    expect(resolvedSupabaseUrl("   ")).toBeNull();
    expect(resolvedSupabaseUrl("https://your-project.supabase.co")).toBeNull();
    expect(resolvedSupabaseUrl("https://abc.supabase.co/your-project")).toBeNull();
  });

  it("returns null for invalid URLs and non-Supabase hosts", () => {
    expect(resolvedSupabaseUrl("not a url")).toBeNull();
    expect(resolvedSupabaseUrl("https://antistagnant.vercel.app")).toBeNull();
    expect(resolvedSupabaseUrl("https://example.com")).toBeNull();
    expect(resolvedSupabaseUrl("https://project.supabase.co.evil.com")).toBeNull();
    expect(resolvedSupabaseUrl("https://supabase.co")).toBeNull();
  });

  it("keeps the project origin and strips REST or Auth paths", () => {
    expect(resolvedSupabaseUrl("https://abcdefgh.supabase.co")).toBe(
      "https://abcdefgh.supabase.co"
    );
    expect(resolvedSupabaseUrl("https://abcdefgh.supabase.co/")).toBe(
      "https://abcdefgh.supabase.co"
    );
    expect(resolvedSupabaseUrl("https://abcdefgh.supabase.co/rest/v1")).toBe(
      "https://abcdefgh.supabase.co"
    );
    expect(resolvedSupabaseUrl("https://abcdefgh.supabase.co/rest/v1/")).toBe(
      "https://abcdefgh.supabase.co"
    );
    expect(resolvedSupabaseUrl("https://abcdefgh.supabase.co/auth/v1/token")).toBe(
      "https://abcdefgh.supabase.co"
    );
  });

  it("trims whitespace before parsing", () => {
    expect(resolvedSupabaseUrl("  https://abcdefgh.supabase.co/rest/v1  ")).toBe(
      "https://abcdefgh.supabase.co"
    );
  });

  it("allows local Supabase hosts, including 127.0.0.1", () => {
    expect(resolvedSupabaseUrl("http://localhost:54321")).toBe("http://localhost:54321");
    expect(resolvedSupabaseUrl("http://localhost:54321/rest/v1")).toBe(
      "http://localhost:54321"
    );
    expect(resolvedSupabaseUrl("http://127.0.0.1:54321")).toBe("http://127.0.0.1:54321");
    expect(resolvedSupabaseUrl("http://127.0.0.1:54321/rest/v1/")).toBe(
      "http://127.0.0.1:54321"
    );
  });

  it("rejects other loopback aliases that are not localhost or 127.0.0.1", () => {
    expect(resolvedSupabaseUrl("http://[::1]:54321")).toBeNull();
  });
});
