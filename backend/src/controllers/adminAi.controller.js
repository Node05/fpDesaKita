const { getExecutiveDashboard } = require('./admin.controller');

const CACHE_TTL_MS = 10 * 60 * 1000; // 10 menit untuk hemat kuota free tier
const briefingCache = new Map();

function formatRupiahServer(amount) {
  return `Rp ${Math.round(Number(amount) || 0).toLocaleString('id-ID')}`;
}

function captureSieData(query) {
  return new Promise((resolve, reject) => {
    let statusCode = 200;
    const mockReq = { query };
    const mockRes = {
      status(code) {
        statusCode = code;
        return this;
      },
      json(payload) {
        if (statusCode >= 400) {
          reject(new Error(payload?.error || 'Gagal mengambil data SIE.'));
        } else {
          resolve(payload);
        }
        return this;
      },
    };

    Promise.resolve(getExecutiveDashboard(mockReq, mockRes)).catch(reject);
  });
}

function buildCompactAggregateContext(sieData) {
  const {
    meta,
    executiveOverview: ov,
    businessPerformance: bp,
    umkmIntelligence: umkm,
    productIntelligence: pi,
    financialIntelligence: fi,
    operationalIntelligence: op,
    executiveInsights: insights,
  } = sieData;

  return {
    periode: {
      filter: meta.period,
      mulai: meta.startDate,
      akhir: meta.endDate,
    },
    kpi: {
      totalGmv: ov.totalGmv,
      pertumbuhanGmvPersen: ov.gmvGrowthPct,
      transaksiLunas: ov.paidOrdersCount,
      totalPesanan: ov.allOrdersCount,
      pertumbuhanTransaksiPersen: ov.ordersGrowthPct,
      aov: ov.aov,
      umkmAktif: ov.activeUmkmCount,
      umkmBaru: ov.newUmkmCount,
    },
    pemerataanUmkm: {
      indeksGini: umkm.equityAnalysis.giniIndex,
      statusPemerataan: umkm.equityAnalysis.equityStatus,
      partisipasiTransaksiPersen: umkm.equityAnalysis.participationRatePct,
      umkmBertransaksi: umkm.equityAnalysis.transactingUmkmCount,
      umkmTanpaTransaksi:
        umkm?.statusCounts?.withoutTransactions ??
        umkm?.umkmWithoutTransactions?.length ??
        0,
    },
    topKategori: (bp.categoryPerformance || []).slice(0, 5).map((c) => ({
      nama: c.name,
      gmv: c.gmv,
      pesananLunas: c.paidOrders,
      unitTerjual: c.unitsSold,
    })),
    topUmkm: (umkm.ranking || []).slice(0, 5).map((u) => ({
      nama: u.name,
      desa: u.village || '-',
      transaksiLunas: u.paidOrders,
      gmv: u.gmv,
    })),
    topProduk: (pi.topSelling || []).slice(0, 5).map((p) => ({
      nama: p.name,
      kategori: p.categoryName,
      unitTerjual: p.unitsSold,
      gmv: p.gmv,
    })),
    keuangan: {
      escrowDitahan: fi.escrow?.held?.amount || 0,
      distribusiStatus: (fi.statusDistribution || []).map((s) => ({
        status: s.label,
        jumlah: s.count,
        nominal: s.amount,
      })),
      alasanPembatalanTerbanyak: (op.cancellationReasons || [])
        .slice(0, 4)
        .map((r) => ({
          alasan: r.reason,
          jumlah: r.count,
          nominal: r.amount,
        })),
    },
    operasional: {
      umkmMenungguVerifikasi: op.pendingUmkm?.count || 0,
      transaksiBermasalah: op.problematicOrders?.count || 0,
    },
    temuanRuleBased: (insights || []).slice(0, 5).map((i) => ({
      kategori: i.category,
      prioritas: i.severity,
      judul: i.title,
      rekomendasi: i.recommendation,
    })),
  };
}

