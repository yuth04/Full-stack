"use strict";

const { Op } = require("sequelize");
const { redis } = require("../../../../config/redis");
const { sequelize, Session, SessionEvent } = require("../../../../models");
const { ensureRedis, revokeToken } = require("./token-revocation.service");
const { refreshKey } = require("./token.service");

async function revokeSession({
  sessionId,
  actorUserId,
  accessToken,
  accessTokenExp,
  refreshTokenJti,
  reason = "manual_revoke",
  reqMeta = {},
}) {
  const result = await sequelize.transaction(async (t) => {
    const session = await Session.findOne({
      where: { id: sessionId, userId: actorUserId },
      transaction: t,
      lock: t.LOCK.UPDATE,
    });

    if (!session) return { status: "not_found" };
    if (session.status === "revoked") return { status: "already_revoked", session };

    const now = new Date();
    await session.update(
      {
        status: "revoked",
        revokedAt: now,
        refreshTokenJtiHash: null,
      },
      { transaction: t }
    );

    await SessionEvent.create(
      {
        sessionId: session.id,
        userId: actorUserId,
        eventType: "revoked",
        ipAddress: reqMeta.ipAddress ?? null,
        userAgent: reqMeta.userAgent ?? null,
        metadata: { reason, revokedAt: now.toISOString() },
      },
      { transaction: t }
    );

    return { status: "revoked", session };
  });

  if (result.status !== "revoked") return result;

  if (refreshTokenJti && (await ensureRedis())) {
    await redis.del(refreshKey(refreshTokenJti)).catch(() => { });
  }

  if (accessToken && accessTokenExp) {
    await revokeToken(accessToken, accessTokenExp).catch((err) => {
      console.error("[AUTH] Failed to blacklist access token:", err.message);
    });
  }

  return result;
}
async function getActiveSessionsWithEvents(userId) {
  return Session.findAll({
    where: {
      userId,
      status: "active",
      [Op.or]: [{ expiresAt: null }, { expiresAt: { [Op.gt]: new Date() } }],
    },
    include: [
      {
        model: SessionEvent,
        as: "events",
        attributes: ["id", "eventType", "ipAddress", "userAgent", "metadata", "createdAt"],
        separate: true,
        order: [["createdAt", "DESC"]],
      },
    ],
    order: [
      ["lastActiveAt", "DESC"],
      ["id", "DESC"],
    ],
  });
}

module.exports = { getActiveSessionsWithEvents, revokeSession };
module.exports = { revokeSession };