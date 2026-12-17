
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

async function connectRedis() {
    if (!redis.isOpen) {
        await redis.connect();
    }

    if (!redis.isReady) {
        throw new Error("Redis connection is not ready.");
    }

    return redis;
}

async function disconnectRedis() {
    if (redis.isOpen) {
        await redis.quit();
    }
}

module.exports = {
    redis,
    connectRedis,
    disconnectRedis,
};







// const { createClient } = require('redis');
// const redis = createClient({ url: process.env.REDIS_URL });

// redis.on("error", (err) => console.error("Redis error", err.message));

// async function connectRedis() {
//     if (!redis.isOpen) {
//         await redis.connect();
//         console.log("Redis connected");

//     }
// }
// module.exports = { redis, connectRedis };