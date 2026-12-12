const pool = require('../config/db');

function resolveDateRange(query = {}) {
  const { period = '30d', startDate, endDate } = query;
  const now = new Date();
  let start;
  let end;
  let resolvedPeriod = period;

  if (startDate && endDate) {
    const parsedStart = new Date(`${startDate}T00:00:00+07:00`);
    const parsedEnd = new Date(`${endDate}T23:59:59.999+07:00`);
    if (
      !Number.isNaN(parsedStart.getTime()) &&
      !Number.isNaN(parsedEnd.getTime()) &&
      parsedStart <= parsedEnd
    ) {
      start = parsedStart;
      end = parsedEnd;
      resolvedPeriod = 'custom';
    }
  }

  if (!start || !end) {
    end = new Date(now);
    const daysMap = { '7d': 7, '30d': 30, '1y': 365 };
    const days = daysMap[period] || 30;
    resolvedPeriod = daysMap[period] ? period : '30d';
    // Align start to start-of-day WIB (+07:00)
    const wibOffsetMs = 7 * 60 * 60 * 1000;
    const endWib = new Date(end.getTime() + wibOffsetMs);
    endWib.setUTCHours(0, 0, 0, 0);
    const startWib = new Date(endWib.getTime() - (days - 1) * 24 * 60 * 60 * 1000);
    start = new Date(startWib.getTime() - wibOffsetMs);
  }

  const durationMs = Math.max(24 * 60 * 60 * 1000, end.getTime() - start.getTime() + 1);
  const prevEnd = new Date(start.getTime() - 1);
  const prevStart = new Date(prevEnd.getTime() - durationMs + 1);
  const durationDays = Math.ceil(durationMs / (24 * 60 * 60 * 1000));
  const granularity = durationDays > 60 ? 'month' : 'day';

  return {
    period: resolvedPeriod,
    start,
    end,
    prevStart,
    prevEnd,
    granularity,
    durationDays,
  };
}

function calcGrowthPct(current, previous) {
  const curr = Number(current || 0);
  const prev = Number(previous || 0);
  if (prev === 0) {
    return curr === 0 ? 0 : null;
  }
  return Number((((curr - prev) / prev) * 100).toFixed(1));
}

function computeGini(values) {
  const arr = values.map((v) => Math.max(0, Number(v || 0))).sort((a, b) => a - b);
  const n = arr.length;
  const total = arr.reduce((s, v) => s + v, 0);
  if (n === 0 || total === 0) return null;
  let weightedSum = 0;
  for (let i = 0; i < n; i += 1) {
    weightedSum += (2 * (i + 1) - n - 1) * arr[i];
  }
  return Number((weightedSum / (n * total)).toFixed(3));
}

