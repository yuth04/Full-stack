"use strict";
require("dotenv").config(); 
const express = require("express");
const cookieParser = require("cookie-parser");
const path = require("path");
const sequelize = require("../config/database");
const { connectRedis } = require("../config/redis");
const apiCors = require("./middleware/apiCors");

const app = express();
const PORT = process.env.PORT || 3001;
app.use(apiCors);
app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static uploads
app.use("/uploads", express.static(path.join(__dirname, "./uploads")));

// Health check (public)
app.get("/", (req, res) => {
    return res.status(200).json({ success: true, message: "API is running" });
});

// All API routes (public + protected) live in routes/index.js
app.use("/api/v1", require("./middleware/developerTelemetry"));
app.use("/api/v1", require("./routes"));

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
        console.log("Database connection established successfully.");

        await connectRedis();
        console.log("Redis connected.");

        app.listen(PORT, () => {
            console.log(`Server running at http://localhost:${PORT}`);
        });
    } catch (error) {
        console.error("Failed to start server:", error);
        process.exit(1);
    }
};

startServer();

module.exports = app;
