const requireAdmin = (req, res, next) => {
    const allowRoles = ["super-admin","admin", "manager", "staff", "cashier"];
    // req.user is set by your authMiddleware (which verified the JWT)
    if (!req.user) {
        return res.status(401).json({ message: "Not authenticated" });
    }

    // Check if the user has the admin role
    if (!allowRoles.includes(req.user.role)) {
        return res.status(403).json({
            success: false,
            message: "Access denied. Admins only."
        });
    }

    next();
};

module.exports = { requireAdmin };