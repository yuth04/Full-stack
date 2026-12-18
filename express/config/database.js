
"use strict";

require("dotenv").config();

const { Sequelize } = require("sequelize");

const requiredEnv = [
    "DB_NAME",
    "DB_USER",
    "DB_PASSWORD",
    "DB_HOST",
];

for (const key of requiredEnv) {
    if (!process.env[key]) {
        throw new Error(`Missing required environment variable: ${key}`);
    }
}

const isProduction = process.env.NODE_ENV === "production";
const useSsl = process.env.DB_SSL === "true";
const sequelize = new Sequelize(
    process.env.DB_NAME,
    process.env.DB_USER,
    process.env.DB_PASSWORD,
    {
        host: process.env.DB_HOST,
        port: Number(process.env.DB_PORT) || 5432,
        dialect: "postgres",
        logging: false,

        pool: {
            max: 10,
            min: 0,
            acquire: 30000,
            idle: 10000,
        },

        dialectOptions: {
            connectTimeout: 10000,
            ...(useSsl
                ? {
                    ssl: {
                        rejectUnauthorized: false,
                    },
                }
                : {}),
        },

        define: {
            timestamps: true,
            underscored: false,
        },

        retry: {
            max: 3,
        },
    }
);

module.exports = sequelize;
