
'use strict';

/** @type {import('sequelize-cli').Migration} */
module.exports = {
  async up(queryInterface) {
    const sequelize = queryInterface.sequelize;
    const now = new Date();
    const timestamps = {
      createdAt: now,
      updatedAt: now,
    };

    // Insert or retrieve an existing record by its unique column.
    const ensureRecord = async (table, uniqueColumn, record) => {
      const quote = queryInterface.quoteIdentifier.bind(queryInterface);

      const [existing] = await sequelize.query(
        `SELECT * FROM ${quote(table)}
         WHERE ${quote(uniqueColumn)} = :uniqueValue
         LIMIT 1`,
        {
          replacements: {
            uniqueValue: record[uniqueColumn],
          },
        }
      );

      if (existing.length) return existing[0];

      const columns = Object.keys(record);
      const columnNames = columns.map(quote).join(', ');
      const values = columns.map((column) => `:${column}`).join(', ');

      const [inserted] = await sequelize.query(
        `INSERT INTO ${quote(table)}
         (${columnNames})
         VALUES (${values})
         RETURNING *`,
        {
          replacements: record,
        }
      );

      return inserted[0];
    };

    // 1. Categories
    const categoryData = [
      {
        name: 'Laptops',
        slug: 'laptops',
        description: 'Notebook computers',
        isActive: true,
        ...timestamps,
      },
      {
        name: 'Accessories',
        slug: 'accessories',
        description: 'Laptop accessories',
        isActive: true,
        ...timestamps,
      },
    ];

    const categories = {};

    for (const category of categoryData) {
      const result = await ensureRecord(
        'Categories',
        'slug',
        category
      );

      categories[result.slug] = result;
    }

    // 2. Brands
    const brandData = [
      {
        name: 'Dell',
        slug: 'dell',
        logo: '/uploads/brands/dell.png',
        isActive: true,
        ...timestamps,
      },
      {
        name: 'HP',
        slug: 'hp',
        logo: '/uploads/brands/hp.png',
        isActive: true,
        ...timestamps,
      },
      {
        name: 'Lenovo',
        slug: 'lenovo',
        logo: '/uploads/brands/lenovo.png',
        isActive: true,
        ...timestamps,
      },
      {
        name: 'ASUS',
        slug: 'asus',
        logo: '/uploads/brands/asus.png',
        isActive: true,
        ...timestamps,
      },
    ];

    const brands = {};

    for (const brand of brandData) {
      const result = await ensureRecord(
        'Brands',
        'slug',
        brand
      );

      brands[result.slug] = result;
    }

    // 3. Products
    const productData = [
      {
        productName: 'Dell XPS 13',
        categoryId: categories.laptops.id,
        brandId: brands.dell.id,
        price: 1299.0,
        slug: 'dell-xps-13',
        description: 'Ultra-portable 13-inch laptop with InfinityEdge display.',
      },
      {
        productName: 'HP Pavilion 15',
        categoryId: categories.laptops.id,
        brandId: brands.hp.id,
        price: 699.0,
        slug: 'hp-pavilion-15',
        description: 'Everyday 15-inch laptop for work and study.',
      },
      {
        productName: 'Lenovo ThinkPad E14',
        categoryId: categories.laptops.id,
        brandId: brands.lenovo.id,
        price: 849.0,
        slug: 'lenovo-thinkpad-e14',
        description: 'Reliable business laptop with a great keyboard.',
      },
      {
        productName: 'ASUS ROG Strix G16',
        categoryId: categories.laptops.id,
        brandId: brands.asus.id,
        price: 1599.0,
        slug: 'asus-rog-strix-g16',
        description: 'High-performance 16-inch gaming laptop.',
      },
    ];

    const products = {};

    for (const product of productData) {
      const result = await ensureRecord(
        'Products',
        'slug',
        {
          ...product,
          isActive: true,
          image: `/uploads/products/${product.slug}-1.jpg`,
          ...timestamps,
        }
      );

      products[result.slug] = result;
    }

    // 4. Laptop specifications
    const specifications = [
      {
        productSlug: 'dell-xps-13',
        processor: 'Intel Core i7',
        generation: '13th Gen',
        ram: '16GB LPDDR5',
        storage: '512GB NVMe SSD',
        gpu: 'Intel Iris Xe',
        displaySize: '13.4"',
        resolution: '1920x1200',
        refreshRate: '60Hz',
        battery: '55Wh',
        operatingSystem: 'Windows 11 Home',
        weight: '1.19kg',
      },
      {
        productSlug: 'hp-pavilion-15',
        processor: 'Intel Core i5',
        generation: '12th Gen',
        ram: '8GB DDR4',
        storage: '256GB NVMe SSD',
        gpu: 'Intel UHD Graphics',
        displaySize: '15.6"',
        resolution: '1920x1080',
        refreshRate: '60Hz',
        battery: '41Wh',
        operatingSystem: 'Windows 11 Home',
        weight: '1.75kg',
      },
      {
        productSlug: 'lenovo-thinkpad-e14',
        processor: 'AMD Ryzen 5',
        generation: '7000 Series',
        ram: '16GB DDR4',
        storage: '512GB NVMe SSD',
        gpu: 'AMD Radeon Graphics',
        displaySize: '14"',
        resolution: '1920x1080',
        refreshRate: '60Hz',
        battery: '47Wh',
        operatingSystem: 'Windows 11 Pro',
        weight: '1.41kg',
      },
      {
        productSlug: 'asus-rog-strix-g16',
        processor: 'Intel Core i9',
        generation: '13th Gen',
        ram: '16GB DDR5',
        storage: '1TB NVMe SSD',
        gpu: 'NVIDIA RTX 4060',
        displaySize: '16"',
        resolution: '2560x1600',
        refreshRate: '165Hz',
        battery: '90Wh',
        operatingSystem: 'Windows 11 Home',
        weight: '2.50kg',
      },
    ];

    for (const specification of specifications) {
      const { productSlug, ...data } = specification;

      if (!products[productSlug]) {
        throw new Error(`Product not found: ${productSlug}`);
      }

      await ensureRecord(
        'LaptopSpecifications',
        'productId',
        {
          ...data,
          productId: products[productSlug].id,
          ...timestamps,
        }
      );
    }

    console.info('Technova demo data seeded successfully.');
  },

  async down() {
    // Intentionally preserve existing data.
  },
};
