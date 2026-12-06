require('dotenv').config();
const pool = require('./db');

async function initPaymentTables() {
  const client = await pool.connect();
  try {
    await client.query(`
      CREATE TABLE IF NOT EXISTS public.orders (
        id BIGSERIAL PRIMARY KEY,
        order_code VARCHAR(60) UNIQUE NOT NULL,
        user_id BIGINT REFERENCES public.users(id) ON DELETE SET NULL,
        recipient_name VARCHAR(160) NOT NULL,
        recipient_phone VARCHAR(40) NOT NULL,
        shipping_address TEXT NOT NULL,
        shipping_method VARCHAR(40) NOT NULL,
        shipping_cost NUMERIC(14,2) NOT NULL DEFAULT 0,
        voucher_code VARCHAR(40),
        discount_amount NUMERIC(14,2) NOT NULL DEFAULT 0,
        total_amount NUMERIC(14,2) NOT NULL,
        payment_method VARCHAR(60),
        payment_status VARCHAR(30) NOT NULL DEFAULT 'pending',
        snap_token TEXT,
        snap_redirect_url TEXT,
        created_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMPTZ NOT NULL DEFAULT CURRENT_TIMESTAMP
      );
    `);

    await client.query(`
      CREATE TABLE IF NOT EXISTS public.order_items (
        id BIGSERIAL PRIMARY KEY,
        order_id BIGINT NOT NULL REFERENCES public.orders(id) ON DELETE CASCADE,
        product_id BIGINT REFERENCES public.products(id) ON DELETE SET NULL,
        product_name VARCHAR(180) NOT NULL,
        umkm_name VARCHAR(180),
        price NUMERIC(14,2) NOT NULL,
        quantity INTEGER NOT NULL CHECK (quantity > 0),
        subtotal NUMERIC(14,2) NOT NULL
      );
    `);

    console.log('Tabel orders dan order_items siap digunakan!');
  } catch (err) {
    console.error('Gagal membuat tabel orders:', err.message);
    process.exitCode = 1;
  } finally {
    client.release();
    await pool.end();
  }
}

initPaymentTables();
