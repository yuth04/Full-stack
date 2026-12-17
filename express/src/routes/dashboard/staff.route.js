const express = require("express");
const { getStaffs } = require("../../controllers/dashboard/staffController");
const { assignStaffRole } = require("../../controllers/dashboard/userRoleController");
const authorizePermission = require("../../middleware/authorizePermission");
const router = express.Router();
router.get('/', authorizePermission("user.read"), getStaffs);
router.put("/:id/role", authorizePermission("user.assign_role"), assignStaffRole);



module.exports = router;