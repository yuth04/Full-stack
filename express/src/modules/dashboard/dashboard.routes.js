"use strict";

const router = require("express").Router();

const mount = (path, mod) => {
    if (typeof mod !== "function") {
        throw new Error(
            `Route module for "${path}" does not export a router function (got ${typeof mod}).`,
        );
    }
    router.use(path, mod);
};


mount("/products", require("./products/product.routes"));
mount("/product-variants", require("./products/productVariant.routes"));
mount("/brands", require("./brands/brand.routes"));
mount("/categories", require("./categories/category.routes"));
mount("/roles", require("./RBAC/role.routes"));
mount("/permissions", require("./RBAC/permission.routes"));
mount("/inventory", require("./inventory/inventory.routes"));
mount("/laptop-specifications", require("./laptopSpecifications/laptopSpecification.routes"));
mount("/customers", require("./customers/customer.routes"));
mount("/users", require("./users/users.routes"));
mount("/developer-tools", require("./developer-tools/developerTools.routes"));
mount("/orders", require("./orders/order.routes"));
mount("/pos", require("./pos/pos.routes"));

module.exports = router;