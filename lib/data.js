// Helper: imgs("projects/dw", 3) -> ["/projects/dw/1.png", "/projects/dw/2.png", "/projects/dw/3.png"]
// Ganti angka sesuai jumlah gambar. Format lain: imgs("projects/dw", 3, "jpg")
const imgs = (dir, n, ext = "png") => Array.from({ length: n }, (_, i) => `/${dir}/${i + 1}.${ext}`);

export const profile = {
  name: "Vaskya Nabila Putri",
  title: "Data, System & Business Analyst",
  roles: ["Data Analyst", "System Analyst", "Business Analyst"],
  // 6 label alat di sekitar fotomu (urutan: 3 kiri, 3 kanan)
  heroTools: ["SQL", "Python", "Power BI", "Tableau", "Next.js", "PostgreSQL"],
  goal: "Aku sedang mencari posisi Business Analyst atau System Analyst untuk menerjemahkan kebutuhan bisnis menjadi sistem dan keputusan berbasis data.",
  intro:
    "Lulusan Sistem Informasi ITS Surabaya. Aku merapikan data, memodelkan proses bisnis, dan menerjemahkan kebutuhan menjadi sistem yang bisa dipakai.",
  about:
    "Pengalamanku mulai dari menstandarkan tata kelola data spasial sebagai Research Assistant di Bappeda Jatim, sampai mendigitalkan alur kerja operasional sebagai IT System Analyst di PT BKI. Aku nyaman di business process modeling, system requirement engineering, dan data analytics dengan Python, SQL, dan Power BI. Sekarang aku mencari peluang di bidang Business Analyst dan System Analyst.",
  status: "Terbuka untuk peran Business Analyst & System Analyst",
  email: "vaskyanabila2712@gmail.com",
  phone: "+62 856 5202 2924",
  github: "https://github.com/pillnb",
  linkedin: "https://www.linkedin.com/in/vaskyanabila/",          // isi URL LinkedIn kalau ada, tombolnya muncul otomatis
  cv: "cv.pdf",
  location: "Tangerang, Banten, Indonesia",
};

export const stats = [
  { to: 37000, suffix: "+", label: "dataset tabular dievaluasi", color: "var(--g)" },
  { to: 300, suffix: "", label: "dataset geospasial dianalisis", color: "var(--r)" },
  { to: 7, suffix: "", label: "alur kerja data jadi SOP BPMN", color: "var(--y)" },
  { to: 2030, suffix: "", label: "roadmap TI 2025 sampai 2030", color: "var(--b)" },
];

// Stiker "Kenalan dulu": x,y dalam persen, c = warna (b/r/y/g), shape = border-radius
export const stickers = [
  { id: "loc", label: "Tangerang", c: "b", x: 4, y: 8, rot: -5, shape: "999px", detail: "Berbasis di Tangerang, Banten." },
  { id: "its", label: "ITS Surabaya", c: "g", x: 36, y: 5, rot: 4, shape: "22px", detail: "Lulusan Sistem Informasi, Institut Teknologi Sepuluh Nopember." },
  { id: "seek", label: "Mencari: BA & SA", c: "y", x: 66, y: 10, rot: -3, shape: "999px", detail: "Sedang mencari peluang sebagai Business Analyst atau System Analyst." },
  { id: "nodes", label: "Speaker NODES 25", c: "r", x: 8, y: 36, rot: 3, shape: "28px 999px 28px 999px", detail: "Membawakan sesi AI Engineering di Neo4j NODES 25 tentang sistem tanya jawab Dual LLM dan knowledge graph." },
  { id: "bappeda", label: "Bappeda Jatim", c: "b", x: 42, y: 38, rot: -4, shape: "999px", detail: "Mengevaluasi 37.000+ dataset tabular dan 300 dataset geospasial, lalu menyusun 7 SOP BPMN dan roadmap TI 2025 sampai 2030." },
  { id: "bki", label: "PT BKI", c: "g", x: 72, y: 40, rot: 5, shape: "22px", detail: "Membangun sistem internal dari nol yang memindahkan pengelolaan pegawai, CV, pelatihan, dan Surat Tugas dari Excel ke web." },
  { id: "pet", label: "CFO Petsaurus", c: "y", x: 6, y: 66, rot: -3, shape: "999px", detail: "Menjadi CFO dan Business Strategist untuk PWA layanan hewan peliharaan lewat skema pendanaan PKM-K." },
  { id: "tools", label: "SQL, Python, Power BI", c: "r", x: 40, y: 68, rot: 3, shape: "999px 28px 999px 28px", detail: "Tiga alat andalan untuk analisis dan visualisasi data." },
  { id: "bpm", label: "Requirement & BPMN", c: "b", x: 70, y: 70, rot: -4, shape: "999px", detail: "Terbiasa menggali kebutuhan sistem dan memodelkan proses bisnis jadi alur yang jelas." },
];