function buildFallbackBriefing(ctx) {
  const { kpi, pemerataanUmkm, topKategori, keuangan, operasional } = ctx;
  const topCat = topKategori[0];
  const topCancel = keuangan.alasanPembatalanTerbanyak[0];

  const growthSentence =
    kpi.pertumbuhanGmvPersen === null
      ? 'belum memiliki data pembanding periode sebelumnya'
      : kpi.pertumbuhanGmvPersen >= 0
      ? `tumbuh ${kpi.pertumbuhanGmvPersen}% dibanding periode sebelumnya`
      : `turun ${Math.abs(kpi.pertumbuhanGmvPersen)}% dibanding periode sebelumnya`;

  const giniSentence =
    pemerataanUmkm.indeksGini !== null
      ? `Pemerataan transaksi antar-UMKM berada pada kategori ${pemerataanUmkm.statusPemerataan} (Indeks Gini ${pemerataanUmkm.indeksGini}, partisipasi ${pemerataanUmkm.partisipasiTransaksiPersen}% dari ${kpi.umkmAktif} UMKM aktif).`
      : `Sebanyak ${pemerataanUmkm.umkmBertransaksi} dari ${kpi.umkmAktif} UMKM aktif telah membukukan transaksi pada periode ini.`;

  const catSentence = topCat
    ? ` Kontributor GMV terbesar berasal dari kategori ${topCat.nama} (${formatRupiahServer(topCat.gmv)}).`
    : '';

  const cancelSentence = topCancel
    ? ` Dari sisi pembatalan, alasan terbanyak adalah "${topCancel.alasan}" (${topCancel.jumlah} pesanan).`
    : '';

  const summary = `Pada periode aktif, DesaKita membukukan GMV lunas sebesar ${formatRupiahServer(
    kpi.totalGmv
  )} dari ${kpi.transaksiLunas} transaksi lunas (AOV ${formatRupiahServer(
    kpi.aov
  )}), ${growthSentence}. ${giniSentence}${catSentence}${cancelSentence}`;

  const priorities = [];

  if (pemerataanUmkm.umkmTanpaTransaksi > 0) {
    priorities.push({
      priority: 'Tinggi',
      title: 'Pendampingan UMKM Tanpa Transaksi',
      action: `Lakukan kurasi foto, harga, dan promosi terarah untuk ${pemerataanUmkm.umkmTanpaTransaksi} UMKM yang belum memperoleh transaksi agar ketimpangan GMV (Gini ${pemerataanUmkm.indeksGini ?? 'N/A'}) menurun.`,
      metricRef: `${pemerataanUmkm.umkmTanpaTransaksi} UMKM 0 transaksi`,
    });
  }

  if (topCancel) {
    priorities.push({
      priority: 'Tinggi',
      title: 'Tekan Pembatalan Pesanan Utama',
      action: `Evaluasi kendala "${topCancel.alasan}" yang menyebabkan ${topCancel.jumlah} pembatalan (${formatRupiahServer(
        topCancel.nominal
      )}) melalui penyesuaian info ongkir, stok, atau alur checkout.`,
      metricRef: `${topCancel.jumlah} pembatalan`,
    });
  }

  if (operasional.umkmMenungguVerifikasi > 0) {
    priorities.push({
      priority: 'Tinggi',
      title: 'Percepat Verifikasi Mitra UMKM Baru',
      action: `Selesaikan peninjauan ${operasional.umkmMenungguVerifikasi} UMKM yang menunggu verifikasi agar suplai katalog desa segera bertambah.`,
      metricRef: `${operasional.umkmMenungguVerifikasi} UMKM menunggu`,
    });
  }

  if (keuangan.escrowDitahan > 0 && priorities.length < 3) {
    priorities.push({
      priority: 'Sedang',
      title: 'Monitor Pencairan Dana Escrow',
      action: `Pastikan konfirmasi penerimaan barang berjalan tepat waktu agar dana escrow tertahan sebesar ${formatRupiahServer(
        keuangan.escrowDitahan
      )} dapat segera dicairkan ke mitra UMKM.`,
      metricRef: formatRupiahServer(keuangan.escrowDitahan),
    });
  }

  if (topCat && priorities.length < 3) {
    priorities.push({
      priority: 'Sedang',
      title: `Perkuat Momentum Kategori ${topCat.nama}`,
      action: `Pertahankan ketersediaan stok pada kategori unggulan ${topCat.nama} (${topCat.unitTerjual} unit terjual) sambil menggabungkan paket bundling dengan kategori yang kurang diminati.`,
      metricRef: formatRupiahServer(topCat.gmv),
    });
  }

  while (priorities.length < 3) {
    priorities.push({
      priority: 'Sedang',
      title: 'Optimasi Konversi dan Katalog Produk',
      action:
        'Lakukan peninjauan berkala terhadap produk dengan transaksi rendah dan aktifkan kampanye voucher desa untuk mendorong peningkatan frekuensi belanja.',
      metricRef: `${kpi.transaksiLunas} transaksi lunas`,
    });
  }

  return {
    summary,
    priorities: priorities.slice(0, 3),
  };
}

