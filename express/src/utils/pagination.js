
const getPagination = (req) => {
    const page = Math.max(
        1,
        parseInt(req.query.page, 10) || 1
    );

    const limit = Math.min(
        100,
        Math.max(1, parseInt(req.query.limit, 10) || 10)
    );

    const offset = (page - 1) * limit;

    return { page, limit, offset };
};

const getPaginationData = (count, page, limit) => {
    const totalPages = Math.ceil(count / limit);

    return {
        total: count,
        current_page: page,
        per_page: limit,
        last_page: totalPages,
        has_next_page: page < totalPages,
        has_previous_page: page > 1,
    };
};

module.exports = {
    getPagination,
    getPaginationData,
};
