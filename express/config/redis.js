"use strict";

const { createClient } = require("redis");

const redis = createClient({
  url: process.env.REDIS_URL,
  socket: {
    reconnectStrategy: (retries) => {
      if (retries > 10) {
        console.error("Redis: Maximum reconnection attempts reached.");
        return new Error("Redis connection failed.");
      }
      return Math.min(retries * 500, 5000);
    },
  },
});

redis.on("connect", () => {
  console.log("Redis connecting...");
});

redis.on("ready", () => {
  console.log("Redis ready.");
});

redis.on("reconnecting", () => {
  console.log("Redis reconnecting...");
});

redis.on("error", (error) => {
  console.error("Redis error:", error.message);
});

redis.on("end", () => {
  console.log("Redis connection closed.");
});

let connectPromise = null;

function waitForReady(timeoutMs = 10_000) {
  if (redis.isReady) {
    return Promise.resolve(redis);
  }

  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      cleanup();
      reject(new Error("Redis connection timed out waiting for ready state."));
    }, timeoutMs);

    const onReady = () => {
      cleanup();
      resolve(redis);
    };

    const onError = (err) => {
      cleanup();
      reject(err);
    };

    const cleanup = () => {
      clearTimeout(timer);
      redis.off("ready", onReady);
      redis.off("error", onError);
    };

    redis.once("ready", onReady);
    redis.once("error", onError);
  });
}

async function connectRedis() {
  if (redis.isReady) {
    return redis;
  }

  if (!connectPromise) {
    connectPromise = (async () => {
      try {
        if (!redis.isOpen) {
          await redis.connect();
        }
        return await waitForReady();
      } finally {
        connectPromise = null;
      }
    })();
  }

  return connectPromise;
}

async function disconnectRedis() {
  connectPromise = null;
  if (redis.isOpen) {
    await redis.quit();
  }
}

module.exports = {
  redis,
  connectRedis,
  disconnectRedis,
};