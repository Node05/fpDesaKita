import * as XLSX from 'xlsx';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import { formatDateTime, formatRupiah } from './sieUtils';
import { logAdminSieExport } from '../../services/api';

function buildTimestampSlug() {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}_${pad(d.getHours())}${pad(d.getMinutes())}`;
}

export async function exportSieToExcel(sieData, appliedFilter) {
  const wb = XLSX.utils.book_new();
  const { executiveOverview: ov, umkmIntelligence: ui, productIntelligence: pi, financialIntelligence: fi, executiveInsights: insights, meta } = sieData;

  // Sheet 1: Ringkasan Eksekutif
  const overviewRows = [
    ['Laporan Sistem Informasi Eksekutif (SIE) DesaKita'],
    ['Periode', `${formatDateTime(meta.startDate)} s/d ${formatDateTime(meta.endDate)}`],
    ['Dibuat pada', formatDateTime(meta.generatedAt)],
    [],
    ['Indikator', 'Nilai', 'Keterangan / Pertumbuhan'],
    ['Total GMV (Lunas)', ov.totalGmv, ov.gmvGrowthPct !== null ? `${ov.gmvGrowthPct}% vs periode lalu` : 'Belum ada pembanding'],
    ['Transaksi Lunas', ov.paidOrdersCount, `${ov.allOrdersCount} total pesanan`],
    ['Average Order Value (AOV)', ov.aov, ov.paidOrdersCount > 0 ? 'Rata-rata per pesanan lunas' : 'Belum ada transaksi'],
    ['UMKM Aktif', ov.activeUmkmCount, `+${ov.newUmkmCount} UMKM baru pada periode ini`],
    ['Conversion Rate', ov.conversionRate.available ? `${ov.conversionRate.value}%` : 'Belum tersedia', ov.conversionRate.available ? `${ov.conversionRate.views} kunjungan` : ov.conversionRate.reason],
    ['Pemerataan UMKM (Indeks Gini)', ui.equityAnalysis.giniIndex ?? 'N/A', `${ui.equityAnalysis.equityStatus} (${ui.equityAnalysis.participationRatePct}% aktif bertransaksi)`],
    ['Dana Escrow Ditahan', fi.escrow.held.amount, fi.escrow.held.note],
    ['Dana Escrow Tersalurkan', 'Belum tersedia', fi.escrow.disbursed.reason],
    ['Total Refund', 'Belum tersedia', fi.refund.reason],
  ];
  const wsOverview = XLSX.utils.aoa_to_sheet(overviewRows);
  XLSX.utils.book_append_sheet(wb, wsOverview, 'Ringkasan Eksekutif');

  // Sheet 2: Ranking UMKM
  const umkmRows = [
    ['Peringkat', 'Nama UMKM', 'Desa', 'Status', 'Produk', 'Transaksi Lunas', 'Unit Terjual', 'GMV (Rp)'],
    ...ui.ranking.map((u, idx) => [
      idx + 1,
      u.name,
      u.village || '-',
      u.status,
      u.productCount,
      u.paidOrders,
      u.unitsSold,
      u.gmv,
    ]),
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(umkmRows), 'Ranking UMKM');

  // Sheet 3: Top Produk
  const productRows = [
    ['Peringkat', 'Nama Produk', 'UMKM', 'Kategori', 'Unit Terjual', 'GMV (Rp)'],
    ...pi.topSelling.map((p, idx) => [
      idx + 1,
      p.name,
      p.umkmName,
      p.categoryName,
      p.unitsSold,
      p.gmv,
    ]),
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(productRows), 'Top Produk');

  // Sheet 4: Status Pembayaran
  const finRows = [
    ['Status Pembayaran', 'Jumlah Pesanan', 'Nominal (Rp)'],
    ...fi.statusDistribution.map((s) => [s.label, s.count, s.amount]),
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(finRows), 'Keuangan');

  // Sheet 5: Executive Insights
  const insightRows = [
    ['Kategori', 'Prioritas', 'Temuan', 'Detail', 'Rekomendasi'],
    ...insights.map((i) => [i.category, i.severity, i.title, i.detail, i.recommendation]),
  ];
  XLSX.utils.book_append_sheet(wb, XLSX.utils.aoa_to_sheet(insightRows), 'Executive Insights');

  const filename = `Laporan_SIE_DesaKita_${buildTimestampSlug()}.xlsx`;
  XLSX.writeFile(wb, filename);

  logAdminSieExport({
    exportName: filename,
    fileFormat: 'xlsx',
    filters: appliedFilter,
  }).catch(() => {});
}

export async function exportSieToPdf(sieData, appliedFilter, aiBriefing = null) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'pt', format: 'a4' });
  const { executiveOverview: ov, umkmIntelligence: ui, productIntelligence: pi, financialIntelligence: fi, executiveInsights: insights, meta } = sieData;

  doc.setFontSize(16);
  doc.setTextColor(0, 38, 89);
  doc.text('Laporan Sistem Informasi Eksekutif (SIE) DesaKita', 40, 46);

  doc.setFontSize(9.5);
  doc.setTextColor(100, 116, 139);
  doc.text(
    `Periode: ${formatDateTime(meta.startDate)} s/d ${formatDateTime(meta.endDate)}`,
    40,
    64
  );
  doc.text(`Pembaruan data: ${formatDateTime(meta.generatedAt)}`, 40, 78);

  let nextStartY = 94;

  // Ringkasan Eksekutif AI (jika tersedia)
  if (aiBriefing?.summary) {
    doc.setFontSize(11);
    doc.setTextColor(0, 38, 89);
    doc.text(
      `Ringkasan Eksekutif (${aiBriefing.source === 'gemini' ? aiBriefing.model : 'Analisis Otomatis'})`,
      40,
      nextStartY + 4
    );

    doc.setFontSize(9);
    doc.setTextColor(51, 65, 85);
    const wrappedSummary = doc.splitTextToSize(aiBriefing.summary, 515);
    doc.text(wrappedSummary, 40, nextStartY + 19);
    nextStartY += 22 + wrappedSummary.length * 12;

    if (Array.isArray(aiBriefing.priorities) && aiBriefing.priorities.length > 0) {
      autoTable(doc, {
        startY: nextStartY + 2,
        head: [['Prioritas', 'Tindakan Strategis', 'Rujukan Data']],
        body: aiBriefing.priorities.map((p, idx) => [
          `${idx + 1}. ${p.priority}`,
          `${p.title} — ${p.action}`,
          p.metricRef || '-',
        ]),
        headStyles: { fillColor: [0, 38, 89], textColor: 255, fontSize: 8.5 },
        styles: { fontSize: 8, cellPadding: 4.5 },
        columnStyles: { 0: { cellWidth: 68 }, 2: { cellWidth: 95 } },
      });
      nextStartY = doc.lastAutoTable.finalY + 16;
    }
  }

  // Table 1: KPI Ringkasan Eksekutif
  autoTable(doc, {
    startY: nextStartY,
    head: [['Indikator Eksekutif', 'Nilai', 'Keterangan']],
    body: [
      ['Total GMV (Lunas)', formatRupiah(ov.totalGmv), ov.gmvGrowthPct !== null ? `${ov.gmvGrowthPct}% vs periode lalu` : 'Belum ada pembanding'],
      ['Volume Transaksi', `${ov.paidOrdersCount} lunas (${ov.allOrdersCount} total)`, ov.ordersGrowthPct !== null ? `${ov.ordersGrowthPct}% vs periode lalu` : '-'],
      ['Average Order Value (AOV)', ov.paidOrdersCount > 0 ? formatRupiah(ov.aov) : 'Belum ada transaksi', 'GMV / transaksi lunas'],
      ['UMKM Aktif', `${ov.activeUmkmCount} mitra`, `+${ov.newUmkmCount} baru di periode ini`],
      ['Pemerataan UMKM (Gini)', ui.equityAnalysis.giniIndex !== null ? String(ui.equityAnalysis.giniIndex) : 'N/A', `${ui.equityAnalysis.equityStatus} (${ui.equityAnalysis.participationRatePct}% aktif)`],
      ['Dana Escrow Ditahan', formatRupiah(fi.escrow.held.amount), 'Pencairan terpisah belum tersedia di DB'],
      ['Total Refund', 'Belum tersedia', 'Belum ada tabel refund di DB'],
    ],
    headStyles: { fillColor: [0, 61, 153], textColor: 255, fontSize: 9 },
    styles: { fontSize: 8.5, cellPadding: 5 },
  });

  // Table 2: Distribusi Pembayaran
  autoTable(doc, {
    startY: doc.lastAutoTable.finalY + 18,
    head: [['Status Pembayaran', 'Jumlah Pesanan', 'Total Nominal']],
    body: fi.statusDistribution.map((s) => [s.label, String(s.count), formatRupiah(s.amount)]),
    headStyles: { fillColor: [0, 38, 89], textColor: 255, fontSize: 9 },
    styles: { fontSize: 8.5, cellPadding: 5 },
  });

  // Table 3: Ranking UMKM
  if (ui.ranking.length > 0) {
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 18,
      head: [['#', 'UMKM', 'Desa', 'Transaksi', 'GMV']],
      body: ui.ranking.slice(0, 10).map((u, i) => [
        String(i + 1),
        u.name,
        u.village || '-',
        String(u.paidOrders),
        formatRupiah(u.gmv),
      ]),
      headStyles: { fillColor: [0, 61, 153], textColor: 255, fontSize: 9 },
      styles: { fontSize: 8.5, cellPadding: 5 },
    });
  }

  // Table 4: Top Produk
  if (pi.topSelling.length > 0) {
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 18,
      head: [['#', 'Produk', 'UMKM', 'Terjual', 'GMV']],
      body: pi.topSelling.slice(0, 10).map((p, i) => [
        String(i + 1),
        p.name,
        p.umkmName,
        `${p.unitsSold} unit`,
        formatRupiah(p.gmv),
      ]),
      headStyles: { fillColor: [0, 38, 89], textColor: 255, fontSize: 9 },
      styles: { fontSize: 8.5, cellPadding: 5 },
    });
  }

  // Table 5: Executive Insights
  if (insights.length > 0) {
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 18,
      head: [['Kategori', 'Temuan & Rekomendasi Eksekutif']],
      body: insights.map((ins) => [
        ins.category,
        `${ins.title}\n${ins.detail}\nRekomendasi: ${ins.recommendation}`,
      ]),
      headStyles: { fillColor: [0, 61, 153], textColor: 255, fontSize: 9 },
      styles: { fontSize: 8, cellPadding: 5 },
      columnStyles: { 0: { cellWidth: 95 } },
    });
  }

  const filename = `Laporan_SIE_DesaKita_${buildTimestampSlug()}.pdf`;
  doc.save(filename);

  logAdminSieExport({
    exportName: filename,
    fileFormat: 'pdf',
    filters: appliedFilter,
  }).catch(() => {});
}