function buildExecutiveInsights({
  overview,
  categoryPerformance,
  umkmIntelligence,
  financialIntelligence,
  operationalIntelligence,
}) {
  const insights = [];

  // 1. GMV & Growth (only cite growth % when previous period > 0)
  if (overview.paidOrdersCount === 0) {
    insights.push({
      id: 'gmv-zero',
      severity: 'warning',
      category: 'Pendapatan',
      title: 'Belum ada transaksi lunas pada periode terpilih',
      detail: 'Belum terdapat pembayaran selesai (lunas) yang tercatat pada periode ini.',
      recommendation:
        'Dorong transaksi menggunakan kampanye voucher aktif dan evaluasi visibilitas produk unggulan.',
      drilldown: { type: 'orders', status: 'paid', title: 'Transaksi Lunas Periode Ini' },
    });
  } else if (overview.prevTotalGmv > 0 && overview.gmvGrowthPct !== null && overview.gmvGrowthPct < -5) {
    insights.push({
      id: 'gmv-drop',
      severity: 'critical',
      category: 'Pendapatan',
      title: `GMV turun ${Math.abs(overview.gmvGrowthPct)}% dibanding periode sebelumnya`,
      detail: `GMV periode ini Rp ${overview.totalGmv.toLocaleString('id-ID')} (${overview.paidOrdersCount} transaksi) vs Rp ${overview.prevTotalGmv.toLocaleString('id-ID')} sebelumnya.`,
      recommendation:
        'Audit kategori dengan penurunan terbesar dan evaluasi ketersediaan produk unggulan.',
      drilldown: { type: 'orders', status: 'paid', title: 'Transaksi Lunas Periode Ini' },
    });
  } else if (overview.prevTotalGmv > 0 && overview.gmvGrowthPct !== null && overview.gmvGrowthPct >= 10) {
    insights.push({
      id: 'gmv-up',
      severity: 'positive',
      category: 'Pendapatan',
      title: `GMV tumbuh +${overview.gmvGrowthPct}% dibanding periode sebelumnya`,
      detail: `Mencapai Rp ${overview.totalGmv.toLocaleString('id-ID')} dari ${overview.paidOrdersCount} transaksi lunas (AOV Rp ${overview.aov.toLocaleString('id-ID')}).`,
      recommendation:
        'Pertahankan ketersediaan produk terlaris dan jaga SLA verifikasi pembayaran.',
      drilldown: { type: 'orders', status: 'paid', title: 'Transaksi Lunas Periode Ini' },
    });
  }

  // 2. Category Contribution (computed against totalItemGmv so share sums to 100%)
  const totalItemGmv = categoryPerformance.reduce((sum, c) => sum + c.gmv, 0);
  const topCat = categoryPerformance.find((c) => c.gmv > 0);
  if (topCat && totalItemGmv > 0) {
    const share = Number(((topCat.gmv / totalItemGmv) * 100).toFixed(1));
    insights.push({
      id: 'cat-leader',
      severity: share >= 65 ? 'warning' : 'info',
      category: 'Kategori',
      title: `Kategori "${topCat.name}" menyumbang ${share}% GMV produk`,
      detail: `Omzet produk Rp ${topCat.gmv.toLocaleString('id-ID')} dari ${topCat.unitsSold} unit terjual (${topCat.paidOrders} pesanan).`,
      recommendation:
        share >= 65
          ? 'Ketergantungan kategori tinggi. Tingkatkan kurasi dan promosi untuk kategori lain agar penjualan lebih terdiversifikasi.'
          : 'Pertahankan performa kategori utama sembari mendorong kategori menengah.',
      drilldown: { type: 'category', categoryId: topCat.id, title: `Transaksi Kategori ${topCat.name}` },
    });
  }

  // 3. UMKM Equity & Zero-Transaction UMKM
  const { equityAnalysis, statusCounts } = umkmIntelligence;
  if (statusCounts.active > 0 && statusCounts.withoutTransactions > 0) {
    const idlePct = Number(
      ((statusCounts.withoutTransactions / statusCounts.active) * 100).toFixed(1)
    );
    insights.push({
      id: 'umkm-idle',
      severity: idlePct >= 50 ? 'warning' : 'info',
      category: 'Pemerataan UMKM',
      title: `${statusCounts.withoutTransactions} dari ${statusCounts.active} UMKM aktif (${idlePct}%) belum bertransaksi`,
      detail: `Partisipasi transaksi UMKM aktif sebesar ${equityAnalysis.participationRatePct}% pada periode ini.`,
      recommendation:
        'Berikan pendampingan foto produk, review harga, dan rotasi eksposur di halaman Beranda.',
      drilldown: { type: 'umkm', status: 'idle', title: 'UMKM Aktif Tanpa Transaksi' },
    });
  }

  if (
    equityAnalysis.top1SharePct !== null &&
    equityAnalysis.top1SharePct >= 50 &&
    equityAnalysis.transactingUmkmCount >= 2
  ) {
    insights.push({
      id: 'umkm-concentration',
      severity: 'warning',
      category: 'Pemerataan UMKM',
      title: `Konsentrasi tinggi: 1 UMKM menguasai ${equityAnalysis.top1SharePct}% GMV`,
      detail: `Indeks Gini tercatat ${equityAnalysis.giniIndex} (${equityAnalysis.equityStatus}) dari ${equityAnalysis.activeUmkmCount} UMKM aktif.`,
      recommendation:
        'Distribusikan promo dan slot rekomendasi ke UMKM lain agar pemerataan ekonomi desa meningkat.',
      drilldown: { type: 'umkm', status: 'active', title: 'Semua UMKM Aktif' },
    });
  }

  // 4. Operational Queue & Cancellation Insights
  if (operationalIntelligence.pendingUmkm.count > 0) {
    insights.push({
      id: 'umkm-pending',
      severity: 'warning',
      category: 'Operasional',
      title: `${operationalIntelligence.pendingUmkm.count} mitra UMKM menunggu persetujuan`,
      detail: 'Calon mitra berstatus pending belum dapat tampil di katalog publik.',
      recommendation: 'Tinjau kelengkapan data desa dan kontak mitra untuk percepatan aktivasi.',
      drilldown: { type: 'umkm', status: 'pending', title: 'UMKM Menunggu Verifikasi' },
    });
  }

  const topCancel = operationalIntelligence.cancellationReasons?.find((r) => r.count > 0);
  if (topCancel) {
    insights.push({
      id: 'cancel-reason-top',
      severity: 'warning',
      category: 'Pembatalan',
      title: `Alasan pembatalan terbanyak: "${topCancel.reason}" (${topCancel.count} pesanan)`,
      detail: `Total nilai potensi transaksi yang batal untuk alasan ini sebesar Rp ${topCancel.amount.toLocaleString('id-ID')}.`,
      recommendation:
        'Evaluasi faktor penyebab utama pembatalan (ongkir, kejelasan produk, atau alur checkout) untuk menekan tingkat pembatalan.',
      drilldown: { type: 'orders', status: 'problematic', title: 'Transaksi Dibatalkan / Bermasalah' },
    });
  }

  // 5. Financial / Escrow transparency (real escrow_payouts)
  const escrowHeldAmt = Number(financialIntelligence.escrow?.held?.amount || 0);
  const escrowDisbursedAmt = Number(financialIntelligence.escrow?.disbursed?.amount || 0);
  if (escrowHeldAmt > 0 || escrowDisbursedAmt > 0) {
    insights.push({
      id: 'escrow-held',
      severity: escrowHeldAmt > escrowDisbursedAmt ? 'warning' : 'info',
      category: 'Keuangan & Escrow',
      title: `Escrow ditahan Rp ${Math.round(escrowHeldAmt).toLocaleString('id-ID')} • Tersalurkan Rp ${Math.round(escrowDisbursedAmt).toLocaleString('id-ID')}`,
      detail: `Dari ${financialIntelligence.breakdown.paid.count} pesanan lunas, sebesar Rp ${Math.round(escrowDisbursedAmt).toLocaleString('id-ID')} telah dicairkan ke UMKM dan Rp ${Math.round(escrowHeldAmt).toLocaleString('id-ID')} masih tersimpan di escrow.`,
      recommendation:
        escrowHeldAmt > 0
          ? 'Pantau penyelesaian pengiriman pesanan agar dana escrow dapat segera dicairkan ke rekening UMKM.'
          : 'Seluruh dana escrow pada periode ini telah tersalurkan dengan baik ke mitra UMKM.',
      drilldown: { type: 'orders', status: 'paid', title: 'Transaksi Lunas (Escrow)' },
    });
  }

  return insights;
}

