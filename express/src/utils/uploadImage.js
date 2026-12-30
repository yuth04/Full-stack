const cloudinary = require("../../config/cloudinary");

exports.uploadImage = (buffer, folder = "products") =>
  new Promise((resolve, reject) => {
    cloudinary.uploader
      .upload_stream({ folder }, (err, result) => (err ? reject(err) : resolve(result)))
      .end(buffer);
  });