require('dotenv').config();
const bcrypt = require('bcryptjs');
const pool = require('./db');

async function seed() {
  const client = await pool.connect();

  try {
    await client.query('BEGIN');

    const defaultPasswordHash = await bcrypt.hash('password123', 10);

    // 1. Seed Users (1 admin, 1 pembeli, 4 penjual)
    const usersData = [
      { name: 'Admin DesaKita', email: 'admin@desakita.id', role: 'admin' },
      { name: 'Budi Pembeli', email: 'pembeli@desakita.id', role: 'pembeli' },
      { name: 'Pak Hendra (Dua Putra)', email: 'penjual1@desakita.id', role: 'penjual' },
      { name: 'Bu Tia', email: 'penjual2@desakita.id', role: 'penjual' },
      { name: 'Pak Hatta', email: 'penjual3@desakita.id', role: 'penjual' },
      { name: 'Mas Raka (Karya Desa)', email: 'penjual4@desakita.id', role: 'penjual' },
    ];

    const userIds = {};
    for (const u of usersData) {
      const existing = await client.query(
        'SELECT id, password_hash FROM users WHERE lower(email) = lower($1)',
        [u.email]
      );

      if (existing.rows.length > 0) {
        userIds[u.email] = existing.rows[0].id;
        if (existing.rows[0].password_hash === 'seed_placeholder_hash') {
          await client.query(
            'UPDATE users SET password_hash = $1 WHERE id = $2',
            [defaultPasswordHash, existing.rows[0].id]
          );
        }
      } else {
        const inserted = await client.query(
          `INSERT INTO users (name, email, password_hash, role, is_active)
           VALUES ($1, $2, $3, $4, true)
           RETURNING id`,
          [u.name, u.email, defaultPasswordHash, u.role]
        );
        userIds[u.email] = inserted.rows[0].id;
      }
    }

    const adminId = userIds['admin@desakita.id'];

    // 2. Seed Categories (tidak menimpa kategori yang sudah ada)
    const categoriesData = [
      { name: 'Makanan Berat', slug: 'makanan-berat', description: 'Olahan makanan berat khas UMKM desa' },
      { name: 'Camilan Pedas', slug: 'camilan-pedas', description: 'Aneka camilan pedas dan renyah produksi desa' },
      { name: 'Pertanian', slug: 'pertanian', description: 'Hasil panen segar dan komoditas pertanian lokal' },
      { name: 'Peternakan', slug: 'peternakan', description: 'Produk peternakan dan olahan hasil ternak desa' },
      { name: 'Kerajinan', slug: 'kerajinan', description: 'Kerajinan tangan khas pengrajin lokal' },
      { name: 'Jasa', slug: 'jasa', description: 'Layanan jasa terpercaya dari warga desa' },
    ];

    const categoryIds = {};
    for (const c of categoriesData) {
      const existing = await client.query(
        'SELECT id FROM categories WHERE slug = $1',
        [c.slug]
      );

      if (existing.rows.length > 0) {
        categoryIds[c.slug] = existing.rows[0].id;
      } else {
        const inserted = await client.query(
          `INSERT INTO categories (name, slug, description)
           VALUES ($1, $2, $3)
           RETURNING id`,
          [c.name, c.slug, c.description]
        );
        categoryIds[c.slug] = inserted.rows[0].id;
      }
    }

    // 3. Seed UMKM (status = 'active') + Kontak WhatsApp utama
    const umkmData = [
      {
        ownerEmail: 'penjual1@desakita.id',
        name: 'Nasi Gurih Dua Putra',
        slug: 'nasi-gurih-dua-putra',
        description: 'Kedai nasi gurih dan masakan rumahan terenak se-Tulungagung.',
        address: 'Jl. Merdeka No. 12, RT 02/RW 01',
        village: 'Desa Sumbergempol',
        district: 'Tulungagung',
        phone: '081234567890',
        logo_path: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=600&q=80',
      },
      {
        ownerEmail: 'penjual2@desakita.id',
        name: 'Dapur Keripik Bu Tia',
        slug: 'dapur-keripik-bu-tia',
        description: 'Produsen keripik singkong dan aneka camilan pedas renyah tanpa pengawet.',
        address: 'Dusun Krajan No. 45',
        village: 'Desa Boyolangu',
        district: 'Tulungagung',
        phone: '088290172881',
        logo_path: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&w=600&q=80',
      },
      {
        ownerEmail: 'penjual3@desakita.id',
        name: 'Kebun Pasir Wangi Pak Hatta',
        slug: 'kebun-pasir-wangi',
        description: 'Hasil panen kopi robusta dan sayuran segar langsung dari dataran tinggi.',
        address: 'Jl. Perkebunan No. 8',
        village: 'Desa Sendang',
        district: 'Tulungagung',
        phone: '081234719930',
        logo_path: 'https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=600&q=80',
      },
      {
        ownerEmail: 'penjual4@desakita.id',
        name: 'Karya & Jasa Desa Mandiri',
        slug: 'karya-jasa-desa-mandiri',
        description: 'Menyediakan layanan jasa pertukangan, perawatan hewan, dan kerajinan warga.',
        address: 'Jl. Raya Desa No. 3',
        village: 'Desa Kedungwaru',
        district: 'Tulungagung',
        phone: '081209282890',
        logo_path: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&q=80',
      },
    ];

    const umkmIds = {};
    for (const u of umkmData) {
      const existing = await client.query(
        'SELECT id FROM umkm WHERE slug = $1',
        [u.slug]
      );

      let currentUmkmId;
      if (existing.rows.length > 0) {
        currentUmkmId = existing.rows[0].id;
      } else {
        const inserted = await client.query(
          `INSERT INTO umkm (
             user_id, name, slug, description, address, village, district,
             logo_path, status, verified_by, verified_at
           )
           VALUES ($1, $2, $3, $4, $5, $6, $7, $8, 'active', $9, NOW())
           RETURNING id`,
          [
            userIds[u.ownerEmail],
            u.name,
            u.slug,
            u.description,
            u.address,
            u.village,
            u.district,
            u.logo_path,
            adminId,
          ]
        );
        currentUmkmId = inserted.rows[0].id;
      }

      umkmIds[u.slug] = currentUmkmId;

      if (u.phone) {
        const existingContact = await client.query(
          "SELECT id FROM umkm_contacts WHERE umkm_id = $1 AND platform = 'whatsapp' AND is_primary = true",
          [currentUmkmId]
        );
        if (existingContact.rows.length === 0) {
          await client.query(
            `INSERT INTO umkm_contacts (
               umkm_id, platform, contact_value, is_primary, is_verified, verified_by, verified_at
             )
             VALUES ($1, 'whatsapp', $2, true, true, $3, NOW())`,
            [currentUmkmId, u.phone, adminId]
          );
        }
      }
    }

    // 4. Seed Products (moderation_status = 'approved') + Product Images
    const productsData = [
      {
        umkmSlug: 'nasi-gurih-dua-putra',
        categorySlug: 'makanan-berat',
        name: 'Nasi Gurih Dua Putra',
        slug: 'nasi-gurih-dua-putra',
        description: 'Nasi gurih hangat dengan lauk ayam suwir, telur balado, dan sambal khas.',
        price: 12500,
        unit: 'porsi',
        is_featured: true,
        image: 'https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?auto=format&fit=crop&w=500&q=80',
      },
      {
        umkmSlug: 'dapur-keripik-bu-tia',
        categorySlug: 'camilan-pedas',
        name: 'Keripik Singkong Bu Tia',
        slug: 'keripik-singkong-bu-tia',
        description: 'Keripik singkong tipis renyah dengan bumbu balado pedas manis.',
        price: 15000,
        unit: 'pcs',
        is_featured: true,
        image: 'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&w=500&q=80',
      },
      {
        umkmSlug: 'kebun-pasir-wangi',
        categorySlug: 'pertanian',
        name: 'Kopi Robusta Pasir Wangi (250 gr)',
        slug: 'kopi-robusta-pasir-wangi',
        description: 'Biji kopi robusta pilihan sangrai medium dengan aroma khas pegunungan.',
        price: 38000,
        unit: 'pack',
        is_featured: true,
        image: 'https://images.unsplash.com/photo-1559525839-b184a4d698c7?auto=format&fit=crop&w=500&q=80',
      },
      {
        umkmSlug: 'kebun-pasir-wangi',
        categorySlug: 'pertanian',
        name: 'Sayur Bit Merah Dataran Tinggi Pak Hatta (500 gr)',
        slug: 'sayur-bit-merah-pak-hatta',
        description: 'Bit merah segar dipetik langsung setiap pagi dari kebun organik desa.',
        price: 12500,
        unit: 'pack',
        is_featured: false,
        image: 'https://images.unsplash.com/photo-1593105544559-ecb03bf76f82?auto=format&fit=crop&w=500&q=80',
      },
      {
        umkmSlug: 'karya-jasa-desa-mandiri',
        categorySlug: 'jasa',
        name: 'Grooming Hewan Peliharaan',
        slug: 'grooming-hewan-peliharaan',
        description: 'Layanan mandi, potong kuku, dan perawatan bulu untuk kucing & anjing.',
        price: 50000,
        unit: 'ekor',
        is_featured: false,
        image: 'https://images.unsplash.com/photo-1516734212186-a967f81ad0d7?auto=format&fit=crop&w=500&q=80',
      },
      {
        umkmSlug: 'karya-jasa-desa-mandiri',
        categorySlug: 'jasa',
        name: 'Jasa Pertukangan & Renovasi (Borongan)',
        slug: 'jasa-pertukangan-borongan',
        description: 'Tim tukang berpengalaman untuk renovasi rumah dan bangunan desa.',
        price: 1500000,
        unit: 'minggu',
        is_featured: false,
        image: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=500&q=80',
      },
    ];

    for (const p of productsData) {
      const umkmId = umkmIds[p.umkmSlug];
      const categoryId = categoryIds[p.categorySlug];

      const existing = await client.query(
        'SELECT id FROM products WHERE umkm_id = $1 AND slug = $2',
        [umkmId, p.slug]
      );

      let productId;
      if (existing.rows.length > 0) {
        productId = existing.rows[0].id;
      } else {
        const inserted = await client.query(
          `INSERT INTO products (
             umkm_id, category_id, name, slug, description, price, unit,
             availability, moderation_status, moderated_by, moderated_at, is_featured
           )
           VALUES ($1, $2, $3, $4, $5, $6, $7, 'available', 'approved', $8, NOW(), $9)
           RETURNING id`,
          [
            umkmId,
            categoryId,
            p.name,
            p.slug,
            p.description,
            p.price,
            p.unit,
            adminId,
            p.is_featured,
          ]
        );
        productId = inserted.rows[0].id;
      }

      const existingImg = await client.query(
        'SELECT id FROM product_images WHERE product_id = $1 AND is_primary = true',
        [productId]
      );

      if (existingImg.rows.length === 0) {
        await client.query(
          `INSERT INTO product_images (product_id, image_path, is_primary)
           VALUES ($1, $2, true)`,
          [productId, p.image]
        );
      }
    }

    await client.query('COMMIT');
    console.log('Seed data berhasil dimasukkan ke database PostgreSQL!');
  } catch (err) {
    await client.query('ROLLBACK');
    console.error('Gagal melakukan seed:', err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

seed();