async function getExecutiveDashboard(req, res) {
  try {
    const range = resolveDateRange(req.query);
    const { start, end, prevStart, prevEnd, granularity } = range;
    const stepInterval = granularity === 'month' ? '1 month' : '1 day';
    const labelFormat = granularity === 'month' ? 'Mon YYYY' : 'DD Mon';
    const keyFormat = granularity === 'month' ? 'YYYY-MM' : 'YYYY-MM-DD';

    const [
      orderMetricsRes,
      umkmCountsRes,
      interactionsRes,
      gmvTrendRes,
      umkmTrendRes,
      categoryPerfRes,
      umkmRankingRes,
      umkmByVillageRes,
      umkmByCategoryRes,
      topProductsSellingRes,
      topProductsGmvRes,
      productsWithoutTxRes,
      productStatusRes,
      financialRes,
      pendingUmkmRes,
      unprocessedOrdersRes,
      problematicOrdersRes,
      cancellationReasonsRes,
      timingRes,
      escrowPayoutsRes,
    ] = await Promise.all([
      // 1. Current & Previous period order KPIs (exclude unpaid pending/verifying from admin records)
      pool.query(
        `
        SELECT
          COALESCE(SUM(CASE WHEN created_at BETWEEN $1 AND $2 AND payment_status = 'paid' THEN total_amount ELSE 0 END), 0)::float AS curr_gmv,
          COALESCE(SUM(CASE WHEN created_at BETWEEN $3 AND $4 AND payment_status = 'paid' THEN total_amount ELSE 0 END), 0)::float AS prev_gmv,
          COUNT(*) FILTER (WHERE created_at BETWEEN $1 AND $2 AND payment_status = 'paid')::int AS curr_paid_orders,
          COUNT(*) FILTER (WHERE created_at BETWEEN $3 AND $4 AND payment_status = 'paid')::int AS prev_paid_orders,
          COUNT(*) FILTER (WHERE created_at BETWEEN $1 AND $2 AND payment_status IN ('paid', 'failed', 'expired'))::int AS curr_all_orders,
          COUNT(*) FILTER (WHERE created_at BETWEEN $3 AND $4 AND payment_status IN ('paid', 'failed', 'expired'))::int AS prev_all_orders
        FROM orders
        WHERE created_at BETWEEN $3 AND $2
          AND payment_status IN ('paid', 'failed', 'expired')
        `,
        [start, end, prevStart, prevEnd]
      ),

      // 2. UMKM counts & period growth
      pool.query(
        `
        SELECT
          COUNT(*)::int AS total_umkm,
          COUNT(*) FILTER (WHERE status = 'active')::int AS active_umkm,
          COUNT(*) FILTER (WHERE status = 'pending')::int AS pending_umkm,
          COUNT(*) FILTER (WHERE status = 'rejected')::int AS rejected_umkm,
          COUNT(*) FILTER (WHERE created_at BETWEEN $1 AND $2)::int AS curr_new_umkm,
          COUNT(*) FILTER (WHERE created_at BETWEEN $3 AND $4)::int AS prev_new_umkm
        FROM umkm
        `,
        [start, end, prevStart, prevEnd]
      ),

      // 3. Interactions for conversion rate (only compare orders after tracking started)
      pool.query(
        `
        WITH views AS (
          SELECT
            COUNT(*) FILTER (WHERE interaction_type IN ('view_profile', 'view_product'))::int AS total_views,
            COUNT(*)::int AS total_interactions,
            MIN(created_at) FILTER (WHERE interaction_type IN ('view_profile', 'view_product')) AS first_view_at
          FROM umkm_interactions
          WHERE created_at BETWEEN $1 AND $2
        )
        SELECT
          v.total_views,
          v.total_interactions,
          v.first_view_at,
          (
            SELECT COUNT(*)::int
            FROM orders o
            WHERE o.payment_status = 'paid'
              AND v.first_view_at IS NOT NULL
              AND o.created_at BETWEEN v.first_view_at AND $2
          ) AS tracked_paid_orders
        FROM views v
        `,
        [start, end]
      ),

      // 4. GMV & Transaction Trend — WIB-aligned date_trunc + bucket_key for drilldown
      pool.query(
        `
        WITH buckets AS (
          SELECT generate_series(
            date_trunc($3, $1::timestamptz AT TIME ZONE 'Asia/Jakarta'),
            date_trunc($3, $2::timestamptz AT TIME ZONE 'Asia/Jakarta'),
            $4::interval
          ) AS bucket_wib
        )
        SELECT
          to_char(b.bucket_wib, $5) AS label,
          to_char(b.bucket_wib, $6) AS bucket_key,
          COALESCE(SUM(CASE WHEN o.payment_status = 'paid' THEN o.total_amount ELSE 0 END), 0)::float AS gmv,
          COUNT(o.id) FILTER (WHERE o.payment_status = 'paid')::int AS paid_orders,
          COUNT(o.id)::int AS total_orders
        FROM buckets b
        LEFT JOIN orders o
          ON date_trunc($3, o.created_at AT TIME ZONE 'Asia/Jakarta') = b.bucket_wib
          AND o.created_at BETWEEN $1 AND $2
          AND o.payment_status IN ('paid', 'failed', 'expired')
        GROUP BY b.bucket_wib
        ORDER BY b.bucket_wib ASC
        `,
        [start, end, granularity, stepInterval, labelFormat, keyFormat]
      ),

      // 5. UMKM Growth Trend — WIB-aligned
      pool.query(
        `
        WITH buckets AS (
          SELECT generate_series(
            date_trunc($3, $1::timestamptz AT TIME ZONE 'Asia/Jakarta'),
            date_trunc($3, $2::timestamptz AT TIME ZONE 'Asia/Jakarta'),
            $4::interval
          ) AS bucket_wib
        ),
        base_count AS (
          SELECT COUNT(*)::int AS cnt
          FROM umkm
          WHERE (created_at AT TIME ZONE 'Asia/Jakarta') < date_trunc($3, $1::timestamptz AT TIME ZONE 'Asia/Jakarta')
        )
        SELECT
          to_char(b.bucket_wib, $5) AS label,
          to_char(b.bucket_wib, $6) AS bucket_key,
          COUNT(u.id)::int AS new_umkm,
          (SELECT cnt FROM base_count) + SUM(COUNT(u.id)) OVER (ORDER BY b.bucket_wib ASC)::int AS cumulative_umkm
        FROM buckets b
        LEFT JOIN umkm u
          ON date_trunc($3, u.created_at AT TIME ZONE 'Asia/Jakarta') = b.bucket_wib
          AND u.created_at BETWEEN $1 AND $2
        GROUP BY b.bucket_wib
        ORDER BY b.bucket_wib ASC
        `,
        [start, end, granularity, stepInterval, labelFormat, keyFormat]
      ),

      // 6. Category Performance (pure item GMV from paid orders in period)
      pool.query(
        `
        SELECT
          c.id,
          c.name,
          c.slug,
          COUNT(DISTINCT p.id)::int AS product_count,
          COALESCE(SUM(CASE WHEN o.id IS NOT NULL THEN oi.subtotal ELSE 0 END), 0)::float AS gmv,
          COALESCE(SUM(CASE WHEN o.id IS NOT NULL THEN oi.quantity ELSE 0 END), 0)::int AS units_sold,
          COUNT(DISTINCT o.id)::int AS paid_orders
        FROM categories c
        LEFT JOIN products p ON p.category_id = c.id
        LEFT JOIN order_items oi ON oi.product_id = p.id
        LEFT JOIN orders o
          ON o.id = oi.order_id
          AND o.payment_status = 'paid'
          AND o.created_at BETWEEN $1 AND $2
        GROUP BY c.id
        ORDER BY gmv DESC, units_sold DESC, product_count DESC
        `,
        [start, end]
      ),

      // 7. UMKM Ranking & Equity Dataset
      pool.query(
        `
        SELECT
          u.id,
          u.name,
          u.slug,
          u.village,
          u.district,
          u.status,
          COUNT(DISTINCT p.id)::int AS product_count,
          COALESCE(SUM(CASE WHEN o.id IS NOT NULL THEN oi.subtotal ELSE 0 END), 0)::float AS gmv,
          COUNT(DISTINCT o.id)::int AS paid_orders,
          COALESCE(SUM(CASE WHEN o.id IS NOT NULL THEN oi.quantity ELSE 0 END), 0)::int AS units_sold
        FROM umkm u
        LEFT JOIN products p ON p.umkm_id = u.id
        LEFT JOIN order_items oi ON oi.product_id = p.id
        LEFT JOIN orders o
          ON o.id = oi.order_id
          AND o.payment_status = 'paid'
          AND o.created_at BETWEEN $1 AND $2
        GROUP BY u.id
        ORDER BY gmv DESC, paid_orders DESC, u.name ASC
        `,
        [start, end]
      ),

      // 8. UMKM Distribution by Village
      pool.query(
        `
        SELECT
          COALESCE(NULLIF(TRIM(village), ''), 'Belum Diisi') AS village,
          COUNT(*)::int AS total_umkm,
          COUNT(*) FILTER (WHERE status = 'active')::int AS active_umkm
        FROM umkm
        GROUP BY 1
        ORDER BY total_umkm DESC, village ASC
        LIMIT 12
        `
      ),

      // 9. UMKM Distribution by Category
      pool.query(
        `
        SELECT
          c.name AS category,
          COUNT(DISTINCT p.umkm_id)::int AS umkm_count
        FROM categories c
        LEFT JOIN products p ON p.category_id = c.id
        GROUP BY c.id
        ORDER BY umkm_count DESC, c.name ASC
        `
      ),

      // 10. Top 10 Best-Selling Products
      pool.query(
        `
        SELECT
          p.id,
          p.name,
          p.slug,
          p.price::float AS price,
          p.availability,
          u.name AS umkm_name,
          c.name AS category_name,
          COALESCE(SUM(oi.quantity), 0)::int AS units_sold,
          COALESCE(SUM(oi.subtotal), 0)::float AS gmv,
          COUNT(DISTINCT o.id)::int AS paid_orders
        FROM products p
        JOIN umkm u ON u.id = p.umkm_id
        JOIN categories c ON c.id = p.category_id
        JOIN order_items oi ON oi.product_id = p.id
        JOIN orders o
          ON o.id = oi.order_id
          AND o.payment_status = 'paid'
          AND o.created_at BETWEEN $1 AND $2
        GROUP BY p.id, u.name, c.name
        ORDER BY units_sold DESC, gmv DESC
        LIMIT 10
        `,
        [start, end]
      ),

      // 11. Top 10 Products by GMV
      pool.query(
        `
        SELECT
          p.id,
          p.name,
          p.slug,
          p.price::float AS price,
          p.availability,
          u.name AS umkm_name,
          c.name AS category_name,
          COALESCE(SUM(oi.quantity), 0)::int AS units_sold,
          COALESCE(SUM(oi.subtotal), 0)::float AS gmv,
          COUNT(DISTINCT o.id)::int AS paid_orders
        FROM products p
        JOIN umkm u ON u.id = p.umkm_id
        JOIN categories c ON c.id = p.category_id
        JOIN order_items oi ON oi.product_id = p.id
        JOIN orders o
          ON o.id = oi.order_id
          AND o.payment_status = 'paid'
          AND o.created_at BETWEEN $1 AND $2
        GROUP BY p.id, u.name, c.name
        ORDER BY gmv DESC, units_sold DESC
        LIMIT 10
        `,
        [start, end]
      ),

      // 12. Products without transactions in period (with exact total_count via window fn!)
      pool.query(
        `
        SELECT
          p.id,
          p.name,
          p.slug,
          p.price::float AS price,
          p.availability,
          u.name AS umkm_name,
          c.name AS category_name,
          COUNT(*) OVER()::int AS total_count
        FROM products p
        JOIN umkm u ON u.id = p.umkm_id
        JOIN categories c ON c.id = p.category_id
        WHERE NOT EXISTS (
          SELECT 1
          FROM order_items oi
          JOIN orders o ON o.id = oi.order_id
          WHERE oi.product_id = p.id
            AND o.payment_status = 'paid'
            AND o.created_at BETWEEN $1 AND $2
        )
        ORDER BY p.created_at DESC
        LIMIT 20
        `,
        [start, end]
      ),

      // 13. Product Catalog Summary
      pool.query(
        `
        SELECT
          COUNT(*)::int AS total_products,
          COUNT(*) FILTER (WHERE availability = 'available')::int AS available_products,
          COUNT(*) FILTER (WHERE availability = 'unavailable')::int AS unavailable_products,
          COUNT(*) FILTER (WHERE moderation_status = 'pending')::int AS pending_moderation
        FROM products
        `
      ),

      // 14. Financial Status Breakdown (exclude unpaid pending/verifying — only finalized transactions recorded)
      pool.query(
        `
        SELECT
          payment_status,
          COUNT(*)::int AS order_count,
          COALESCE(SUM(total_amount), 0)::float AS total_amount
        FROM orders
        WHERE created_at BETWEEN $1 AND $2
          AND payment_status IN ('paid', 'failed', 'expired')
        GROUP BY payment_status
        `,
        [start, end]
      ),

      // 15. Pending UMKM awaiting verification
      pool.query(
        `
        SELECT id, name, slug, village, district, created_at
        FROM umkm
        WHERE status = 'pending'
        ORDER BY created_at ASC
        LIMIT 20
        `
      ),

      // 16. Unprocessed orders queue (pembayaran belum selesai tidak dicatat di admin)
      Promise.resolve({ rows: [] }),

      // 17. Problematic orders (failed / expired in period)
      pool.query(
        `
        SELECT
          order_code,
          recipient_name,
          total_amount::float AS total_amount,
          payment_status,
          cancel_reason,
          created_at,
          updated_at
        FROM orders
        WHERE payment_status IN ('failed', 'expired')
          AND created_at BETWEEN $1 AND $2
        ORDER BY created_at DESC
        LIMIT 20
        `,
        [start, end]
      ),

      // 17b. Cancellation reasons breakdown (in period)
      pool.query(
        `
        SELECT
          COALESCE(NULLIF(TRIM(cancel_reason), ''), 'Tidak mencantumkan alasan') AS reason,
          COUNT(*)::int AS count,
          COALESCE(SUM(total_amount), 0)::float AS amount
        FROM orders
        WHERE payment_status = 'failed'
          AND created_at BETWEEN $1 AND $2
        GROUP BY 1
        ORDER BY count DESC, amount DESC
        LIMIT 10
        `,
        [start, end]
      ),

      // 18. Verification & settlement timing metrics
      pool.query(
        `
        SELECT
          (
            SELECT ROUND(AVG(EXTRACT(EPOCH FROM (updated_at - created_at)) / 60.0)::numeric, 1)::float
            FROM orders
            WHERE payment_status = 'paid'
              AND updated_at > created_at
              AND created_at BETWEEN $1 AND $2
          ) AS avg_order_settlement_minutes,
          (
            SELECT COUNT(*)::int
            FROM orders
            WHERE payment_status = 'paid'
              AND updated_at > created_at
              AND created_at BETWEEN $1 AND $2
          ) AS settled_sample_count,
          (
            SELECT ROUND(AVG(EXTRACT(EPOCH FROM (verified_at - created_at)) / 3600.0)::numeric, 1)::float
            FROM umkm
            WHERE verified_at IS NOT NULL
              AND verified_at >= created_at
          ) AS avg_umkm_verification_hours,
          (
            SELECT COUNT(*)::int
            FROM umkm
            WHERE verified_at IS NOT NULL
              AND verified_at >= created_at
          ) AS verified_umkm_sample_count
        `,
        [start, end]
      ),

      // 19. Escrow payouts (disbursed to UMKM) in period
      pool.query(
        `
        SELECT
          COUNT(*) FILTER (WHERE status = 'completed' AND created_at BETWEEN $1 AND $2)::int AS period_count,
          COALESCE(SUM(amount) FILTER (WHERE status = 'completed' AND created_at BETWEEN $1 AND $2), 0)::float AS period_amount,
          COUNT(*) FILTER (WHERE status = 'pending')::int AS pending_count,
          COALESCE(SUM(amount) FILTER (WHERE status = 'pending'), 0)::float AS pending_amount
        FROM escrow_payouts
        `,
        [start, end]
      ),
    ]);

    const om = orderMetricsRes.rows[0];
    const uc = umkmCountsRes.rows[0];
    const inter = interactionsRes.rows[0];
    const aov = om.curr_paid_orders > 0 ? Number((om.curr_gmv / om.curr_paid_orders).toFixed(0)) : 0;
    const prevAov = om.prev_paid_orders > 0 ? Number((om.prev_gmv / om.prev_paid_orders).toFixed(0)) : 0;
    const trackedOrders = inter.tracked_paid_orders ?? 0;
    const conversionRate =
      inter.total_views > 0
        ? {
            available: true,
            value: Number(Math.min(100, (trackedOrders / inter.total_views) * 100).toFixed(1)),
            views: inter.total_views,
            trackedOrders,
          }
        : {
            available: false,
            value: null,
            views: 0,
            reason: 'Belum ada data kunjungan di tabel umkm_interactions pada periode ini.',
          };

    const executiveOverview = {
      totalGmv: om.curr_gmv,
      prevTotalGmv: om.prev_gmv,
      gmvGrowthPct: calcGrowthPct(om.curr_gmv, om.prev_gmv),
      paidOrdersCount: om.curr_paid_orders,
      prevPaidOrdersCount: om.prev_paid_orders,
      ordersGrowthPct: calcGrowthPct(om.curr_paid_orders, om.prev_paid_orders),
      allOrdersCount: om.curr_all_orders,
      activeUmkmCount: uc.active_umkm,
      newUmkmCount: uc.curr_new_umkm,
      prevNewUmkmCount: uc.prev_new_umkm,
      umkmGrowthPct: calcGrowthPct(uc.curr_new_umkm, uc.prev_new_umkm),
      aov,
      prevAov,
      aovGrowthPct: calcGrowthPct(aov, prevAov),
      conversionRate,
      escrowDisbursed: {
        available: true,
        count: escrowPayoutsRes.rows[0]?.period_count || 0,
        amount: escrowPayoutsRes.rows[0]?.period_amount || 0,
      },
    };

    const umkmRanking = umkmRankingRes.rows.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      village: r.village,
      district: r.district,
      status: r.status,
      productCount: r.product_count,
      gmv: r.gmv,
      paidOrders: r.paid_orders,
      unitsSold: r.units_sold,
    }));

    const activeUmkmList = umkmRanking.filter((u) => u.status === 'active');
    const transactingActiveUmkm = activeUmkmList.filter((u) => u.paidOrders > 0);
    const umkmWithoutTransactions = activeUmkmList.filter((u) => u.paidOrders === 0);
    const totalUmkmGmv = activeUmkmList.reduce((sum, u) => sum + u.gmv, 0);
    const top1SharePct =
      totalUmkmGmv > 0 && activeUmkmList.length > 0
        ? Number(((activeUmkmList[0].gmv / totalUmkmGmv) * 100).toFixed(1))
        : null;
    const top3Gmv = activeUmkmList.slice(0, 3).reduce((s, u) => s + u.gmv, 0);
    const top3SharePct =
      totalUmkmGmv > 0 ? Number(((top3Gmv / totalUmkmGmv) * 100).toFixed(1)) : null;
    const giniIndex = computeGini(activeUmkmList.map((u) => u.gmv));
    const participationRatePct =
      activeUmkmList.length > 0
        ? Number(((transactingActiveUmkm.length / activeUmkmList.length) * 100).toFixed(1))
        : 0;

    let equityStatus = 'Belum Ada Transaksi';
    if (giniIndex !== null) {
      if (giniIndex <= 0.35) equityStatus = 'Merata';
      else if (giniIndex <= 0.55) equityStatus = 'Cukup Merata';
      else equityStatus = 'Terkonsentrasi';
    }

    const umkmIntelligence = {
      statusCounts: {
        total: uc.total_umkm,
        active: uc.active_umkm,
        pending: uc.pending_umkm,
        inactive: uc.rejected_umkm,
        withoutTransactions: umkmWithoutTransactions.length,
      },
      ranking: umkmRanking.slice(0, 15),
      umkmWithoutTransactions: umkmWithoutTransactions.slice(0, 15),
      byVillage: umkmByVillageRes.rows.map((r) => ({
        village: r.village,
        totalUmkm: r.total_umkm,
        activeUmkm: r.active_umkm,
      })),
      byCategory: umkmByCategoryRes.rows.map((r) => ({
        category: r.category,
        umkmCount: r.umkm_count,
      })),
      equityAnalysis: {
        activeUmkmCount: activeUmkmList.length,
        transactingUmkmCount: transactingActiveUmkm.length,
        participationRatePct,
        top1SharePct,
        top3SharePct,
        giniIndex,
        equityStatus,
      },
    };

    const categoryPerformance = categoryPerfRes.rows.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      productCount: r.product_count,
      gmv: r.gmv,
      unitsSold: r.units_sold,
      paidOrders: r.paid_orders,
    }));

    const ps = productStatusRes.rows[0];
    const exactWithoutTxCount =
      productsWithoutTxRes.rows.length > 0
        ? productsWithoutTxRes.rows[0].total_count
        : 0;

    const productIntelligence = {
      summary: {
        totalProducts: ps.total_products,
        availableProducts: ps.available_products,
        unavailableProducts: ps.unavailable_products,
        pendingModeration: ps.pending_moderation,
        withoutTransactionsCount: exactWithoutTxCount,
      },
      topSelling: topProductsSellingRes.rows.map((r) => ({
        id: r.id,
        name: r.name,
        slug: r.slug,
        price: r.price,
        availability: r.availability,
        umkmName: r.umkm_name,
        categoryName: r.category_name,
        unitsSold: r.units_sold,
        gmv: r.gmv,
        paidOrders: r.paid_orders,
      })),
      topGmv: topProductsGmvRes.rows.map((r) => ({
        id: r.id,
        name: r.name,
        slug: r.slug,
        price: r.price,
        availability: r.availability,
        umkmName: r.umkm_name,
        categoryName: r.category_name,
        unitsSold: r.units_sold,
        gmv: r.gmv,
        paidOrders: r.paid_orders,
      })),
      topCategories: categoryPerformance.slice(0, 6),
      withoutTransactions: productsWithoutTxRes.rows.map((r) => ({
        id: r.id,
        name: r.name,
        slug: r.slug,
        price: r.price,
        availability: r.availability,
        umkmName: r.umkm_name,
        categoryName: r.category_name,
      })),
      stockTracking: {
        available: false,
        reason:
          'Skema tabel products menggunakan status ketersediaan (available/unavailable) dan belum memiliki kolom stok numerik.',
      },
    };

    const finMap = {
      paid: { count: 0, amount: 0 },
      verifying: { count: 0, amount: 0 },
      pending: { count: 0, amount: 0 },
      failed: { count: 0, amount: 0 },
      expired: { count: 0, amount: 0 },
    };
    for (const row of financialRes.rows) {
      if (finMap[row.payment_status]) {
        finMap[row.payment_status] = {
          count: row.order_count,
          amount: row.total_amount,
        };
      }
    }

    const failedAndExpired = {
      count: finMap.failed.count + finMap.expired.count,
      amount: finMap.failed.amount + finMap.expired.amount,
    };

    const financialIntelligence = {
      breakdown: {
        paid: finMap.paid,
        verifying: finMap.verifying,
        pending: finMap.pending,
        failed: finMap.failed,
        expired: finMap.expired,
        failedTotal: failedAndExpired,
      },
      escrow: {
        held: {
          available: true,
          count: finMap.paid.count,
          amount: Math.max(0, finMap.paid.amount - (escrowPayoutsRes.rows[0]?.period_amount || 0)),
          note: 'Dana pesanan lunas yang masih ditahan di Rekening Bersama (belum dicairkan ke UMKM).',
        },
        disbursed: {
          available: true,
          count: escrowPayoutsRes.rows[0]?.period_count || 0,
          amount: escrowPayoutsRes.rows[0]?.period_amount || 0,
          note: 'Total pencairan escrow yang telah selesai disalurkan ke rekening UMKM.',
        },
      },
      refund: {
        available: false,
        count: null,
        amount: null,
        reason: 'Status atau tabel refund belum tersedia di skema database.',
      },
      statusDistribution: [
        { key: 'paid', label: 'Berhasil (Lunas)', count: finMap.paid.count, amount: finMap.paid.amount },
        { key: 'failed', label: 'Gagal / Dibatalkan', count: finMap.failed.count, amount: finMap.failed.amount },
        { key: 'expired', label: 'Kedaluwarsa', count: finMap.expired.count, amount: finMap.expired.amount },
      ],
    };

    const tm = timingRes.rows[0];
    const verifyingQueue = unprocessedOrdersRes.rows.filter((o) => o.payment_status === 'verifying');
    const pendingQueue = unprocessedOrdersRes.rows.filter((o) => o.payment_status === 'pending');

    const operationalIntelligence = {
      pendingUmkm: {
        count: uc.pending_umkm,
        items: pendingUmkmRes.rows,
      },
      pendingProductsModeration: ps.pending_moderation,
      unprocessedOrders: {
        totalCount: unprocessedOrdersRes.rows.length,
        verifyingCount: verifyingQueue.length,
        pendingCount: pendingQueue.length,
        items: unprocessedOrdersRes.rows,
      },
      problematicOrders: {
        count: failedAndExpired.count,
        amount: failedAndExpired.amount,
        items: problematicOrdersRes.rows,
      },
      cancellationReasons: cancellationReasonsRes.rows.map((r) => ({
        reason: r.reason,
        count: r.count,
        amount: r.amount,
      })),
      undisbursedEscrow: {
        available: true,
        count: finMap.paid.count,
        amount: Math.max(0, finMap.paid.amount - (escrowPayoutsRes.rows[0]?.period_amount || 0)),
        note: 'Sisa dana transaksi lunas yang belum dicairkan ke mitra UMKM.',
      },
      timingMetrics: {
        avgOrderSettlementMinutes: tm.avg_order_settlement_minutes,
        settledSampleCount: tm.settled_sample_count,
        avgUmkmVerificationHours: tm.avg_umkm_verification_hours,
        verifiedUmkmSampleCount: tm.verified_umkm_sample_count,
      },
    };

    const executiveInsights = buildExecutiveInsights({
      overview: executiveOverview,
      categoryPerformance,
      umkmIntelligence,
      financialIntelligence,
      operationalIntelligence,
    });

    res.json({
      meta: {
        period: range.period,
        startDate: start.toISOString(),
        endDate: end.toISOString(),
        prevStartDate: prevStart.toISOString(),
        prevEndDate: prevEnd.toISOString(),
        granularity,
        generatedAt: new Date().toISOString(),
      },
      executiveOverview,
      businessPerformance: {
        gmvAndOrderTrend: gmvTrendRes.rows.map((r) => ({
          label: r.label,
          bucketKey: r.bucket_key,
          gmv: r.gmv,
          paidOrders: r.paid_orders,
          totalOrders: r.total_orders,
        })),
        umkmGrowthTrend: umkmTrendRes.rows.map((r) => ({
          label: r.label,
          bucketKey: r.bucket_key,
          newUmkm: r.new_umkm,
          cumulativeUmkm: r.cumulative_umkm,
        })),
        categoryPerformance,
      },
      umkmIntelligence,
      productIntelligence,
      financialIntelligence,
      operationalIntelligence,
      executiveInsights,
    });
  } catch (err) {
    console.error('[ADMIN SIE ERROR]', err);
    res.status(500).json({
      error: 'Gagal memuat data Sistem Informasi Eksekutif.',
      detail: err.message,
    });
  }
}

