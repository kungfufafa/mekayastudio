// Public portfolio copy. The first six also have an interactive introduction
// in index.html. The other projects link to their source or published work.
export const projects = {
  ontime: {
    lead: 'OnTime membantu karyawan melihat jadwal, mencatat presensi, dan mengajukan tukar sif. Koordinator meninjau permintaan dari beberapa gerai.',
    heading: 'Bagaimana koordinator memeriksa pengajuan?',
    story:
      'Misalnya, seorang kasir meminta pindah dari sif pagi ke sore. Koordinator perlu melihat siapa yang masih bertugas pada pagi itu sebelum mengambil keputusan. Panel web menempatkan jadwal dan pengajuan dalam satu sistem. Aplikasi ponsel terhubung melalui REST API, sementara tim operasional mengelola jadwal dan persetujuan di Filament.',
    alt: 'Tiga layar OnTime untuk melihat jadwal, mengajukan perubahan, dan mencatat presensi',
    related: ['sam', 'aplikasi-seluler-dan-desktop'],
  },
  tabler: {
    lead: 'Tabler menggabungkan editor SQL dan penjelajah tabel di macOS, Windows, dan Linux. Coba pencarian data pelanggan dari keyboard.',
    heading: 'Mencari satu baris di antara banyak data',
    story:
      'Coba ketik Bandung di demo tabel pelanggan. Perhatikan kolom kota, lalu hapus pencarian untuk kembali ke daftar lengkap. Contoh kecil ini menunjukkan kapan pencarian langsung sudah cukup. Untuk pertanyaan yang melibatkan beberapa tabel, pengguna bisa beralih ke editor SQL.',
    alt: 'Penjelajah tabel Tabler dengan daftar pelanggan dan tab editor SQL',
    related: [
      'merancang-aplikasi-untuk-keyboard',
      'aplikasi-seluler-dan-desktop',
    ],
  },
  sam: {
    lead: 'SAM membantu tim penjualan lapangan menyusun rute, menemukan gerai, dan melaporkan kunjungan kepada supervisor dari ponsel.',
    heading: 'Bagaimana calon gerai masuk ke daftar kunjungan?',
    story:
      'Kunjungan pertama bisa terjadi saat toko belum terdaftar sebagai gerai resmi. Di SAM, tim penjualan bisa mencatat calon gerai dan mengikuti prosesnya sampai menjadi gerai resmi. Aplikasi lapangan memakai API Laravel. Tim kantor pusat mengelola data gerai lewat panel Filament.',
    alt: 'Rencana dan peta kunjungan gerai di Sales Assistant Mobile',
    related: ['ontime', 'wms'],
  },
  paraf: {
    lead: 'Paraf menyatukan peninjauan, persetujuan, dan tanda tangan dokumen digital. Coba membubuhkan tanda tangan pada demo di browser.',
    heading: 'Meninjau satu dokumen bersama',
    story:
      'Ambil contoh perjanjian kerja sama yang perlu diperiksa dua pihak. Dari kotak masuk, peninjau membuka dokumen dan memeriksa daftar penerima. Sesudah keputusan dicatat, pengirim bisa menelusuri urutannya pada riwayat dokumen. Paraf menggunakan React dan TanStack untuk antarmuka serta PostgreSQL untuk data.',
    alt: 'Formulir tanda tangan Paraf di atas dokumen perjanjian kerja sama',
    related: ['lms', 'desain-ui-ux'],
  },
  wecic: {
    lead: 'WeCIC adalah asisten kuliah independen untuk mahasiswa CIC. Lihat jadwal, pindai QR kehadiran, dan kirim tugas dari ponsel.',
    heading: 'Apa yang paling penting sebelum kelas?',
    story:
      'Beberapa menit sebelum kelas dimulai, mahasiswa perlu menemukan jadwal dan membuka pemindai dengan cepat. Seusai kelas, prioritasnya bergeser ke materi dan tenggat. Tampilan hari ini menghubungkan dua kebutuhan itu. Versi seluler WeCIC menggunakan Expo.',
    alt: 'Jadwal kuliah, absensi, dan tenggat tugas di WeCIC',
    related: ['krsan', 'aplikasi-seluler-dan-desktop'],
  },
  duwit: {
    lead: 'Duwit mencatat pemasukan dan pengeluaran tanpa internet. Lihat cara kerja SQLite di ponsel dan coba grafik transaksi interaktif.',
    heading: 'Apa yang terlihat setelah transaksi dicatat?',
    story:
      'Di demo Duwit, pilih satu hari pada grafik untuk melihat pengeluaran hari itu. Beralihlah ke hari lain dan bandingkan nilainya. Demo ini memakai data contoh. Catatan teknis Duwit menjelaskan bagaimana aplikasi menyimpan transaksi asli dan mengapa cadangan perlu dipikirkan secara terpisah.',
    alt: 'Ringkasan saldo dan grafik pengeluaran harian di Duwit',
    related: ['duwit-tanpa-internet', 'aplikasi-seluler-dan-desktop'],
  },
  'kepala-bantal': {
    creator: 'Rafa Filda Pratama',
    lead: 'Kepala Bantal adalah seri animasi AI karya Rafa Filda Pratama di Instagram. Penonton memilih lagu dan mengusulkan cerita untuk video pendek berikutnya.',
    heading: 'Bagaimana sebuah lagu menjadi cerita?',
    story:
      'Di @kepalabantal.id, penonton bisa menitipkan ide adegan bersama pilihan lagunya. Rafa menerjemahkan usulan itu ke dalam suasana, gerak, dan sudut pandang untuk format vertikal Instagram Reels.',
    detail:
      'Lihat tiga cuplikan perjalanan di atas. Di tepi pantai, jalan terbuka lebar di bawah cahaya bulan. Saat hujan, perhatian beralih ke pengendara di depan. Di kota, pantulan lampu memenuhi jalan. Perubahan latar memberi warna berbeda pada kegiatan yang sama, yaitu berkendara malam hari.',
    alt: 'Tiga cuplikan animasi Kepala Bantal di jalan pesisir, di tengah hujan, dan di kota pada malam hari',
    related: ['di-balik-nama-mekaya', 'desain-ui-ux'],
  },
  oceanmall: {
    lead: 'OceanMall adalah toko online dengan katalog web dan aplikasi seluler. Tim toko mengelola pesanan, stok beberapa gudang, dan pengiriman.',
    heading: 'Bagaimana satu pesanan dikirim dari dua gudang?',
    story:
      'Bayangkan satu keranjang berisi ponsel dan aksesori yang tersimpan di gudang berbeda. Pembeli memilih varian dan menyelesaikan pesanan dalam satu alur. Di balik etalase, OceanMall mengalokasikan stok per gudang dan mendukung pengiriman terpisah untuk barang dalam pesanan itu.',
    detail:
      'Etalase web memakai Vue dan Inertia, sedangkan aplikasi ponsel dibangun dengan Expo. Laravel menghubungkan keduanya dengan layanan pesanan. Tim toko menggunakan panel Shopper dan Filament untuk mengelola katalog dan transaksi.',
    alt: 'Halaman produk dan katalog OceanMall di dua layar ponsel',
    related: ['wms', 'pengembangan-web'],
  },
  wms: {
    lead: 'WMS menghubungkan aktivitas gudang Complete Selular dengan data penjualan dan pengiriman. Tim logistik bisa menelusuri biaya ekspedisi per resi.',
    heading: 'Mengapa tagihan ekspedisi berbeda dari catatan gudang?',
    story:
      'Satu resi bisa memuat dua angka berat, yaitu berat aktual dan berat berdasarkan volume paket. Saat biaya terlihat berbeda, tim perlu mengetahui angka yang dipakai ekspedisi, asal barang, dan tujuan pengiriman.',
    detail:
      'Aplikasi web berbasis Laravel ini mempertemukan rekap tagihan ekspedisi dengan data pengiriman dari depo dan transaksi ERP. Tim bisa memeriksa selisih lewat nomor resi dan rute sebelum menelusuri tarif yang berlaku untuk pengiriman tersebut.',
    alt: 'Ilustrasi surat jalan WMS untuk distribusi dari gudang pusat ke gerai',
    related: ['oceanmall', 'pengembangan-web'],
  },
  helpdesk: {
    lead: 'Helpdesk mengubah laporan dari formulir publik menjadi tiket yang bisa ditugaskan, diprioritaskan, dan ditelusuri sampai selesai oleh tim dukungan.',
    heading: 'Apa yang terjadi setelah laporan dikirim?',
    story:
      'Pelapor bisa mengisi formulir tanpa masuk ke panel internal. Misalnya, saat satu gerai mengalami gangguan perangkat, pelapor dapat menyertakan lampiran agar staf punya gambaran awal sebelum menghubunginya.',
    detail:
      'Di panel Filament, staf mengelompokkan tiket menurut unit dan kategori masalah, menentukan prioritas, lalu menugaskannya. Komentar dan riwayat mengikuti tiket saat penanganan berpindah orang. Pengingat terjadwal membantu unit memantau tenggat layanan.',
    alt: 'Dasbor Helpdesk dengan ringkasan status dan jumlah tiket baru',
    related: ['pengembangan-web', 'ontime'],
  },
  'ocean-space': {
    lead: 'Situs profil Ocean Space memperkenalkan bisnis distribusi, ritel, dan gaya hidup di Indonesia serta menyediakan jalur karier bagi pelamar.',
    heading: 'Apa yang dicari mitra dan calon karyawan?',
    story:
      'Calon mitra perlu memahami kegiatan distribusi dan jaringan ritel. Pelamar punya pertanyaan lain, seperti posisi apa yang tersedia dan di mana mereka bisa mengajukan lamaran. Halaman tiap lini bisnis dan bagian karier memberi keduanya tujuan yang jelas dari beranda.',
    detail:
      'Situs menggunakan React dan React Router untuk perpindahan halaman, dengan Vite untuk proses build. Tautan langsung ke halaman bisnis, karier, dan kontak memudahkan pengunjung membagikan bagian yang mereka butuhkan.',
    alt: 'Beranda Ocean Space dengan ilustrasi jaringan distribusi Indonesia',
    related: ['unboxing', 'pengembangan-web'],
  },
  lms: {
    lead: 'Legal Management System (LMS) mengarsipkan versi dokumen perusahaan, memantau masa berlaku, dan mengingatkan penanggung jawab lewat WhatsApp.',
    heading: 'Bagaimana tim menemukan versi yang sudah ditandatangani?',
    story:
      'Saat divisi lain mengajukan perjanjian, tim legal memeriksa kebutuhan, menyiapkan draf, lalu menerima berkas bertanda tangan. Hasil pindai dokumen fisik masuk ke arsip bersama riwayat versinya. Tim bisa mencari dokumen dan memeriksa status masa berlakunya dari panel yang sama.',
    detail:
      'Laravel dan Filament menangani alur pengajuan serta pencarian. Berkas disimpan secara privat di penyimpanan yang kompatibel dengan S3. Menjelang akhir masa berlaku, penanggung jawab mendapat pengingat untuk menindaklanjuti dokumen terkait.',
    alt: 'Arsip perjanjian kerja sama dan pengingat masa berlaku di LMS',
    related: ['paraf', 'filament-document'],
  },
  unboxing: {
    lead: 'Desain ulang Unboxing.id membantu pembeli menyaring katalog perangkat, membandingkan spesifikasi, dan membagikan pilihan lewat tautan.',
    heading: 'Bisakah orang lain membuka hasil pencarian yang sama?',
    story:
      'Misalnya, kamu mencari ponsel dengan kapasitas penyimpanan tertentu dalam batas anggaran. Pilih kategori, rentang harga, RAM, dan penyimpanan, lalu urutkan dari harga terendah. Situs menyimpan pilihan filter di alamat halaman katalog.',
    detail:
      'Saat tautan dibuka oleh teman, ia bisa melanjutkan dari daftar yang sudah disaring. Dari sana, kalian bisa membandingkan produk dan melihat lokasi toko. Situs ini dibangun dengan React, React Router, dan Vite.',
    alt: 'Kartu produk ponsel, tablet, dan aksesori pada katalog Unboxing.id',
    related: ['oceanmall', 'desain-ui-ux'],
  },
  krsan: {
    lead: 'KRSan membantu mahasiswa Sistem Informasi yang melanjutkan studi dari D3 ke S1 menyusun simulasi KRS dan menemukan jadwal yang bentrok.',
    heading: 'Bagaimana mencoba beberapa pilihan kelas?',
    story:
      'Mulai dengan membuka jadwal dan daftar mata kuliah yang ditawarkan. Pilih semester serta konsentrasi, lalu periksa beban SKS, jam kuliah, dan ruang. Saat dua kelas berlangsung bersamaan, aplikasi memberi tanda agar pilihan bisa ditinjau kembali.',
    detail:
      'KRSan juga memeriksa apakah pilihan mata kuliah sesuai dengan konsentrasi. Dokumen PDF acuan bisa dibuka di aplikasi. Pilihan tersimpan di browser dan hasil simulasi dapat diekspor sebagai JSON untuk ditinjau sebelum mengisi KRS resmi.',
    alt: 'Simulasi jadwal perkuliahan dan jumlah SKS pilihan di KRSan',
    related: ['wecic', 'pengembangan-web'],
  },
  'filament-document': {
    lead: 'Filament Document menyediakan panel admin dan API untuk pengelolaan dokumen. Proyek Laravel ini memakai tema Mekaya untuk antarmuka Filament.',
    heading: 'Kapan memakai panel dan kapan memakai API?',
    story:
      'Admin yang bekerja langsung dengan dokumen memerlukan navigasi yang mudah dikenali. Aplikasi lain membutuhkan cara untuk terhubung ke sistem yang sama. Filament Document menyiapkan dua jalur tersebut dalam satu proyek.',
    detail:
      'Panel Filament menggunakan bilah samping, bilah atas, dan ikon khusus dari tema Mekaya. Admin mengatur pembuatan akun pengguna. Untuk pengembang yang ingin menghubungkan aplikasi lain, proyek ini menyediakan fondasi API dengan Laravel Sanctum.',
    alt: 'Folder berisi lembar kerja dan PDF untuk Filament Document',
    related: ['lms', 'filament-ai-assistant'],
  },
  'filament-ai-assistant': {
    lead: 'Filament AI Assistant adalah plugin Laravel untuk menghadirkan percakapan AI dan kartu usulan tindakan langsung di panel Filament.',
    heading: 'Bagaimana asisten menyampaikan usulan di panel?',
    story:
      'Bayangkan pengguna meminta ringkasan laporan bulanan saat sedang membuka panel kerja. Teks jawaban muncul bertahap dalam percakapan. Jika asisten mengusulkan tindakan, kartu terpisah memberi ruang bagi pengguna untuk membaca usulan itu.',
    detail:
      'Pengembang bisa memasang plugin pada panel Filament yang sudah ada. Integrasinya memakai Livewire dan menyediakan komponen untuk percakapan, pengelolaan kredit, dan koneksi ke alat melalui Model Context Protocol (MCP).',
    alt: 'Kolom percakapan Filament AI Assistant dengan contoh permintaan ringkasan laporan',
    related: ['filament-document', 'pengembangan-web'],
  },
  'wag-hub': {
    lead: 'WAG Hub menghubungkan beberapa aplikasi ke satu layanan WhatsApp. Tim dapat mengatur jalur pengiriman, memeriksa riwayat pesan, dan membuka kotak masuk.',
    heading: 'Bagaimana beberapa aplikasi berbagi layanan pesan?',
    story:
      'Aplikasi pemesanan mungkin perlu mengirim konfirmasi, sementara aplikasi arsip mengirim pengingat. Keduanya bisa memanggil API yang sama. WAG Hub meneruskan permintaan ke jalur pengiriman yang dipilih untuk masing-masing kebutuhan.',
    detail:
      'Pengaturan penyedia dan jalur cadangan dikelola di satu tempat. Saat pesan perlu ditelusuri, tim bisa memeriksa riwayat pengiriman di hub. Balasan yang masuk dapat dilihat melalui kotak masuk bersama.',
    alt: 'Diagram dua aplikasi yang terhubung ke WAG Hub untuk mengirim pesan WhatsApp',
    related: ['lms', 'pengembangan-web'],
  },
}
