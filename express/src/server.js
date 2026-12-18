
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

// Health check
app.get("/api/v1/health", (req, res) => {
    return res.status(200).json({
        success: true,
        message: "TechNova API is running",
    });
});

// API routes
app.use("/api/v1", require("./middleware/developerTelemetry"));
console.log("Redis connected successfully.");

// 404 handler
app.use((req, res) => {
    return res.status(404).json({
        success: false,
        message: "API endpoint not found.",
    });
});

// Start server

const startServer = async () => {
    try {
        await sequelize.authenticate();
        console.log("Database connected successfully.");

        await connectRedis();
        console.log("Redis connected successfully.");

        // Load routes only after Redis is ready.
        const routes = require("./routes");
        app.use("/api/v1", routes);

        // Keep the 404 handler AFTER your API routes.
        app.use((req, res) => {
            return res.status(404).json({
                success: false,
                message: "API endpoint not found.",
            });
        });

        const server = app.listen(PORT, "0.0.0.0", () => {
            console.log(`TechNova API running on port ${PORT}`);
        });

        // Keep your existing graceful shutdown handlers here.
    } catch (error) {
        console.error("Failed to start TechNova API:", error);
        process.exit(1);
    }
};

startServer();

module.exports = app;