export const skills = [
  { group: "Data Analysis & Visualization", color: "var(--g)", items: ["SQL", "Python", "Regression Models", "LLMs", "Graph Knowledge", "Power BI", "Tableau", "Microsoft Excel"] },
  { group: "System & Business Analysis", color: "var(--b)", items: ["System Analysis", "Gap Analysis", "Requirement Gathering", "UI/UX Research", "SDLC", "Business Process Modelling"] },
  { group: "Software Development", color: "var(--y)", items: ["Next.js", "PostgreSQL", "Tailwind CSS", "Git", "Google Cloud (GCP)"] },
];

// Tech Stack Blast: 12 pertama tampil di arena, sisanya masuk satu per satu saat kotak diledakkan.
// color: var(--b) biru, var(--r) merah, var(--y) kuning, var(--g) hijau
export const techStack = [
  { name: "Python", color: "var(--b)" }, { name: "SQL", color: "var(--r)" }, { name: "Power BI", color: "var(--y)" },
  { name: "Tableau", color: "var(--g)" }, { name: "Excel", color: "var(--g)" }, { name: "Next.js", color: "var(--b)" },
  { name: "PostgreSQL", color: "var(--b)" }, { name: "Figma", color: "var(--r)" }, { name: "Neo4j", color: "var(--g)" },
  { name: "Git", color: "var(--r)" }, { name: "Tailwind CSS", color: "var(--b)" }, { name: "Google Cloud", color: "var(--y)" },
  { name: "Pandas", color: "var(--r)" }, { name: "Scikit-learn", color: "var(--y)" }, { name: "MySQL", color: "var(--b)" },
  { name: "TypeScript", color: "var(--b)" }, { name: "Prisma", color: "var(--g)" }, { name: "Pentaho", color: "var(--r)" },
  { name: "DBeaver", color: "var(--y)" }, { name: "GitHub", color: "var(--g)" },
];

