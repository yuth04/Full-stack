import { describe, it, expect } from "vitest";
import request from "supertest";

import app from "../../../src/app";

describe("POST /api/v1/auth/login", () => {
  it("should reject invalid credentials", async () => {
    const response = await request(app)
      .post("/api/v1/auth/login")
      .send({
        email: "invalid@example.com",
        password: "WrongPassword123",
      });

    expect(response.status).toBe(401);
  });
});