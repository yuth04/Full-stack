"use strict";

const express = require("express");
const router = express.Router();
const controller = require("./controller/clientBrand.controller");

router.get("/", controller.listBrands);

module.exports = router;