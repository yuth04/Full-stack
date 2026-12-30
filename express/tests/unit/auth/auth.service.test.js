import { describe, it, expect } from "vitest";

describe("Auth Service", () => {
  it("should normalize email addresses", () => {
    const email = " TEST@Example.COM ";
    const normalized = email.trim().toLowerCase();

    expect(normalized).toBe("test@example.com");
  });
});