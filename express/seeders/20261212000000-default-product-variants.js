'use strict';

module.exports = {
  async up(queryInterface, Sequelize) {
    const transaction = await queryInterface.sequelize.transaction();

    try {
      const products = await queryInterface.sequelize.query(
        `SELECT id, price FROM "Products" ORDER BY id`,
        { transaction, type: Sequelize.QueryTypes.SELECT },
      );

      if (products.length === 0) {
        await transaction.commit();
        return;
      }

      const candidates = products.map((product) => ({
        productId: Number(product.id),
        variantName: 'Standard',
        sku: `VENDO-P${product.id}-STD`,
        sellingPrice: String(product.price),
        isActive: false,
      }));
      const skus = candidates.map((variant) => variant.sku);
      const existingVariants = await queryInterface.sequelize.query(
        `SELECT id, "productId", "variantName", sku, "costPrice", "sellingPrice", "isActive"
         FROM "ProductVariants"
         WHERE sku IN (:skus)`,
        {
          transaction,
          replacements: { skus },
          type: Sequelize.QueryTypes.SELECT,
        },
      );
      const existingBySku = new Map(existingVariants.map((variant) => [variant.sku, variant]));
      const now = new Date();
      const rowsToInsert = [];

      for (const candidate of candidates) {
        const existing = existingBySku.get(candidate.sku);
        if (existing) {
          const matches = Number(existing.productId) === candidate.productId
            && existing.variantName === candidate.variantName
            && Number(existing.sellingPrice) === Number(candidate.sellingPrice)
            && Number(existing.costPrice) === 0
            && existing.isActive === false;
          if (!matches) {
            throw new Error(`Variant SKU conflict for ${candidate.sku}; no existing variant was changed.`);
          }
          continue;
        }

        rowsToInsert.push({
          ...candidate,
          costPrice: 0,
          createdAt: now,
          updatedAt: now,
        });
      }

      if (rowsToInsert.length > 0) {
        await queryInterface.bulkInsert('ProductVariants', rowsToInsert, { transaction });
      }

      await transaction.commit();
      process.stdout.write(
        `Default product variant seeder: inserted ${rowsToInsert.length}; already present ${candidates.length - rowsToInsert.length}.\n`,
      );
    } catch (error) {
      if (!transaction.finished) await transaction.rollback();
      throw error;
    }
  },

  async down() {
    throw new Error(
      'This seeder intentionally does not delete variants. Remove generated variants only through an approved, reviewed operation.',
    );
  },
};
