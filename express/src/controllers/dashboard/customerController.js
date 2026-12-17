"use strict";

const { Op } = require("sequelize");
const { Role, User } = require("../../../models");

const listCustomers = async (req, res) => {
  try {
    const page = Number(req.query.page ?? 1);
    const limit = Math.min(Number(req.query.limit ?? 20), 100);
    if (!Number.isSafeInteger(page) || page <= 0) {
      return res.status(400).json({
        success: false,
        message: "Page must be a positive integer.",
      });
    }
    if (!Number.isSafeInteger(limit) || limit <= 0) {
      return res.status(400).json({
        success: false,
        message: "Limit must be a positive integer.",
      });
    }

    const where = { isActive: true };
    const search = String(req.query.search || "").trim();
    if (search.length > 100) {
      return res.status(400).json({
        success: false,
        message: "Search text must be 100 characters or fewer.",
      });
    }
    if (search) {
      where[Op.or] = [
        { firstName: { [Op.iLike]: `%${search}%` } },
        { lastName: { [Op.iLike]: `%${search}%` } },
        { email: { [Op.iLike]: `%${search}%` } },
      ];
    }

    const { count, rows } = await User.findAndCountAll({
      where,
      attributes: ["id", "firstName", "lastName", "email"],
      include: [{
        model: Role,
        as: "role",
        attributes: [],
        where: { name: "customer", isActive: true },
        required: true,
      }],
      distinct: true,
      limit,
      offset: (page - 1) * limit,
      order: [["firstName", "ASC"], ["lastName", "ASC"], ["id", "ASC"]],
    });

    return res.status(200).json({
      success: true,
      message: "Customers fetched successfully.",
      data: rows,
      pagination: {
        total: count,
        current_page: page,
        per_page: limit,
        last_page: Math.max(Math.ceil(count / limit), 1),
        has_next_page: page * limit < count,
        has_previous_page: page > 1,
      },
    });
  } catch (error) {
    console.error("Failed to fetch customers.", error);
    return res.status(500).json({
      success: false,
      message: "Failed to fetch customers.",
    });
  }
};

module.exports = { listCustomers };
