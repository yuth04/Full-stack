"use strict";

const express = require("express");
const multer = require("multer");

const router = express.Router();

const authenticate = require("../../../middleware/authMiddleware");

const controller = require("./controllers/profile.controll");

const upload = multer({
    storage: multer.memoryStorage(),
    limits: {
        fileSize: 2 * 1024 * 1024,
        files: 1,
    },
    fileFilter: (req, file, callback) => {
        const allowedTypes = [
            "image/jpeg",
            "image/png",
            "image/webp",
        ];

        if (!allowedTypes.includes(file.mimetype)) {
            return callback(
                new Error("Only JPG, PNG, and WEBP images are allowed.")
            );
        }

        callback(null, true);
    },
});

router.use(authenticate);

router.get("/me", controller.getProfile);

router.patch("/me", controller.updateProfile);
router.patch("/me/change-password", controller.changePassword);
router.patch(
    "/me/avatar",
    upload.single("avatar"),
    controller.updateAvatar
);

router.delete("/me/avatar", controller.deleteAvatar);

module.exports = router;