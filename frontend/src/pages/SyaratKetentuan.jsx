import React, { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import CareLayout from '../components/layout/CareLayout';

const SECTIONS = [
  {
    id: 'ketentuan-umum',
    title: '1. Ketentuan Umum',
    items: [
      'DesaKita merupakan platform digital yang mempertemukan pelaku UMKM desa sebagai penjual dengan masyarakat sebagai pembeli untuk kegiatan perdagangan secara elektronik.',
      'Pengguna DesaKita terdiri atas pembeli, pengelola toko UMKM (penjual), dan administrator platform.',
      'Pengguna wajib memberikan informasi yang benar, lengkap, dan dapat dipertanggungjawabkan saat menggunakan layanan.',
      'Pengguna wajib mematuhi seluruh peraturan perundang-undangan yang berlaku di Republik Indonesia.',
      'DesaKita berhak memperbarui Syarat dan Ketentuan ini sewaktu-waktu dengan pemberitahuan melalui halaman resmi platform.',
    ],
  },
  {
    id: 'akun-pengguna',
    title: '2. Ketentuan Akun Pengguna',
    items: [
      'Pengguna melakukan registrasi menggunakan informasi yang valid, seperti nama lengkap, alamat email aktif, dan kata sandi.',
      'Pengguna bertanggung jawab penuh menjaga kerahasiaan kata sandi serta seluruh aktivitas yang terjadi pada akun masing-masing. Pengguna dapat memperbarui kata sandi kapan saja melalui menu Pengaturan.',
      'Akses pengelolaan platform (administrator) dipisahkan melalui portal khusus yang dilengkapi verifikasi CAPTCHA, kode OTP 2 langkah, dan proteksi anti-brute-force.',
      'Pengguna dilarang menggunakan akun untuk aktivitas yang melanggar hukum, penipuan, atau merugikan pihak lain.',
      'Pengguna dilarang memberikan informasi palsu atau menggunakan identitas pihak lain tanpa izin.',
      'DesaKita berhak membatasi, menangguhkan, atau menonaktifkan akun yang terbukti melanggar ketentuan setelah melalui pemeriksaan.',
    ],
  },
  {
    id: 'penjual-produk',
    title: '3. Ketentuan Penjual dan Produk',
    items: [
      'Pengelola UMKM wajib memberikan informasi identitas usaha, alamat, kontak, dan detail produk secara benar.',
      'Setiap produk yang dipasarkan harus dilengkapi nama, kategori, deskripsi, harga, satuan, foto, dan status ketersediaan yang jelas.',
      'Penjual bertanggung jawab penuh atas kualitas, keaslian, keamanan, legalitas, serta kesesuaian produk yang dijual.',
      'Penjual wajib menjaga keakuratan harga dan ketersediaan produk secara berkala.',
      'Penjual dilarang memasarkan barang atau jasa yang bertentangan dengan hukum dan peraturan perundang-undangan.',
      'Penjual wajib memproses pesanan yang pembayarannya telah diverifikasi oleh tim DesaKita sesuai kesepakatan transaksi.',
      'Penjual wajib menyediakan data rekening pencairan yang valid sesuai ketentuan sistem Rekening Bersama DesaKita.',
      'Apabila di kemudian hari diterapkan biaya layanan atau komisi transaksi, besaran dan mekanismenya akan diinformasikan terlebih dahulu kepada penjual.',
      'DesaKita berhak meninjau, menyembunyikan, atau menurunkan produk yang melanggar ketentuan platform.',
    ],
  },
  {
    id: 'pembelian-pemesanan',
    title: '4. Ketentuan Pembelian dan Pemesanan',
    items: [
      'Pembeli wajib memeriksa kembali produk, jumlah pembelian, alamat pengiriman, pilihan kurir, dan total tagihan sebelum menyelesaikan pesanan.',
      'Pesanan akan diproses oleh penjual setelah pembayaran diverifikasi oleh tim DesaKita.',
      'Pembeli wajib melakukan pembayaran sesuai dengan nominal yang tercantum pada halaman pembayaran dan kode QRIS.',
      'Pembeli bertanggung jawab memastikan nama penerima, nomor telepon aktif, dan alamat pengiriman sudah lengkap dan benar.',
      'Pesanan yang masih berstatus Belum Dibayar dapat dibatalkan oleh pembeli melalui menu Pesanan dengan memilih alasan pembatalan. Pesanan yang sudah berstatus Lunas dan diproses penjual tidak dapat dibatalkan sepihak, kecuali sesuai kebijakan pengembalian atau hukum yang berlaku.',
      'Pembeli dapat memantau status pesanan (Belum Dibayar, Lunas, atau Dibatalkan) melalui halaman Pesanan.',
    ],
  },
  {
    id: 'pembayaran-pencairan',
    title: '5. Ketentuan Pembayaran dan Pencairan Dana',
    items: [
      'Pembayaran pada DesaKita difasilitasi melalui QRIS otomatis yang terintegrasi dengan payment gateway Midtrans dan dapat dipindai menggunakan DANA, OVO, ShopeePay, serta berbagai aplikasi m-banking dan dompet digital.',
      'Status pembayaran diperiksa secara otomatis dan real-time oleh sistem setelah transfer QRIS selesai, tanpa perlu unggah bukti transfer manual. Pembeli juga dapat menekan tombol Konfirmasi Pembayaran di halaman checkout QRIS untuk pengecekan instan.',
      'Nominal pembayaran yang tercantum sudah mencakup total harga produk, ongkos kirim, dan potongan voucher (jika berlaku). Layanan Rekening Bersama (Escrow) DesaKita saat ini tidak dikenakan biaya tambahan kepada pembeli.',
      'Batas waktu penyelesaian pembayaran mengikuti hitung mundur yang ditampilkan pada halaman checkout QRIS. Pesanan yang tidak diselesaikan dapat dibatalkan.',
      'Dana transaksi yang telah Lunas ditahan sementara di Rekening Bersama DesaKita dan diteruskan ke rekening penjual setelah pesanan diterima pembeli dengan baik.',
      'Pengguna dilarang melakukan manipulasi pembayaran atau tindakan penipuan dalam bentuk apa pun.',
      'DesaKita tidak pernah meminta PIN, kode OTP perbankan, kata sandi akun, atau informasi rahasia milik pengguna.',
      'Apabila terjadi pengembalian dana yang memenuhi syarat, pencairan kembali kepada pembeli akan diproses melalui mekanisme transfer yang dikonfirmasikan oleh tim DesaKita.',
    ],
  },
  {
    id: 'chat-komunikasi',
    title: '6. Ketentuan Fitur Chat Dalam Aplikasi',
    items: [
      'DesaKita menyediakan fitur Chat real-time agar pembeli dan penjual dapat berkomunikasi langsung mengenai produk, stok, pengiriman, maupun kendala pesanan.',
      'Pengguna dapat melampirkan foto produk atau kondisi pesanan (format JPG, PNG, atau WebP) secara bertanggung jawab.',
      'Pengguna dilarang mengirimkan spam, tautan phishing, konten melanggar hukum, ujaran kebencian, atau mengajak bertransaksi di luar sistem pembayaran resmi DesaKita.',
      'Akses ke riwayat percakapan dibatasi secara ketat hanya untuk peserta percakapan yang bersangkutan.',
    ],
  },
  {
    id: 'pengiriman',
    title: '7. Ketentuan Pengiriman',
    items: [
      'Pengiriman dilakukan menggunakan layanan yang tersedia pada halaman pembayaran, yaitu Kurir Desa / Reguler maupun Pengiriman Cepat / Kargo.',
      'Penjual bertanggung jawab mengemas produk dengan aman dan rapi sebelum diserahkan kepada kurir.',
      'Pembeli wajib mencantumkan alamat pengiriman yang jelas beserta patokan jika diperlukan untuk memudahkan kurir.',
      'Estimasi waktu tiba (1–3 hari kerja) merupakan perkiraan dan dapat berubah karena kondisi jarak, cuaca, atau operasional pengiriman.',
      'Pembeli disarankan segera memeriksa kondisi paket dan produk begitu pesanan diterima.',
      'Apabila terjadi kerusakan atau ketidaksesuaian selama pengiriman, pembeli dapat mengajukan pengaduan disertai bukti pendukung.',
    ],
  },
  {
    id: 'pembatalan-pengembalian',
    title: '8. Pembatalan, Pengembalian Barang, dan Dana',
    items: [
      'Pembeli dapat mengajukan pembatalan pesanan apabila status pembayaran masih Belum Dibayar atau sesuai ketentuan pengembalian yang berlaku.',
      'Pengajuan penukaran barang atau pengembalian dana dapat dilakukan apabila produk yang diterima tidak sesuai pesanan, rusak/cacat, berbeda secara material dari deskripsi, salah kirim oleh penjual, atau kedaluwarsa.',
      'Pengaduan diajukan paling lambat 2 (dua) hari kerja sejak barang diterima sesuai peraturan perlindungan konsumen.',
      'Pengajuan wajib menyertakan bukti pendukung seperti kode pesanan, foto produk, dan kondisi kemasan.',
      'Pembeli sangat disarankan menyertakan video unboxing tanpa jeda sejak paket belum dibuka hingga produk terlihat jelas untuk mempercepat pemeriksaan.',
      'Tidak adanya video unboxing tidak serta-merta menghapus hak pembeli; tim DesaKita tetap meninjau bukti lain yang relevan.',
      'Pengembalian dana dilakukan setelah hasil pemeriksaan antara pembeli dan penjual dinyatakan memenuhi syarat.',
    ],
  },
  {
    id: 'keamanan-privasi',
    title: '9. Ketentuan Keamanan dan Privasi',
    items: [
      'DesaKita berkomitmen melindungi keamanan informasi dan data pribadi pengguna sesuai ketentuan perundang-undangan.',
      'Data pengguna digunakan untuk pengelolaan akun, pemrosesan pesanan, verifikasi pembayaran, pengiriman barang, serta layanan bantuan.',
      'DesaKita tidak memperjualbelikan data pribadi pengguna kepada pihak mana pun.',
      'Informasi pengiriman hanya dibagikan kepada penjual dan pihak pengiriman sepanjang diperlukan untuk menyelesaikan pesanan.',
      'Pengguna berhak meminta pembaruan atau penghapusan data pribadi sesuai ketentuan hukum yang berlaku.',
    ],
  },
  {
    id: 'larangan-penggunaan',
    title: '10. Larangan Penggunaan Platform',
    intro: 'Pengguna dilarang melakukan tindakan berikut selama menggunakan layanan DesaKita:',
    items: [
      'Menggunakan DesaKita untuk penipuan atau aktivitas yang melanggar hukum.',
      'Mengunggah produk, foto, atau deskripsi yang menyesatkan, melanggar norma, atau melanggar hak kekayaan intelektual.',
      'Memanipulasi harga, ketersediaan produk, ulasan, maupun konfirmasi pembayaran QRIS.',
      'Mengakses sistem tanpa izin atau berupaya mengganggu keamanan dan kinerja layanan.',
      'Menyalahgunakan data pribadi pengguna lain atau menyebarkan spam atau konten berbahaya.',
    ],
  },
  {
    id: 'tanggung-jawab-hki',
    title: '11. Tanggung Jawab, HKI, dan Batasan Layanan',
    items: [
      'Penjual bertanggung jawab atas kualitas produk, informasi katalog, dan pemenuhan pesanan.',
      'Pembeli bertanggung jawab atas kebenaran data pesanan, alamat, dan konfirmasi pembayaran.',
      'DesaKita berupaya menjaga keandalan sistem, namun tidak menjamin layanan selalu bebas dari gangguan teknis di luar kendali.',
      'Seluruh aset intelektual milik DesaKita — termasuk nama, logo, desain antarmuka, dan kode sumber — dilindungi hukum dan tidak boleh disalin atau digunakan tanpa izin tertulis.',
      'Pembatasan tanggung jawab tidak mengurangi hak konsumen yang dijamin oleh peraturan perundang-undangan.',
    ],
  },
  {
    id: 'pengaduan-sengketa',
    title: '12. Penanganan Pengaduan dan Sengketa',
    items: [
      'Pengguna dapat menyampaikan keluhan melalui kanal resmi layanan bantuan DesaKita dengan menyertakan kode pesanan, kronologi, dan bukti pendukung.',
      'Tim DesaKita akan memeriksa dan menindaklanjuti setiap pengaduan secara objektif.',
      'Perselisihan antara pembeli dan penjual diutamakan penyelesaiannya melalui musyawarah dengan fasilitasi DesaKita.',
      'Apabila musyawarah tidak mencapai kesepakatan, para pihak dapat menempuh jalur penyelesaian sengketa sesuai hukum Republik Indonesia.',
    ],
    contact: true,
  },
  {
    id: 'perubahan-penutupan',
    title: '13. Perubahan dan Penutupan Akun',
    items: [
      'DesaKita berhak memperbarui fitur, tampilan, dan kebijakan layanan sesuai perkembangan platform.',
      'Pengguna dapat mengajukan penutupan akun melalui kanal bantuan resmi DesaKita.',
      'Penutupan akun tidak menghapus kewajiban atas pesanan, verifikasi pembayaran, atau sengketa yang masih berjalan.',
      'Riwayat transaksi tertentu dapat tetap disimpan sesuai kebutuhan audit dan ketentuan perundang-undangan.',
    ],
  },
  {
    id: 'hukum-berlaku',
    title: '14. Hukum yang Berlaku',
    intro:
      'Syarat dan Ketentuan ini tunduk pada hukum yang berlaku di wilayah Negara Kesatuan Republik Indonesia, termasuk namun tidak terbatas pada:',
    items: [
      'Undang-Undang Nomor 8 Tahun 1999 tentang Perlindungan Konsumen.',
      'Peraturan Pemerintah Nomor 80 Tahun 2019 tentang Perdagangan Melalui Sistem Elektronik.',
      'Undang-Undang Nomor 27 Tahun 2022 tentang Pelindungan Data Pribadi.',
      'Peraturan perundang-undangan lain yang relevan di wilayah Negara Kesatuan Republik Indonesia.',
    ],
  },
  {
    id: 'persetujuan-pengguna',
    title: '15. Persetujuan Pengguna',
    items: [
      'Dengan mendaftar, mengakses, atau bertransaksi di DesaKita, pengguna menyatakan telah membaca, memahami, dan menyetujui seluruh Syarat dan Ketentuan ini.',
      'Pengguna bersedia mematuhi seluruh ketentuan transaksi, pembayaran Rekening Bersama, serta hak dan kewajiban sebagai pembeli maupun penjual.',
    ],
  },
];

const ACCENT_DOTS = [
  'bg-blue-500',
  'bg-emerald-500',
  'bg-violet-500',
  'bg-amber-500',
  'bg-cyan-500',
  'bg-rose-500',
];

export default function SyaratKetentuan() {
  const [openIds, setOpenIds] = useState([SECTIONS[0].id]);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const filteredSections = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return SECTIONS;
    return SECTIONS.filter(
      (sec) =>
        sec.title.toLowerCase().includes(q) ||
        sec.intro?.toLowerCase().includes(q) ||
        sec.items.some((it) => it.toLowerCase().includes(q))
    );
  }, [searchQuery]);

  const allOpen = openIds.length === SECTIONS.length;

  const toggleSection = (id) => {
    setOpenIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleAll = () => {
    setOpenIds(allOpen ? [] : SECTIONS.map((sec) => sec.id));
  };

  return (
    <CareLayout
      title="Syarat & Ketentuan"
      subtitle="Aturan penggunaan layanan, pembayaran QRIS otomatis, chat dalam aplikasi, dan perlindungan transaksi di DesaKita."
      searchQuery={searchQuery}
      onSearchChange={setSearchQuery}
    >
      <div className="pb-5 flex flex-wrap items-center justify-between gap-2 text-body-3 text-neutral-400">
        <span>Terakhir diperbarui: 9 Desember 2026</span>
        <button
          type="button"
          onClick={toggleAll}
          className="font-semibold text-primary-400 hover:underline cursor-pointer"
        >
          {allOpen ? 'Tutup semua pasal' : 'Buka semua pasal'}
        </button>
      </div>

      {filteredSections.length === 0 ? (
        <p className="py-8 text-body-2 text-neutral-400">
          Tidak ditemukan pasal yang cocok dengan "{searchQuery}".
        </p>
      ) : (
        <ul className="divide-y divide-slate-200 border-t border-slate-200">
          {filteredSections.map((sec, idx) => {
            const isOpen = Boolean(searchQuery.trim()) || openIds.includes(sec.id);
            const dotColor = ACCENT_DOTS[idx % ACCENT_DOTS.length];

            return (
              <li key={sec.id} id={sec.id} className="scroll-mt-24">
                <button
                  type="button"
                  onClick={() => toggleSection(sec.id)}
                  aria-expanded={isOpen}
                  className="w-full flex items-center justify-between gap-4 py-4 text-left cursor-pointer group"
                >
                  <span className="flex items-center gap-3 min-w-0">
                    <span className={`h-2.5 w-2.5 shrink-0 rounded-full ${dotColor}`} />
                    <span
                      className={`text-body-2 transition ${
                        isOpen
                          ? 'text-primary-500 font-semibold'
                          : 'font-medium text-slate-700 group-hover:text-primary-400'
                      }`}
                    >
                      {sec.title}
                    </span>
                  </span>
                  <svg
                    className={`w-4 h-4 text-neutral-400 shrink-0 transition-transform ${
                      isOpen ? 'rotate-90 text-primary-400' : ''
                    }`}
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.2"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="m8.25 4.5 7.5 7.5-7.5 7.5"
                    />
                  </svg>
                </button>

                {isOpen && (
                  <div className="pb-5 pr-4 text-body-2 text-neutral-400 leading-7">
                    {sec.intro && <p className="mb-3">{sec.intro}</p>}

                    <ol className="space-y-2 list-decimal pl-5 marker:text-neutral-400">
                      {sec.items.map((text, itemIdx) => (
                        <li key={itemIdx} className="pl-1">
                          {text}
                        </li>
                      ))}
                    </ol>

                    {sec.contact && (
                      <div className="mt-4">
                        <p className="font-semibold text-primary-500">
                          Kanal Layanan Bantuan DesaKita:
                        </p>
                        <p>
                          Email:{' '}
                          <a
                            href="mailto:halo@desakita.id"
                            className="text-primary-400 hover:underline"
                          >
                            halo@desakita.id
                          </a>
                        </p>
                        <p>WhatsApp: +62 812-3456-7890 (Senin – Sabtu, 08.00 – 17.00 WIB)</p>
                        <p>
                          Informasi &amp; FAQ:{' '}
                          <Link to="/tentang" className="text-primary-400 hover:underline">
                            Tentang DesaKita
                          </Link>
                        </p>
                      </div>
                    )}
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      )}

      <p className="mt-8 pt-6 border-t border-neutral-200 text-body-3 text-neutral-400">
        DesaKita – Dukung Produk Lokal, Majukan Ekonomi Desa.
      </p>
    </CareLayout>
  );
}