export const projects = [
  { id: "dw", cat: "Data", title: "Data Warehouse", color: "var(--r)", tools: ["Excel", "Pentaho", "DBeaver", "Tableau", "Power BI"], images: imgs("projects/dw", 3),
    desc: "Mengambil dataset open data, membangun ETL lengkap dengan Pentaho, mengubah data Excel mentah jadi tabel terstruktur di DBeaver, lalu membuat dashboard interaktif Power BI untuk publik.",
    links: [{ label: "Buka dashboard", href: "https://intip.in/DLHvaskya" }] },
  { id: "cls", cat: "Data", title: "Classification Modelling", color: "var(--b)", tools: ["Python", "Scikit-learn", "Pandas", "Matplotlib"], images: imgs("projects/cls", 3),
    desc: "Eksplorasi data dan perbandingan Logistic Regression, Decision Tree, Random Forest, KNN, Naive Bayes, SVM, dan BPNN. Model terbaik dipilih berdasarkan ROC-AUC.", links: [] },
  { id: "fc", cat: "Data", title: "Forecasting Analysis", color: "var(--y)", tools: ["ARIMA", "Python", "Google Colab"], images: imgs("projects/fc", 3),
    desc: "Analisis data cuaca dengan ARIMA dan model time series untuk memprediksi tren suhu.", links: [] },
  { id: "bki", cat: "System", title: "Sistem Internal PT BKI", color: "var(--g)", tools: ["Next.js", "PostgreSQL", "Prisma", "Tailwind CSS", "Figma"], images: imgs("projects/bki", 4),
    desc: "Sistem full stack dari nol untuk mengelola profil pegawai, CV, catatan pelatihan, dan Surat Tugas. Alur manual di Excel kini jadi aplikasi web terpusat.", links: [] },
  { id: "sig", cat: "System", title: "Riset Tata Kelola Data, Bappeda Jatim", color: "var(--b)", tools: ["BPMN", "SWOT", "Ward & Peppard"], images: imgs("projects/sig", 3),
    desc: "Mengevaluasi 37.000+ dataset tabular dan 300 dataset geospasial untuk menemukan celah kualitas data dan bottleneck antarmuka. Menyusun 7 SOP berbasis BPMN dan roadmap TI 2025 sampai 2030, selaras dengan Satu Data Indonesia untuk revisi Pergub No. 23/2010.", links: [] },
  { id: "db", cat: "System", title: "Database Design & SQL", color: "var(--y)", tools: ["MySQL", "ERD", "SQL Server", "DBeaver"], images: imgs("projects/db", 3),
    desc: "Merancang skema relasional ternormalisasi dari skenario bisnis, lalu mengelola AdventureWorks dengan stored procedure, function, dan trigger: pembelian online/offline, order vendor, restock otomatis, serta perhitungan total, pajak, dan ongkir dengan transaksi.", links: [] },
  { id: "kg", cat: "System", title: "AI Graph Engineering", color: "var(--r)", tools: ["Python", "Gemini AI", "Neo4j"], images: imgs("projects/kg", 3),
    desc: "Sistem tanya jawab Dual LLM yang menggabungkan LLM dan knowledge graph. Satu LLM membangun struktur graf, satu lagi memproses pertanyaan dan mengambil jawaban dari graf. Dipresentasikan di Neo4j NODES 25.",
    links: [{ label: "GitHub", href: "https://github.com/pillnb" }] },
  { id: "neo", cat: "System", title: "Neo4j & SPARQL", color: "var(--g)", tools: ["Neo4j", "SPARQL"], images: imgs("projects/neo", 2),
    desc: "Visualisasi dataset terstruktur dengan graph modeling, lengkap dengan node dan relasi interaktif untuk eksplorasi data semantik.", links: [] },
  { id: "fr", cat: "Product", title: "Fridgeku UI/UX", color: "var(--y)", tools: ["Figma"], images: imgs("projects/fr", 4),
    desc: "Riset dan desain aplikasi pengelola bahan makanan: needfinding, wawancara pengguna, prototype Lo-Fi sampai Hi-Fi, dan evaluasi heuristik.",
    links: [{ label: "Lihat prototype", href: "https://fridgeku.my.canva.site" }] },
  { id: "pet", cat: "Product", title: "Petsaurus", color: "var(--b)", tools: ["PWA", "PKM-K", "Business Strategy"], images: imgs("projects/pet", 3),
    desc: "PWA layanan hewan peliharaan dengan chatbot 24/7, teleconsultation, dan materi edukasi. Perannya: CFO dan Business Strategist, dibiayai skema PKM-K.", links: [] },
  { id: "kc", cat: "Product", title: "KinderCare", color: "var(--r)", tools: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "Vercel"], images: imgs("projects/kc", 3),
    desc: "PWA yang membantu orang tua memberi pendidikan seksual sesuai usia untuk anak, dengan konten interaktif, tips komunikasi, webinar, dan personalisasi AI sesuai profil keluarga.",
    links: [{ label: "Buka aplikasi", href: "https://kindercare.vercel.app" }] },
];

