
"use strict";

const cors = require("cors");

const allowedOrigins = [
  "http://localhost:3000",
  "http://localhost:4000",
  "https://technova-webapp.vercel.app",
  "https://technova-dashboard.vercel.app",
  ...(process.env.FRONTEND_URL || "")
    .split(",")
    .map((url) => url.trim().replace(/\/$/, ""))
    .filter(Boolean),
];

const corsOptions = {
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    console.error("[CORS] Blocked origin:", origin);
    return callback(new Error("Not allowed by CORS"));
  },

  methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],

  allowedHeaders: ["Content-Type", "Authorization"],

  credentials: true,
};

module.exports = cors(corsOptions);
