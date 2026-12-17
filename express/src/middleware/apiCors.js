// "use strict";

// const cors = require("cors");

// const apiCors = cors({
//   origin: ["http://localhost:3000", "http://localhost:4000"],
//   methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
//   allowedHeaders: ["Content-Type", "Authorization"],
// });

// module.exports = (req, res, next) => {
//   const isPublicStorefrontRequest =
//     req.path === "/api/v1/public" || req.path.startsWith("/api/v1/public/");
//   if (isPublicStorefrontRequest) return next();
//   return apiCors(req, res, next);
// };
"use strict";

const cors = require("cors");

const corsOptions = {
  origin: [
    "http://localhost:3000",
    "http://localhost:4000",
  ],
  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS",
  ],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
  ],
  credentials: true,
};

module.exports = cors(corsOptions);