export const heroTopics = [
  {
    projectId: "sig", artifact: "BPMN", color: "var(--b)",
    question: "Pernah bikin SOP?",
    answer: "Di Bappeda Jatim, aku mengevaluasi kualitas data dan membantu menstandarkan tujuh alur pengelolaan data menjadi SOP berbasis BPMN.",
    preview: "7 SOP berbasis BPMN",
    pins: [
      { label: "Evaluasi", note: "Aku mengevaluasi 37.000+ dataset tabular dan 300 dataset geospasial." },
      { label: "Pemetaan", note: "Aku mengidentifikasi celah kualitas data dan hambatan pada antarmuka pengelolaan." },
      { label: "SOP", note: "Tujuh alur pengelolaan data distandarkan menjadi SOP berbasis BPMN." },
    ],
  },
  {
    projectId: "bki", artifact: "Sistem Internal", color: "var(--y)",
    question: "Pernah bikin sistem internal?",
    answer: "Saat magang di PT BKI, aku membangun aplikasi web terpusat untuk profil pegawai, CV, pelatihan, dan Surat Tugas.",
    preview: "Excel jadi aplikasi web",
    pins: [
      { label: "Excel", note: "Profil pegawai dan dokumen sebelumnya dikelola lewat alur manual di Excel." },
      { label: "Aplikasi", note: "Aku membangun sistem full stack dengan Next.js, Prisma, dan PostgreSQL." },
      { label: "Dokumen", note: "Aplikasi memusatkan profil, CV, catatan pelatihan, dan Surat Tugas." },
    ],
  },
  {
    projectId: "kg", artifact: "Knowledge Graph", color: "var(--g)",
    question: "Pernah presentasi proyek?",
    answer: "Aku membawakan sesi AI Engineering di Neo4j NODES 25 tentang sistem tanya jawab yang menggabungkan dua LLM dan knowledge graph.",
    preview: "Sesi AI Engineering di NODES 25",
    pins: [
      { label: "Dataset", note: "Sistem menggunakan dataset fashion mentah sebagai sumber data." },
      { label: "Graf", note: "LLM pertama membangun struktur knowledge graph dari dataset." },
      { label: "Jawaban", note: "LLM kedua memproses pertanyaan dan mengambil jawaban dari graf." },
    ],
  },
  {
    projectId: "dw", artifact: "Dashboard", color: "var(--r)",
    question: "Pernah bikin dashboard?",
    answer: "Di proyek Data Warehouse, aku mengolah dataset publik dengan Pentaho dan membuat dashboard interaktif di Power BI.",
    preview: "Dari data mentah ke Power BI",
    pins: [
      { label: "Data mentah", note: "Proyek dimulai dari dataset terbuka dalam format Excel." },
      { label: "ETL", note: "Aku memakai Pentaho untuk mengubah data mentah menjadi tabel terstruktur." },
      { label: "Dashboard", note: "Hasilnya berupa dashboard Power BI yang bisa dibuka publik." },
    ],
  },
];

export const featuredCases = [
  {
    id: "bki",
    result: "Alur kerja Excel jadi aplikasi web terpusat",
    problem: "Profil pegawai, CV, pelatihan, dan Surat Tugas sebelumnya dikelola lewat alur manual di Excel.",
    role: "Sebagai IT System Analyst intern, aku membangun sistem full stack untuk memusatkan empat kebutuhan tersebut.",
    flow: {
      before: ["Data pegawai", "Pengelolaan manual di Excel"],
      after: ["Data pegawai", "Aplikasi web terpusat", "Profil, CV, pelatihan & Surat Tugas"],
      contribution: 1,
    },
  },
  {
    id: "sig",
    result: "7 alur pengelolaan data distandarkan jadi SOP BPMN",
    problem: "Bappeda Jatim perlu mengidentifikasi celah kualitas data dan hambatan pada antarmuka pengelolaannya.",
    role: "Sebagai Research Assistant, aku mengevaluasi 37.000+ dataset tabular dan 300 dataset geospasial serta menyusun roadmap TI 2025–2030.",
    steps: ["Evaluasi dataset", "Pemetaan proses", "7 SOP berbasis BPMN"],
  },
];

