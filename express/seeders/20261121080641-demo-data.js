'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const now = new Date();
    const ts = { createdAt: now, updatedAt: now };

    // 1. Categories
    await queryInterface.bulkInsert('Categories', [
      { id: 1, name: 'Laptops', slug: 'laptops', description: 'Notebook computers', isActive: true, ...ts },
      { id: 2, name: 'Accessories', slug: 'accessories', description: 'Laptop accessories', isActive: true, ...ts },
    ]);

    // 2. Brands
    await queryInterface.bulkInsert('Brands', [
      { id: 1, name: 'Dell', slug: 'dell', logo: '/uploads/brands/dell.png', isActive: true, ...ts },
      { id: 2, name: 'HP', slug: 'hp', logo: '/uploads/brands/hp.png', isActive: true, ...ts },
      { id: 3, name: 'Lenovo', slug: 'lenovo', logo: '/uploads/brands/lenovo.png', isActive: true, ...ts },
      { id: 4, name: 'ASUS', slug: 'asus', logo: '/uploads/brands/asus.png', isActive: true, ...ts },
    ]);

    // 3. Products (qty = 10 each: 2 variants x 5 units per batch)
    const products = [
      { id: 1, productName: 'Dell XPS 13', categoryId: 1, brandId: 1, price: 1299.0, slug: 'dell-xps-13',
        description: 'Ultra-portable 13-inch laptop with InfinityEdge display.' },
      { id: 2, productName: 'HP Pavilion 15', categoryId: 1, brandId: 2, price: 699.0, slug: 'hp-pavilion-15',
        description: 'Everyday 15-inch laptop for work and study.' },
      { id: 3, productName: 'Lenovo ThinkPad E14', categoryId: 1, brandId: 3, price: 849.0, slug: 'lenovo-thinkpad-e14',
        description: 'Reliable business laptop with a great keyboard.' },
      { id: 4, productName: 'ASUS ROG Strix G16', categoryId: 1, brandId: 4, price: 1599.0, slug: 'asus-rog-strix-g16',
        description: 'High-performance 16-inch gaming laptop.' },
    ];

    await queryInterface.bulkInsert(
      'Products',
      products.map(({ slug, ...p }) => ({
        ...p,
        slug,
        qty: 10,
        isActive: true,
        image: `/uploads/products/${slug}-1.jpg`,
        ...ts,
      }))
    );

    // 4. Product variants
    const variants = [
      { id: 1, productId: 1, variantName: '16GB / 512GB', sku: 'DELL-XPS13-16-512', costPrice: 1050, sellingPrice: 1299 },
      { id: 2, productId: 1, variantName: '32GB / 1TB', sku: 'DELL-XPS13-32-1TB', costPrice: 1350, sellingPrice: 1649 },
      { id: 3, productId: 2, variantName: '8GB / 256GB', sku: 'HP-PAV15-8-256', costPrice: 520, sellingPrice: 649 },
      { id: 4, productId: 2, variantName: '16GB / 512GB', sku: 'HP-PAV15-16-512', costPrice: 590, sellingPrice: 749 },
      { id: 5, productId: 3, variantName: '16GB / 512GB', sku: 'LEN-E14-16-512', costPrice: 680, sellingPrice: 849 },
      { id: 6, productId: 3, variantName: '16GB / 1TB', sku: 'LEN-E14-16-1TB', costPrice: 740, sellingPrice: 929 },
      { id: 7, productId: 4, variantName: '16GB / 1TB', sku: 'ASUS-G16-16-1TB', costPrice: 1280, sellingPrice: 1599 },
      { id: 8, productId: 4, variantName: '32GB / 2TB', sku: 'ASUS-G16-32-2TB', costPrice: 1650, sellingPrice: 1999 },
    ];
    await queryInterface.bulkInsert(
      'ProductVariants',
      variants.map((v) => ({ ...v, isActive: true, ...ts }))
    );

    // 5. Laptop specifications (one per product)
    await queryInterface.bulkInsert('LaptopSpecifications', [
      { productId: 1, processor: 'Intel Core i7', generation: '13th Gen', ram: '16GB LPDDR5', storage: '512GB NVMe SSD',
        gpu: 'Intel Iris Xe', displaySize: '13.4"', resolution: '1920x1200', refreshRate: '60Hz',
        battery: '55Wh', operatingSystem: 'Windows 11 Home', weight: '1.19kg', ...ts },
      { productId: 2, processor: 'Intel Core i5', generation: '12th Gen', ram: '8GB DDR4', storage: '256GB NVMe SSD',
        gpu: 'Intel UHD Graphics', displaySize: '15.6"', resolution: '1920x1080', refreshRate: '60Hz',
        battery: '41Wh', operatingSystem: 'Windows 11 Home', weight: '1.75kg', ...ts },
      { productId: 3, processor: 'AMD Ryzen 5', generation: '7000 Series', ram: '16GB DDR4', storage: '512GB NVMe SSD',
        gpu: 'AMD Radeon Graphics', displaySize: '14"', resolution: '1920x1080', refreshRate: '60Hz',
        battery: '47Wh', operatingSystem: 'Windows 11 Pro', weight: '1.41kg', ...ts },
      { productId: 4, processor: 'Intel Core i9', generation: '13th Gen', ram: '16GB DDR5', storage: '1TB NVMe SSD',
        gpu: 'NVIDIA RTX 4060', displaySize: '16"', resolution: '2560x1600', refreshRate: '165Hz',
        battery: '90Wh', operatingSystem: 'Windows 11 Home', weight: '2.50kg', ...ts },
    ]);

    // 6. Product images (2 per product, first one is primary)
    const images = [];
    products.forEach((p) => {
      [1, 2].forEach((n) => {
        images.push({
          productId: p.id,
          imageUrl: `/uploads/products/${p.slug}-${n}.jpg`,
          isPrimary: n === 1,
          ...ts,
        });
      });
    });
    await queryInterface.bulkInsert('ProductImages', images);

    // 7. Inventory batches (one per variant, 5 units each)
    const batches = variants.map((v) => ({
      productId: v.productId,
      variantId: v.id,
      batchNumber: `BATCH-2024-${String(v.id).padStart(3, '0')}`,
      quantityReceived: 5,
      quantityRemaining: 5,
      costPrice: v.costPrice,
      receivedAt: now,
      ...ts,
    }));
    await queryInterface.bulkInsert('InventoryBatches', batches);

    // 8. Serial numbers (5 per variant, matching the batch)
    const serials = [];
    variants.forEach((v) => {
      for (let i = 1; i <= 5; i++) {
        serials.push({
          productId: v.productId,
          variantId: v.id,
          serialNumber: `SN-${String(v.id).padStart(2, '0')}-${String(i).padStart(4, '0')}`,
          status: 'in_stock',
          ...ts,
        });
      }
    });
    await queryInterface.bulkInsert('ProductSerialNumbers', serials);
  },

  async down(queryInterface) {
    // Reverse order because of foreign keys
    await queryInterface.bulkDelete('ProductSerialNumbers', null, {});
    await queryInterface.bulkDelete('InventoryBatches', null, {});
    await queryInterface.bulkDelete('ProductImages', null, {});
    await queryInterface.bulkDelete('LaptopSpecifications', null, {});
    await queryInterface.bulkDelete('ProductVariants', null, {});
    await queryInterface.bulkDelete('Products', null, {});
    await queryInterface.bulkDelete('Brands', null, {});
    await queryInterface.bulkDelete('Categories', null, {});
  },
};