async function callGeminiBriefing(ctx) {
  const apiKey = (process.env.GEMINI_API_KEY || '').trim();
  if (!apiKey) {
    return {
      ok: false,
      reason: 'GEMINI_API_KEY belum diatur di backend/.env',
    };
  }

  const model = (process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite').trim();
  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent?key=${encodeURIComponent(apiKey)}`;

  const systemInstruction = [
    'Anda adalah analis bisnis senior Sistem Informasi Eksekutif (SIE) untuk DesaKita (marketplace UMKM desa Indonesia).',
    'Tugas Anda: menyusun Ringkasan Eksekutif singkat dan 3 rekomendasi tindakan prioritas HANYA berdasarkan data JSON agregat yang diberikan.',
    'Aturan ketat:',
    '1. Jangan pernah mengarang angka, persentase, nama desa, atau nama UMKM yang tidak ada di JSON.',
    '2. Tulis dalam bahasa Indonesia formal, ringkas, lugas, dan langsung pada keputusan strategis.',
    '3. Field "summary" harus 1 paragraf padat (3-4 kalimat) yang menghubungkan kondisi GMV/transaksi, pemerataan UMKM (Indeks Gini), kategori unggulan, dan kendala operasional/pembatalan jika ada.',
    '4. Field "priorities" harus tepat berisi 3 item dengan format: { "priority": "Tinggi" | "Sedang", "title": string (maks 7 kata), "action": string (1-2 kalimat konkret), "metricRef": string (angka rujukan singkat dari data) }.',
    '5. Kembalikan JSON valid tanpa markdown fence.',
  ].join('\n');

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 14000);

  try {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
      body: JSON.stringify({
        system_instruction: { parts: [{ text: systemInstruction }] },
        contents: [
          {
            role: 'user',
            parts: [
              {
                text: `Analisis data agregat SIE DesaKita berikut dan kembalikan JSON {"summary": "...", "priorities": [...]}:\n${JSON.stringify(
                  ctx
                )}`,
              },
            ],
          },
        ],
        generationConfig: {
          temperature: 0.25,
          responseMimeType: 'application/json',
        },
      }),
    });

    if (!response.ok) {
      const errBody = await response.json().catch(() => ({}));
      const msg = errBody?.error?.message || `HTTP ${response.status}`;
      return { ok: false, reason: `Gemini API error: ${msg}` };
    }

    const data = await response.json();
    const rawText =
      data?.candidates?.[0]?.content?.parts
        ?.map((p) => p.text || '')
        .join('')
        .trim() || '';

    const cleaned = rawText
      .replace(/^```json\s*/i, '')
      .replace(/^```\s*/i, '')
      .replace(/\s*```$/, '')
      .trim();

    const parsed = JSON.parse(cleaned);
    if (
      typeof parsed?.summary !== 'string' ||
      !Array.isArray(parsed?.priorities) ||
      parsed.priorities.length === 0
    ) {
      return { ok: false, reason: 'Format respons Gemini tidak sesuai.' };
    }

    return {
      ok: true,
      model,
      summary: parsed.summary.trim(),
      priorities: parsed.priorities.slice(0, 3).map((item) => ({
        priority: item.priority === 'Tinggi' ? 'Tinggi' : 'Sedang',
        title: String(item.title || 'Tindakan Strategis').slice(0, 90),
        action: String(item.action || '').slice(0, 360),
        metricRef: String(item.metricRef || '').slice(0, 60),
      })),
    };
  } catch (err) {
    return {
      ok: false,
      reason:
        err.name === 'AbortError'
          ? 'Permintaan ke Gemini API melebihi batas waktu.'
          : err.message,
    };
  } finally {
    clearTimeout(timeout);
  }
}

async function generateAiExecutiveBriefing(req, res) {
  try {
    const {
      period = '30d',
      startDate = '',
      endDate = '',
      forceRefresh = false,
    } = req.body || {};

    const cacheKey = `${period}|${startDate}|${endDate}`;
    const cachedEntry = briefingCache.get(cacheKey);
    if (
      !forceRefresh &&
      cachedEntry &&
      Date.now() - cachedEntry.cachedAt < CACHE_TTL_MS
    ) {
      return res.json({
        ...cachedEntry.payload,
        cached: true,
      });
    }

    const query =
      startDate && endDate ? { startDate, endDate } : { period: period || '30d' };
    const sieData = await captureSieData(query);
    const aggregateContext = buildCompactAggregateContext(sieData);

    const geminiResult = await callGeminiBriefing(aggregateContext);

    let payload;
    if (geminiResult.ok) {
      payload = {
        summary: geminiResult.summary,
        priorities: geminiResult.priorities,
        source: 'gemini',
        model: geminiResult.model,
        generatedAt: new Date().toISOString(),
        cached: false,
      };
    } else {
      const fallback = buildFallbackBriefing(aggregateContext);
      payload = {
        summary: fallback.summary,
        priorities: fallback.priorities,
        source: 'fallback',
        model: 'DesaKita Rule Engine',
        fallbackReason: geminiResult.reason,
        generatedAt: new Date().toISOString(),
        cached: false,
      };
    }

    briefingCache.set(cacheKey, {
      cachedAt: Date.now(),
      payload,
    });

    // Prevent unbounded cache growth
    if (briefingCache.size > 40) {
      const firstKey = briefingCache.keys().next().value;
      briefingCache.delete(firstKey);
    }

    return res.json(payload);
  } catch (err) {
    return res.status(500).json({
      error: 'Gagal menyusun Ringkasan Eksekutif AI.',
      detail: err.message,
    });
  }
}

module.exports = {
  generateAiExecutiveBriefing,
};
