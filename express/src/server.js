
"use strict";

require("dotenv").config();

const express = require("express");
const cookieParser = require("cookie-parser");
const path = require("path");

const sequelize = require("../config/database");
const {
    connectRedis,
    disconnectRedis,
} = require("../config/redis");

const apiCors = require("./middleware/apiCors");

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(apiCors);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static uploads
app.use("/uploads", express.static(path.join(__dirname, "uploads")));
app.use((req, res, next) => {
  res.setHeader('Cross-Origin-Opener-Policy', 'same-origin-allow-popups');
  next();
});
// Health check
app.get("/api/v1/health", (req, res) => {
    return res.status(200).json({
        success: true,
        message: "TechNova API is running",
    });
});

// Start server
const startServer = async () => {
    try {
        // Connect PostgreSQL
        await sequelize.authenticate();
        console.log("Database connected successfully.");

        // Connect Redis
        await connectRedis();
        console.log("Redis connected successfully.");

        // Load middleware and routes after Redis is ready
        const developerTelemetry = require("./middleware/developerTelemetry");
        const routes = require("./routes");

        app.use("/api/v1", developerTelemetry);
        app.use("/api/v1", routes);

        // 404 handler (must be last)
        app.use((req, res) => {
            return res.status(404).json({
                success: false,
                message: "API endpoint not found.",
            });
        });

        const server = app.listen(PORT, "0.0.0.0", () => {
            console.log(`TechNova API running on port ${PORT}`);
        });

        // Graceful shutdown
        let isShuttingDown = false;

        const shutdown = async (signal) => {
            if (isShuttingDown) return;

            isShuttingDown = true;
            console.log(`${signal} received. Shutting down...`);

            server.close(async (error) => {
                try {
                    if (error) throw error;

                    await disconnectRedis();
                    await sequelize.close();

                    console.log("All connections closed successfully.");
                    process.exit(0);
                } catch (error) {
                    console.error("Shutdown failed:", error);
                    process.exit(1);
                }
            });
        };

        process.on("SIGTERM", () => shutdown("SIGTERM"));
        process.on("SIGINT", () => shutdown("SIGINT"));

    } catch (error) {
        console.error("Failed to start TechNova API:", error);
        process.exit(1);
    }
};

startServer();

module.exports = app;
