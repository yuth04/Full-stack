"use strict";

const MAX_SLUG_LENGTH = 200;

const createSlug = (value, fallback = "item") => {
  const slug = String(value || "")
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, MAX_SLUG_LENGTH - 12)
    .replace(/-+$/g, "");

  return slug || fallback;
};

const findAvailableSlug = async ({
  model,
  value,
  transaction,
  fallback,
}) => {
  const baseSlug = createSlug(value, fallback);

  for (let suffix = 1; suffix <= 10000; suffix += 1) {
    const tail = suffix === 1 ? "" : `-${suffix}`;
    const slug = `${baseSlug.slice(0, MAX_SLUG_LENGTH - tail.length)}${tail}`;
    const existing = await model.findOne({
      where: { slug },
      attributes: ["id"],
      transaction,
    });

    if (!existing) return slug;
  }

  throw Object.assign(new Error("Unable to generate a unique slug."), {
    statusCode: 409,
  });
};

module.exports = {
  createSlug,
  findAvailableSlug,
};
