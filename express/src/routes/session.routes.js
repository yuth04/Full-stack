"use strict";

const express = require("express");
const router = express.Router();

const {
  getActiveSessionsWithEvents,
  revokeSession,
} = require("../modules/auth/services/session-revocation.service");

const authMiddleware = require("../middleware/authMiddleware");

// Protect ALL session routes
router.use(authMiddleware);

const getClientIp = (req) => {
  const forwardedFor = req.headers["x-forwarded-for"];

  const first = Array.isArray(forwardedFor)
    ? forwardedFor[0]
    : forwardedFor?.split(",")[0];

  return first?.trim() || req.ip || null;
};

// Get active sessions
router.get("/", async (req, res, next) => {
  try {
    const sessions = await getActiveSessionsWithEvents(req.user.id);

    return res.json({
      success: true,
      data: sessions,
    });
  } catch (err) {
    return next(err);
  }
});

// Revoke session
router.post("/:id/revoke", async (req, res, next) => {
  try {
    const sessionId = Number(req.params.id);

    if (!Number.isInteger(sessionId) || sessionId <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid session id",
      });
    }

    const result = await revokeSession({
      sessionId,
      actorUserId: req.user.id,
      accessToken: req.authToken,
      accessTokenExp: req.tokenExpiresAt,
      reason: "manual_revoke",
      reqMeta: {
        ipAddress: getClientIp(req),
        userAgent: req.get("user-agent") ?? null,
      },
    });

    if (result.status === "not_found") {
      return res.status(404).json({
        success: false,
        message: "Session not found",
      });
    }

    if (result.status === "already_revoked") {
      return res.json({
        success: true,
        message: "Session already revoked",
      });
    }

    return res.json({
      success: true,
      message: "Session revoked",
      data: {
        id: sessionId,
        revokedAt: result.session.revokedAt,
      },
    });
  } catch (err) {
    return next(err);
  }
});

module.exports = router;