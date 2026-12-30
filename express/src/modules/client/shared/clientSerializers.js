"use strict";

const toPlain = (r) => (r && typeof r.get === "function" ? r.get({ plain: true }) : r);

const toPublicImageUrl = (value) => {
    if (typeof value !== "string" || !value.trim()) return null;
    const image = value.trim();

    if (/^https?:\/\//i.test(image)) {
        try {
            const url = new URL(image);
            if (url.protocol !== "https:" || url.username || url.password) return null;
            return url.toString();
        } catch { return null; }
    }
    if (/^[a-z][a-z0-9+.-]*:/i.test(image)) return null;
    if (image.startsWith("//")) return null;

    const normalized = image.replace(/\\/g, "/").replace(/^\/+/, "");
    const segments = normalized.split("/").filter(Boolean);
    if (!segments.length || segments.some((s) => s === "." || s === "..")) return null;

    const uploadPath = segments[0] === "uploads" ? segments : ["uploads", ...segments];
    return `/${uploadPath.map((s) => encodeURIComponent(s)).join("/")}`;
};

const toPublicCategory = (record) => {
    if (!record) return null;
    const c = toPlain(record);
    return {
        id: c.id,
        slug: c.slug,
        name: c.name,
        description: c.description || null,
        imageUrl: toPublicImageUrl(c.logo),
    };
};

const toPublicBrand = (record) => {
    if (!record) return null;
    const b = toPlain(record);
    return {
        id: b.id,
        slug: b.slug,
        name: b.name,
        logoUrl: toPublicImageUrl(b.logo),
    };
};

const getPublicImages = (product) => {
    const sourceImages = [
        ...(product.image ? [{ imageUrl: product.image, isPrimary: true }] : []),
        ...(Array.isArray(product.images) ? product.images : []),
    ];
    const seen = new Set();
    return sourceImages
        .sort((l, r) => Number(Boolean(r.isPrimary)) - Number(Boolean(l.isPrimary)))
        .reduce((images, img) => {
            const imageUrl = toPublicImageUrl(img.imageUrl || img.image);
            if (!imageUrl || seen.has(imageUrl)) return images;
            seen.add(imageUrl);
            images.push({ imageUrl, isPrimary: Boolean(img.isPrimary) });
            return images;
        }, []);
};

const toPublicProductListItem = (record) => {
    const p = toPlain(record);
    return {
        id: p.id,
        slug: p.slug,
        name: p.productName,
        description: p.description || null,
        imageUrl: getPublicImages(p)[0]?.imageUrl || null,
        price: p.price == null ? null : String(p.price),
        category: toPublicCategory(p.category),
        brand: toPublicBrand(p.brand),
    };
};

const toPublicProductDetail = (record) => {
    const p = toPlain(record);
    const specifications = toPlain(p.laptopSpecification);
    const fields = [
        "processor", "generation", "ram", "storage", "gpu",
        "displaySize", "resolution", "refreshRate", "battery", "operatingSystem",
    ];
    return {
        ...toPublicProductListItem(p),
        images: getPublicImages(p),
        variants: (p.variants || []).map((vr) => {
            const v = toPlain(vr);
            return {
                id: v.id,
                name: v.variantName,
                sku: v.sku || null,
                sellingPrice: v.sellingPrice == null ? null : String(v.sellingPrice),
            };
        }),
        specifications: specifications
            ? fields.reduce((acc, key) => {
                const value = specifications[key];
                if (value !== null && value !== undefined && value !== "") acc[key] = value;
                return acc;
            }, {})
            : {},
    };
};

const makePagination = ({ page, limit, total }) => ({
    current_page: page,
    per_page: limit,
    total,
    total_pages: Math.ceil(total / limit),
});

const stableQueryKey = (prefix, values) => {
    const stable = Object.keys(values).sort().reduce((r, k) => {
        r[k] = values[k];
        return r;
    }, {});
    return `${prefix}${encodeURIComponent(JSON.stringify(stable))}`;
};

const createClientHandler = (action, successMessage, errorMessage) =>
    async (req, res) => {
        try {
            const result = await action(req);
            return res.status(200).json({
                success: true,
                message: successMessage,
                ...(result && Object.prototype.hasOwnProperty.call(result, "items")
                    ? { data: result.items, pagination: result.pagination }
                    : { data: result }),
            });
        } catch (error) {
            const status = Number.isInteger(error.statusCode) ? error.statusCode : 500;
            if (status >= 500) console.error(errorMessage, error);
            return res.status(status).json({
                success: false,
                message: status < 500 ? error.message : errorMessage,
            });
        }
    };

module.exports = {
    toPlain,
    toPublicImageUrl,
    toPublicCategory,
    toPublicBrand,
    getPublicImages,
    toPublicProductListItem,
    toPublicProductDetail,
    makePagination,
    stableQueryKey,
    createClientHandler,
};