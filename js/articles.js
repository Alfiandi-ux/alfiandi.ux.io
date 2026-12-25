/* =========================================================
   Data tulisan blog
   Semua konten artikel disimpan di sini agar mudah diubah.
   ========================================================= */
window.ARTICLES = [
  {
    slug: "liquid-glass",
    title: "Liquid glass, dan kenapa kita merindukan tekstur",
    category: "Desain",
    date: "12 November 2026",
    isoDate: "2026-11-12",
    readTime: "6 menit baca",
    image: "assets/images/blog-design.jpg",
    imageAlt: "Layar komputer menampilkan eksplorasi desain antarmuka",
    excerpt: "Ketika antarmuka kembali mencari materialitas — dan bagaimana melakukannya tanpa mengorbankan kejelasan.",
    body: `
      <p>Selama beberapa tahun, antarmuka digital berlomba menjadi paling datar. Ikon kehilangan bayangan, tombol kehilangan ketebalan, dan warna-warna lembut menggantikan tekstur. Semua terlihat bersih. Tapi di saat yang sama, banyak produk terasa seperti gambar yang bisa diklik — bukan benda yang bisa disentuh.</p>
      <p>Liquid glass adalah salah satu jawaban atas kerinduan itu. Ia mengembalikan materialitas ke layar: permukaan yang membiaskan cahaya, tepi yang menangkap kilau, dan lapisan yang terasa punya kedalaman. Namun seperti semua tren, ia mudah berubah dari elegan menjadi berlebihan.</p>

      <h2>Material tanpa material</h2>
      <p>Kaca di dunia nyata punya sifat yang jelas. Ia memantulkan cahaya, membiaskan objek di belakangnya, dan mengubah warna sesuai sudut pandang. Di layar, kita menirunya dengan beberapa alat yang terbatas: transparansi, blur, gradien, bayangan, dan border tipis.</p>
      <p>Kuncinya bukan membuat semuanya transparan. Kuncinya adalah menentukan apa yang boleh tembus pandang dan apa yang harus tetap terbaca. Sebuah panel navigasi bisa terasa seperti kaca karena latar belakangnya kabur, tetapi teks di dalamnya harus tetap punya kontras yang cukup.</p>

      <blockquote><p>Efek yang bagus tidak terasa seperti efek. Ia terasa seperti bahan.</p></blockquote>

      <h2>Tiga lapisan yang harus benar</h2>
      <p>Dalam praktiknya, saya membangun permukaan liquid glass dari tiga lapisan. Pertama, lapisan dasar yang memberikan warna dan transparansi. Kedua, lapisan blur yang memisahkan konten dari latar belakang. Ketiga, lapisan cahaya: border gradien, inner highlight, dan bayangan yang memberi ilusi ketebalan.</p>
      <p>Tanpa lapisan cahaya, panel hanya terlihat seperti kotak semi-transparan. Tanpa lapisan blur, teks tenggelam ke dalam gambar di belakangnya. Dan tanpa lapisan dasar yang tenang, semuanya berubah menjadi pelangi yang melelahkan.</p>

      <pre><code>.glass {
  background: linear-gradient(
    135deg,
    rgba(255, 255, 255, 0.09),
    rgba(255, 255, 255, 0.03)
  );
  border: 1px solid rgba(255, 255, 255, 0.14);
  -webkit-backdrop-filter: blur(26px) saturate(155%);
  backdrop-filter: blur(26px) saturate(155%);
  box-shadow:
    0 30px 80px rgba(0, 0, 0, 0.35),
    inset 0 1px 0 rgba(255, 255, 255, 0.18);
}</code></pre>

      <p>Kode di atas hanyalah titik awal. Nilai blur, saturasi, dan opasitas harus disesuaikan dengan latar belakang. Panel kaca di atas foto gelap membutuhkan resep yang berbeda dari panel di atas latar putih. Tidak ada angka ajaib yang berlaku untuk semua konteks.</p>

      <h2>Jebakan yang paling sering terjadi</h2>
      <p>Masalah pertama adalah kontras. Teks putih di atas kaca terang memang terlihat elegan di mockup, tetapi bisa hilang begitu berada di atas foto yang sibuk. Solusinya bukan menambah bayangan pada teks, melainkan mengatur ulang komposisi: gelapkan area di belakang teks, atau pindahkan panel ke tempat yang lebih tenang.</p>
      <p>Masalah kedua adalah performa. Blur pada area luas, terutama di perangkat mobile kelas menengah, bisa membuat scroll terasa berat. Batasi efek pada elemen yang memang perlu menonjol. Tidak semua kartu harus menjadi kaca.</p>
      <p>Masalah ketiga adalah hierarki. Ketika semua permukaan memantulkan cahaya, tidak ada lagi yang terasa penting. Beri satu atau dua elemen kesempatan untuk bersinar. Sisanya cukup menjadi latar yang tenang.</p>

      <h2>Kaca yang melayani isi</h2>
      <p>Tren akan terus berganti. Hari ini liquid glass, besok mungkin sesuatu yang sama sekali berbeda. Yang bertahan adalah prinsipnya: antarmuka yang baik terasa seperti benda yang punya berat, suhu, dan niat. Efek hanyalah cara untuk sampai ke sana.</p>
      <p>Jadi sebelum menambahkan blur berikutnya, tanyakan satu hal: apakah permukaan ini membantu orang memahami sesuatu, atau hanya membuat layar terlihat lebih mahal? Jika jawabannya yang kedua, mungkin yang dibutuhkan bukan kaca. Mungkin yang dibutuhkan adalah ruang.</p>
    `
  },
  {
    slug: "desain-yang-terasa",
    title: "Desain yang terasa: menambahkan jiwa pada antarmuka",
    category: "Proses",
    date: "28 Oktober 2026",
    isoDate: "2026-10-28",
    readTime: "8 menit baca",
    image: "assets/images/blog-code.jpg",
    imageAlt: "Laptop dengan kode di layar",
    excerpt: "Microinteraction, ritme, dan hal-hal kecil yang membuat produk terasa hadir — bukan sekadar berfungsi.",
    body: `
      <p>Ada produk yang bekerja dengan sempurna, tetapi tidak pernah saya ingat. Saya menutup tabnya dan lupa bahwa ia pernah ada. Ada juga produk yang secara fungsional biasa saja, tetapi membuat saya ingin kembali. Perbedaannya jarang terletak pada fitur. Biasanya terletak pada rasa.</p>
      <p>Rasa bukan sesuatu yang bisa ditambahkan di akhir proyek seperti lapisan cat. Ia muncul dari serangkaian keputusan kecil: seberapa cepat sesuatu bergerak, seberapa banyak ruang yang diberikan, dan bagaimana sebuah antarmuka merespons kesalahan.</p>

      <h2>Gerak adalah bahasa</h2>
      <p>Animasi yang baik bukan dekorasi. Ia menjelaskan hubungan. Ketika sebuah kartu membesar menjadi halaman detail, gerakan itu memberi tahu kita bahwa keduanya adalah benda yang sama. Ketika tombol sedikit turun saat ditekan, kita mendapat konfirmasi bahwa sentuhan kita sampai.</p>
      <p>Sebaliknya, animasi yang buruk membuat kita menunggu. Ia memperlambat sesuatu yang seharusnya terasa instan, atau menambahkan gerakan pada elemen yang tidak punya hubungan apa pun. Aturan sederhananya: gerak harus menjawab pertanyaan yang mungkin dimiliki pengguna, bukan menciptakan pertanyaan baru.</p>

      <blockquote><p>Kecepatan yang tepat sering kali lebih penting daripada easing yang sempurna.</p></blockquote>

      <h2>Ritme, bukan hanya kecepatan</h2>
      <p>Dalam musik, jeda sama pentingnya dengan nada. Dalam antarmuka, hal yang sama berlaku. Sebuah form yang terlalu rapat terasa menekan. Sebuah halaman dengan terlalu banyak ruang kosong terasa kosong. Desain yang terasa hidup punya ritme: bagian yang padat, bagian yang bernapas, lalu bagian yang memberi kejutan kecil.</p>
      <p>Saya sering memulai dengan membuat versi yang terlalu cepat, lalu memperlambatnya sedikit demi sedikit. Transisi 200ms terasa mekanis; 320ms terasa lebih manusiawi. Tentu angkanya berbeda di setiap konteks, tetapi proses mencobanya tidak bisa dilewati.</p>

      <h2>Detail yang tidak terlihat</h2>
      <p>Beberapa detail terbaik adalah detail yang tidak pernah disadari pengguna. Kursor yang berubah tepat sebelum tombol bisa diklik. Fokus yang berpindah dengan urutan logis saat menekan Tab. Pesan error yang tidak menyalahkan, tetapi menunjukkan langkah berikutnya.</p>
      <p>Detail-detail ini tidak akan muncul di screenshot portofolio. Tapi mereka adalah alasan sebuah produk terasa diperhatikan. Dan perhatian adalah bentuk empati yang paling murah sekaligus paling langka.</p>

      <h2>Mulai dari satu momen</h2>
      <p>Menambahkan jiwa pada antarmuka tidak harus dimulai dari redesign besar. Pilih satu momen: saat pertama kali membuka aplikasi, saat menyelesaikan sebuah tugas, atau saat tidak ada data sama sekali. Rancang momen itu dengan sengaja. Beri ia bahasa, ritme, dan kejutan kecil yang sesuai dengan karakter produk.</p>
      <p>Jika satu momen sudah terasa tepat, momen berikutnya akan lebih mudah. Desain yang terasa bukan hasil dari satu ide besar. Ia hasil dari banyak keputusan kecil yang saling mendukung.</p>
    `
  },
  {
    slug: "bandung-0530",
    title: "Bandung, 05.30",
    category: "Catatan",
    date: "09 Oktober 2026",
    isoDate: "2026-10-09",
    readTime: "4 menit baca",
    image: "assets/images/blog-bandung-morning.jpg",
    imageAlt: "Kota Bandung dan Gunung Tangkuban Perahu di pagi hari",
    excerpt: "Tentang pagi yang belum ramai, kopi yang terlalu panas, dan ide yang datang sebelum semua orang bangun.",
    body: `
      <p>Bandung jam setengah enam adalah kota yang berbeda. Jalanan masih longgar, lampu lalu lintas belum benar-benar dibutuhkan, dan udara punya suhu yang hanya bertahan sekitar empat puluh menit sebelum matahari mengambil alih.</p>
      <p>Saya biasanya keluar sebelum semua orang bangun. Bukan karena disiplin, tetapi karena satu hal sederhana: pada jam itu, tidak ada yang menunggu jawaban. Tidak ada pesan yang harus dibalas, tidak ada brief yang harus dipahami, tidak ada notifikasi yang mengaku penting.</p>

      <h2>Ritual kecil</h2>
      <p>Ada warung kopi kecil di dekat rumah yang buka pukul lima. Saya memesan americano, duduk di kursi paling dekat jendela, dan membuka buku catatan. Kadang saya menulis. Lebih sering saya hanya melihat orang lewat.</p>
      <p>Pagi bukan waktu untuk menghasilkan banyak hal. Pagi adalah waktu untuk menyiapkan kepala. Saya menulis satu atau dua kalimat, membuat daftar yang tidak selalu saya selesaikan, lalu pulang sebelum kota benar-benar mulai bergerak.</p>

      <blockquote><p>Pagi tidak perlu produktif. Ia hanya perlu tenang.</p></blockquote>

      <h2>Yang berubah ketika semua orang bangun</h2>
      <p>Pukul tujuh, kota berubah. Motor mulai memenuhi jalan, warung mengeluarkan meja tambahan, dan ponsel saya mulai bergetar. Tidak ada yang buruk dari semua itu. Tapi saya menyimpan satu aturan: pekerjaan pertama di hari itu tidak boleh berasal dari notifikasi.</p>
      <p>Aturan ini terdengar sepele, tetapi mengubah banyak hal. Ketika hari dimulai dengan sesuatu yang saya pilih sendiri, sisa hari terasa lebih punya arah. Ketika hari dimulai dengan sesuatu yang orang lain pilihkan, saya cenderung menghabiskan energi untuk bereaksi.</p>

      <h2>Tentang tinggal</h2>
      <p>Bandung bukan kota yang sempurna. Ia macet, berisik, dan kadang terlalu dingin di malam hari. Tapi ia punya ukuran yang manusiawi. Saya bisa bertemu teman tanpa merencanakan seminggu sebelumnya. Saya bisa menemukan tempat baru hanya dengan berjalan kaki.</p>
      <p>Delapan tahun bekerja dari kota ini mengajarkan saya bahwa tempat tidak harus sempurna untuk terasa seperti rumah. Ia hanya perlu memberi ruang untuk hal-hal kecil: pagi yang tenang, jalan yang bisa dihafal, dan manusia yang tidak terburu-buru.</p>
      <p>Jam 05.30, saya akan ada di kursi yang sama. Kopinya masih terlalu panas. Itu bagian yang paling saya suka.</p>
    `
  },
  {
    slug: "portofolio-yang-tumbuh",
    title: "Membangun portofolio yang tumbuh bersamamu",
    category: "Karier",
    date: "21 September 2026",
    isoDate: "2026-09-21",
    readTime: "7 menit baca",
    image: "assets/images/gallery-desk.jpg",
    imageAlt: "Seseorang bekerja di laptop di meja kayu",
    excerpt: "Portofolio bukan museum karya lama. Ia adalah taman yang perlu dirawat, dipangkas, dan sesekali ditanami hal baru.",
    body: `
      <p>Portofolio pertama saya adalah kumpulan gambar yang saya susun dalam satu malam. Isinya tujuh proyek, semuanya saya anggap penting. Tiga tahun kemudian, saya membuka lagi file itu dan menyadari sesuatu: portofolio saya lebih banyak bercerita tentang apa yang bisa saya buat, daripada bagaimana cara saya berpikir.</p>
      <p>Sejak itu, saya berhenti memperlakukan portofolio sebagai museum. Ia bukan tempat menyimpan semua karya yang pernah saya selesaikan. Ia adalah taman yang perlu dirawat, dipangkas, dan sesekali ditanami hal baru.</p>

      <h2>Mulai dari pertanyaan, bukan gambar</h2>
      <p>Kesalahan paling umum adalah memulai dari daftar proyek. Lebih baik mulai dari pertanyaan: apa yang ingin orang pahami tentang cara saya bekerja setelah menutup halaman ini? Jawabannya bisa tiga hal, tidak perlu sepuluh.</p>
      <p>Setelah pertanyaan itu jelas, barulah pilih karya yang mendukungnya. Satu proyek yang menunjukkan proses berpikir sering kali lebih kuat daripada lima proyek yang hanya menunjukkan hasil akhir.</p>

      <blockquote><p>Portofolio yang baik bukan yang paling banyak isinya. Ia yang paling jelas arahnya.</p></blockquote>

      <h2>Tulis tentang keputusan</h2>
      <p>Orang tidak datang ke portofolio untuk melihat gradient yang rapi. Mereka ingin tahu bagaimana kamu sampai pada keputusan itu. Mengapa tombolnya di kiri? Mengapa warnanya berubah? Apa yang kamu pelajari dari riset yang tidak berjalan sesuai rencana?</p>
      <p>Saya biasanya menulis tiga bagian untuk setiap proyek: konteks, keputusan, dan hasil. Konteks menjelaskan masalah. Keputusan menjelaskan pilihan dan alasan di baliknya. Hasil menjelaskan apa yang berubah, termasuk hal yang tidak berjalan sempurna.</p>

      <h2>Rawat, jangan hanya menambah</h2>
      <p>Setiap enam bulan, saya meluangkan satu sore untuk membuka portofolio dan menghapus sesuatu. Karya yang tidak lagi mewakili cara saya bekerja. Proyek yang hanya saya pertahankan karena terlihat keren. Kalimat yang saya tulis karena terdengar pintar.</p>
      <p>Penghapusan terasa seperti kehilangan, tetapi ia memberi ruang untuk hal yang lebih tepat. Portofolio yang terlalu penuh membuat orang sulit menemukan hal terbaik. Portofolio yang terkurasi memberi mereka alasan untuk mengingat.</p>

      <h2>Biarkan ia berubah</h2>
      <p>Portofolio tidak harus selesai. Justru lebih baik jika ia terasa hidup: ada tanggal pembaruan, ada catatan proses, ada karya yang masih setengah jadi. Ini memberi sinyal bahwa kamu terus bergerak, bukan berhenti di versi terbaikmu tiga tahun lalu.</p>
      <p>Pada akhirnya, portofolio adalah potret diri yang kita pilih untuk ditunjukkan. Pastikan potret itu jujur, punya arah, dan menyisakan ruang untuk versi dirimu yang berikutnya.</p>
    `
  }
];
