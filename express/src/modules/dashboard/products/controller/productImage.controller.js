"use strict";

const { uploadImage } = require("../../../../services/upload/upload.service");
const { PRODUCT_CLOUDINARY_FOLDER, PRODUCT_MESSAGES } = require("../constants/product.constants");

const uploadSingleImage = async (req, res, next) => {
    try {
        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "Please select an image.",
            });
        }

        const result = await uploadImage(req.file, PRODUCT_CLOUDINARY_FOLDER);

        return res.status(201).json({
            success: true,
            message: "Image uploaded successfully.",
            data: {
                url: result.secure_url,
                publicId: result.public_id,
                format: result.format,
                width: result.width,
                height: result.height,
            },
        });
    } catch (error) {
        next(error);
    }
};

module.exports = {
    uploadSingleImage,
};