export const jobs = [
  { id: "bki", role: "IT System Analyst (Internship)", org: "PT Biro Klasifikasi Indonesia (Persero)", period: "", color: "var(--b)", images: imgs("experience/bki", 3),
    bullets: ["Membangun sistem full stack dari nol untuk profil pegawai, CV, pelatihan, dan Surat Tugas.", "Memindahkan alur manual di Excel menjadi aplikasi web terpusat."],
    tools: ["Next.js", "PostgreSQL", "Prisma", "Tailwind CSS", "Figma"] },
  { id: "bappeda", role: "Information System Research Assistant", org: "Bappeda Jawa Timur", period: "", color: "var(--r)", images: imgs("experience/bappeda", 3),
    bullets: ["Mengevaluasi 37.000+ dataset tabular dan 300 dataset geospasial untuk menemukan celah kualitas data.", "Menstandarkan 7 alur kerja manajemen data menjadi SOP berbasis BPMN.", "Menyusun roadmap TI 2025 sampai 2030 dengan SWOT dan metode Ward & Peppard, selaras dengan Satu Data Indonesia."],
    tools: ["BPMN", "SWOT", "Ward & Peppard"] },
  { id: "petsaurus", role: "Chief Financial Officer & Business Strategist", org: "Petsaurus (PKM-K)", period: "", color: "var(--y)", images: imgs("experience/petsaurus", 3),
    bullets: ["Menyusun strategi bisnis dan keuangan untuk platform layanan hewan peliharaan berbasis PWA.", "Program didanai skema PKM-K untuk memperluas akses layanan kesehatan hewan di Indonesia."],
    tools: ["Business Strategy", "PWA"] },
  { id: "nodes", role: "Speaker, AI Engineering Track", org: "Neo4j NODES 25", period: "", color: "var(--g)", images: imgs("experience/nodes", 2),
    bullets: ["Mempresentasikan sistem Dual LLM Q&A yang mengubah dataset fashion mentah menjadi knowledge graph interaktif dengan Neo4j dan Google Gemini."],
    tools: ["Python", "Gemini AI", "Neo4j"] },
];

export const certs = [
  { id: "datacamp-da", t: "Associate Data Analyst", s: "DataCamp", c: "var(--g)", img: "/certs/datacamp-da.png" },
  { id: "datacamp-de", t: "Associate Data Engineer", s: "DataCamp", c: "var(--b)", img: "/certs/datacamp-de.png" },
  { id: "bigquery", t: "Perform Predictive Data Analysis in BigQuery", s: "Google Cloud, Intermediate", c: "var(--y)", img: "/certs/bigquery.png" },
  { id: "vision", t: "Analyze Images with the Cloud Vision API", s: "Google Cloud", c: "var(--r)", img: "/certs/vision.png" },
  { id: "nlp", t: "Analyze Sentiment with Natural Language API", s: "Google Cloud", c: "var(--g)", img: "/certs/nlp.png" },
  { id: "speech", t: "Analyze Speech & Language with Google APIs", s: "Google Cloud", c: "var(--b)", img: "/certs/speech.png" },
  { id: "sap-ads", t: "ASEAN Data Science Explorers 2024", s: "SAP & ASEAN Foundation", c: "var(--y)", img: "/certs/sap-ads.png" },
  { id: "pkm", t: "Program Kreativitas Mahasiswa 2024", s: "Kemendikbudristek", c: "var(--r)", img: "/certs/pkm.png" },
  { id: "s4hana", t: "Introduction to SAP S/4HANA with GBI 4.2", s: "SAP University Alliances", c: "var(--g)", img: "/certs/s4hana.png" },
];