async function getSieDrilldown(req, res) {
  try {
    const { type = 'orders', status, bucketKey, categoryId } = req.query;
    const range = resolveDateRange(req.query);
    const { start, end } = range;

    if (type === 'orders') {
      const conditions = ['o.created_at BETWEEN $1 AND $2'];
      const params = [start, end];

      if (status && status !== 'all') {
        if (status === 'problematic') {
          conditions.push("o.payment_status IN ('failed', 'expired')");
        } else {
          params.push(status);
          conditions.push(`o.payment_status = $${params.length}`);
        }
      } else {
        conditions.push("o.payment_status IN ('paid', 'failed', 'expired')");
      }

      if (bucketKey) {
        const isMonth = /^\d{4}-\d{2}$/.test(bucketKey);
        params.push(bucketKey);
        conditions.push(
          `to_char(o.created_at AT TIME ZONE 'Asia/Jakarta', '${isMonth ? 'YYYY-MM' : 'YYYY-MM-DD'}') = $${params.length}`
        );
      }

      const result = await pool.query(
        `
        SELECT
          o.order_code,
          o.recipient_name,
          o.recipient_phone,
          o.total_amount::float AS total_amount,
          o.payment_method,
          o.payment_status,
          o.cancel_reason,
          o.created_at,
          COALESCE(SUM(oi.quantity), 0)::int AS item_count
        FROM orders o
        LEFT JOIN order_items oi ON oi.order_id = o.id
        WHERE ${conditions.join(' AND ')}
        GROUP BY o.id
        ORDER BY o.created_at DESC
        LIMIT 50
        `,
        params
      );

      return res.json({ type: 'orders', rows: result.rows });
    }

    if (type === 'category' && categoryId) {
      const result = await pool.query(
        `
        SELECT
          o.order_code,
          o.recipient_name,
          oi.product_name,
          oi.umkm_name,
          oi.quantity,
          oi.subtotal::float AS subtotal,
          o.payment_status,
          o.created_at
        FROM order_items oi
        JOIN orders o ON o.id = oi.order_id
        JOIN products p ON p.id = oi.product_id
        WHERE p.category_id = $1
          AND o.payment_status = 'paid'
          AND o.created_at BETWEEN $2 AND $3
        ORDER BY o.created_at DESC
        LIMIT 50
        `,
        [Number(categoryId), start, end]
      );
      return res.json({ type: 'category', rows: result.rows });
    }

    if (type === 'umkm') {
      if (status === 'idle') {
        const result = await pool.query(
          `
          SELECT
            u.id, u.name, u.slug, u.village, u.district, u.status, u.created_at,
            COUNT(DISTINCT p.id)::int AS product_count
          FROM umkm u
          LEFT JOIN products p ON p.umkm_id = u.id
          WHERE u.status = 'active'
            AND NOT EXISTS (
              SELECT 1 FROM products p2
              JOIN order_items oi ON oi.product_id = p2.id
              JOIN orders o ON o.id = oi.order_id
              WHERE p2.umkm_id = u.id
                AND o.payment_status = 'paid'
                AND o.created_at BETWEEN $1 AND $2
            )
          GROUP BY u.id
          ORDER BY u.name ASC
          LIMIT 50
          `,
          [start, end]
        );
        return res.json({ type: 'umkm', rows: result.rows });
      }

      const params = [];
      let whereSql = '';
      if (status && status !== 'all') {
        params.push(status);
        whereSql = 'WHERE u.status = $1';
      }
      const result = await pool.query(
        `
        SELECT
          u.id, u.name, u.slug, u.village, u.district, u.status, u.created_at,
          COUNT(DISTINCT p.id)::int AS product_count
        FROM umkm u
        LEFT JOIN products p ON p.umkm_id = u.id
        ${whereSql}
        GROUP BY u.id
        ORDER BY u.created_at DESC
        LIMIT 50
        `,
        params
      );
      return res.json({ type: 'umkm', rows: result.rows });
    }

    if (type === 'products') {
      const whereClause =
        status === 'unavailable'
          ? "WHERE p.availability = 'unavailable'"
          : status === 'pending'
          ? "WHERE p.moderation_status = 'pending'"
          : '';
      const result = await pool.query(
        `
        SELECT
          p.id, p.name, p.slug, p.price::float AS price, p.availability, p.moderation_status,
          u.name AS umkm_name, c.name AS category_name
        FROM products p
        JOIN umkm u ON u.id = p.umkm_id
        JOIN categories c ON c.id = p.category_id
        ${whereClause}
        ORDER BY p.created_at DESC
        LIMIT 50
        `
      );
      return res.json({ type: 'products', rows: result.rows });
    }

    if (type === 'interactions') {
      const result = await pool.query(
        `
        SELECT
          ui.id,
          ui.interaction_type,
          ui.created_at,
          u.name AS umkm_name,
          u.slug AS umkm_slug,
          p.name AS product_name,
          p.slug AS product_slug
        FROM umkm_interactions ui
        JOIN umkm u ON u.id = ui.umkm_id
        LEFT JOIN products p ON p.id = ui.product_id
        WHERE ui.created_at BETWEEN $1 AND $2
        ORDER BY ui.created_at DESC
        LIMIT 50
        `,
        [start, end]
      );
      return res.json({ type: 'interactions', rows: result.rows });
    }

    res.status(400).json({ error: 'Tipe drill-down tidak dikenali.' });
  } catch (err) {
    console.error('[ADMIN SIE DRILLDOWN ERROR]', err);
    res.status(500).json({ error: 'Gagal memuat detail drill-down.', detail: err.message });
  }
}

async function logSieExport(req, res) {
  try {
    const { exportName, fileFormat, filters } = req.body || {};
    if (!exportName || !['csv', 'xlsx', 'pdf'].includes(fileFormat)) {
      return res.status(400).json({ error: 'Format export tidak valid.' });
    }
    await pool.query(
      `
      INSERT INTO data_export_logs (exported_by, export_name, data_type, file_format, filters)
      VALUES ($1, $2, 'executive_report', $3, $4::jsonb)
      `,
      [req.user.id, String(exportName).slice(0, 160), fileFormat, JSON.stringify(filters || {})]
    );
    res.status(201).json({ logged: true });
  } catch (err) {
    res.status(500).json({ error: 'Gagal mencatat log export.', detail: err.message });
  }
}

module.exports = {
  getExecutiveDashboard,
  getSieDrilldown,
  logSieExport,
};
