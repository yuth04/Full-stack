
"use strict";

const cloudinary = require("../../../config/cloudinary");

const uploadImage = (file, folder = "psar") => {
    return new Promise((resolve, reject) => {
        const stream = cloudinary.uploader.upload_stream(
            {
                folder,
                resource_type: "image",
            },
            (error, result) => {
                if (error) return reject(error);
                resolve(result);
            }
        );

        stream.end(file.buffer);
    });
};

const deleteImage = async (publicId) => {
    if (!publicId) return null;

    return cloudinary.uploader.destroy(publicId, {
        resource_type: "image",
    });
};

module.exports = {
    uploadImage,
    deleteImage,
};
