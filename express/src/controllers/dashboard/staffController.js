const { redis } = require("../../../config/redis");
const { User, Role } = require("../../../models");
const { getPagination, getPaginationData } = require("../../../utils/pagination");
const { getStaffCacheKey } = require("../../services/staff/staffCache");

const CACHE_TTL = 60;

// Get all staffs
const getStaffs = async (req, res) => {
    try {
        // Pagination
        const { page, limit, offset } = getPagination(req);
        const cacheKey = await getStaffCacheKey(page, limit);
        // Check Redis cache
        const cacheStaffs = await redis.get(cacheKey);

        if (cacheStaffs) {
            return res.status(200).json({
                success: true,
                message: "Staffs fetched successfully (cache).",
                ...JSON.parse(cacheStaffs),
            });
        }

        // Fetch staffs from PostgreSQL
        const { count, rows: staffs } = await User.findAndCountAll({
            distinct: true,
            offset,
            limit,
            attributes: {
                exclude: ["password"],
            },
            include: [
                {
                    model: Role,
                    as: "role",
                    attributes: ["id", "name", "description"],
                },
            ],
            order: [["id", "ASC"]],
        });
        // Response data
        const responseData = {
            data: staffs,
            pagination: getPaginationData(count, page, limit),
        };
        // Save data to Redis
        await redis.setEx(
            cacheKey,
            CACHE_TTL,
            JSON.stringify(responseData)
        );

        return res.status(200).json({
            success: true,
            message: "Staffs fetched successfully.",
            ...responseData
        });
    } catch (error) {
        console.error("Error fetching staffs:", error);

        return res.status(500).json({
            success: false,
            message: "Failed to fetch staffs.",
        });
    }
};

module.exports = {
    getStaffs,
};