// Helper: imgs("projects/dw", 3) -> ["/projects/dw/1.png", "/projects/dw/2.png", "/projects/dw/3.png"]
// Ganti angka sesuai jumlah gambar. Format lain: imgs("projects/dw", 3, "jpg")
const imgs = (dir, n, ext = "png") => Array.from({ length: n }, (_, i) => `/${dir}/${i + 1}.${ext}`);

export const profile = {
  name: "Vaskya Nabila Putri",
  title: "Data Analyst",
  roles: ["Data Analyst", "System Analyst", "Business Analyst"],
  // 6 label alat di sekitar fotomu (urutan: 3 kiri, 3 kanan)
  heroTools: ["SQL", "Python", "Power BI", "Tableau", "Excel", "PostgreSQL"],
  goal: "I use data to answer pricing and inventory questions, from predicting winning tender prices at PT BKI to building a stock allocation dashboard at PT Midi.",
  intro: "I studied Information Systems at Institut Teknologi Sepuluh Nopember (ITS) and work on predictive analytics and dashboard development.",
  about:
    "For my Information Systems thesis at ITS, I compared three models with PT BKI's own tender estimates. Today, as a Product Analyst Development Intern at PT Midi Utama Indonesia Tbk, I use Google Apps Script to automate stock allocation calculations for promotions.",
  status: "Open to work as a Data Analyst, System Analyst, or Business & Product Analyst.",
  email: "vaskyanabila2712@gmail.com",
  github: "https://github.com/pillnb",
  linkedin: "https://www.linkedin.com/in/vaskyanabila/",          // isi URL LinkedIn kalau ada, tombolnya muncul otomatis
  cv: "cv.pdf",
  location: "Tangerang, Banten, Indonesia",
};

export const stats = [
  { to: 2622, label: "tender records consolidated from monthly files", color: "var(--g)" },
  { to: 673, label: "records eligible for regression analysis", color: "var(--r)" },
  { to: 3, label: "regression models compared with BKI's estimates", color: "var(--y)" },
  { to: 214, label: "tenders in the 2026 validation set", color: "var(--b)" },
];

// Intro stickers: x,y are percentages; c is color (b/r/y/g); shape is border-radius.
export const stickers = [
  { id: "loc", label: "Tangerang", c: "b", x: 4, y: 8, rot: -5, shape: "999px", detail: "Based in Tangerang, Banten, Indonesia." },
  { id: "its", label: "ITS Surabaya", c: "g", x: 36, y: 5, rot: 4, shape: "22px", detail: "Information Systems graduate from Institut Teknologi Sepuluh Nopember." },
  { id: "seek", label: "Data Analyst", c: "y", x: 66, y: 10, rot: -3, shape: "999px", detail: "Currently seeking Data Analyst opportunities." },
  { id: "nodes", label: "NODES 2025 Speaker", c: "r", x: 8, y: 36, rot: 3, shape: "28px 999px 28px 999px", detail: "Presented an AI Engineering session at Neo4j NODES 2025 on a Dual LLM question-answering system with a knowledge graph." },
  { id: "midi", label: "PT Midi", c: "b", x: 42, y: 38, rot: -4, shape: "999px", detail: "I build a web dashboard in Google Apps Script to calculate and review extra stock for promotions across branches." },
  { id: "bki", label: "PT BKI", c: "g", x: 72, y: 40, rot: 5, shape: "22px", detail: "Built an internal system to move employee, CV, training, and assignment-letter workflows from Excel to a centralized web application." },
  { id: "pet", label: "Petsaurus CFO", c: "y", x: 6, y: 66, rot: -3, shape: "999px", detail: "Served as CFO and Business Strategist for a pet-care PWA funded through Indonesia's Student Creativity Program for Entrepreneurship (PKM-K)." },
  { id: "tools", label: "SQL, Python, Power BI", c: "r", x: 40, y: 68, rot: 3, shape: "999px 28px 999px 28px", detail: "Core tools for data analysis and visualization." },
  { id: "ta", label: "Tender Prediction", c: "b", x: 70, y: 70, rot: -4, shape: "999px", detail: "My thesis compared three regression models against PT BKI's estimates. The existing estimates had the lowest error on 214 validation cases." },
];

export const skills = [
  { group: "Data Analysis & Visualization", color: "var(--g)", items: ["SQL", "Python", "Predictive Analytics", "Regression Models", "LLMs", "Knowledge Graphs", "Power BI", "Tableau", "Microsoft Excel"] },
  { group: "System & Business Analysis", color: "var(--b)", items: ["System Analysis", "Gap Analysis", "Requirements Gathering", "UI/UX Research", "SDLC", "Business Process Modeling"] },
  { group: "Software Development", color: "var(--y)", items: ["Google Apps Script", "Next.js", "PostgreSQL", "Tailwind CSS", "Git", "Google Cloud (GCP)"] },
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
  { name: "Google Apps Script", color: "var(--y)" }, { name: "DBeaver", color: "var(--y)" }, { name: "GitHub", color: "var(--g)" },
];

const midiPhotos = imgs("experience/midi", 3);

export const projects = [
  { id: "ta", cat: "Data", title: "Predicting Winning Tender Prices", color: "var(--b)", tools: ["Regression", "SVR", "Random Forest", "Cross-validation"], images: imgs("projects/ta", 4),
    desc: "For my undergraduate thesis, I tested whether three regression models could predict winning prices more closely than PT BKI's own estimates.", links: [] },
  { id: "midi", cat: "Data", title: "Promotional Stock Allocation Dashboard", color: "var(--g)", tools: ["Google Apps Script", "Data Visualization", "Data Validation"], images: [midiPhotos[1], midiPhotos[2], midiPhotos[0]],
    desc: "I'm building a web dashboard at PT Midi Utama Indonesia Tbk to calculate additional stock for promotions and help teams review allocations by branch.", links: [] },
  { id: "dw", cat: "Data", title: "Data Warehouse & Power BI Dashboard", color: "var(--r)", tools: ["Excel", "Pentaho", "DBeaver", "Tableau", "Power BI"], images: imgs("projects/dw", 3),
    desc: "Processed open datasets using Pentaho ETL, transformed raw Excel files into structured tables in DBeaver, and built a public interactive Power BI dashboard.",
    links: [{ label: "View dashboard", href: "https://intip.in/DLHvaskya" }] },
  { id: "cls", cat: "Data", title: "Classification Modeling", color: "var(--b)", tools: ["Python", "Scikit-learn", "Pandas", "Matplotlib"], images: imgs("projects/cls", 3),
    desc: "Explored the data and compared Logistic Regression, Decision Tree, Random Forest, KNN, Naive Bayes, SVM, and BPNN. Selected the best-performing model based on ROC-AUC.", links: [] },
  { id: "fc", cat: "Data", title: "Forecasting Analysis", color: "var(--y)", tools: ["ARIMA", "Python", "Google Colab"], images: imgs("projects/fc", 3),
    desc: "Analyzed weather data using ARIMA and time-series methods to forecast temperature trends.", links: [] },
  { id: "bki", cat: "System", title: "PT BKI Internal System", color: "var(--g)", tools: ["Next.js", "PostgreSQL", "Prisma", "Tailwind CSS", "Figma"], images: imgs("projects/bki", 4),
    desc: "Built a full-stack system from the ground up to manage employee profiles, CVs, training records, and assignment letters. Manual Excel workflows are now handled through a centralized web application.", links: [] },
  { id: "sig", cat: "System", title: "System Review & IT Roadmap, Bappeda East Java", color: "var(--b)", tools: ["BPMN", "Gap Analysis", "SWOT", "Ward & Peppard"], images: imgs("projects/sig", 3),
    desc: "I identified gaps in the existing system, recommended improvements, documented seven SOPs in BPMN and developed a 2025–2030 IT roadmap.", links: [] },
  { id: "db", cat: "System", title: "Database Design & SQL", color: "var(--y)", tools: ["MySQL", "ERD", "SQL Server", "DBeaver"], images: imgs("projects/db", 3),
    desc: "Designed a normalized relational schema from business scenarios and managed AdventureWorks using stored procedures, functions, and triggers. Implemented online and offline purchases, vendor orders, automated restocking, and transactional calculations for totals, taxes, and shipping.", links: [] },
  { id: "kg", cat: "System", title: "AI Graph Engineering", color: "var(--r)", tools: ["Python", "Gemini AI", "Neo4j"], images: imgs("projects/kg", 3),
    desc: "Developed a Dual LLM question-answering system combining large language models with a knowledge graph. One LLM builds the graph structure; the other processes questions and retrieves answers from it. Presented at Neo4j NODES 2025.",
    links: [{ label: "View on GitHub", href: "https://github.com/pillnb" }] },
  { id: "neo", cat: "System", title: "Neo4j & SPARQL", color: "var(--g)", tools: ["Neo4j", "SPARQL"], images: imgs("projects/neo", 2),
    desc: "Visualized structured datasets through graph modeling, with interactive nodes and relationships for semantic data exploration.", links: [] },
  { id: "fr", cat: "Product", title: "Fridgeku UI/UX", color: "var(--y)", tools: ["Figma"], images: imgs("projects/fr", 4),
    desc: "Researched and designed a food inventory management app, including user needs analysis, interviews, low- to high-fidelity prototypes, and heuristic evaluation.",
    links: [{ label: "View prototype", href: "https://fridgeku.my.canva.site" }] },
  { id: "pet", cat: "Product", title: "Petsaurus", color: "var(--b)", tools: ["PWA", "PKM-K", "Business Strategy"], images: imgs("projects/pet", 3),
    desc: "A pet-care PWA featuring a 24/7 chatbot, teleconsultation, and educational resources. Served as CFO and Business Strategist; the project received funding through PKM-K.", links: [] },
  { id: "kc", cat: "Product", title: "KinderCare", color: "var(--r)", tools: ["Next.js", "TypeScript", "Prisma", "PostgreSQL", "Vercel"], images: imgs("projects/kc", 1, "jpg"),
    desc: "A PWA that helps parents provide age-appropriate sexual education for children through interactive content, communication tips, webinars, and AI personalization based on each family's profile.",
    links: [{ label: "Visit application", href: "https://kindercare.vercel.app" }] },
];

export const heroTopics = [
  {
    projectId: "ta", artifact: "Undergraduate thesis", color: "var(--b)",
    question: "Could machine learning improve PT BKI's tender estimates?",
    answer: "The original estimates had the lowest mean absolute percentage error on the 2026 validation set.",
    preview: "Predicting winning tender prices",
    pins: [
      { label: "Preparation", note: "673 of 2,622 records qualified for regression." },
      { label: "Comparison", note: "I tested linear regression, random forest and support vector regression." },
      { label: "Validation", note: "I evaluated the selected model on 214 tenders from January to May 2026." },
    ],
  },
  {
    projectId: "bki", artifact: "Internal System", color: "var(--y)",
    question: "Have you built an internal system?",
    answer: "During my internship at PT BKI, I built a centralized web application for employee profiles, CVs, training records, and assignment letters.",
    preview: "From Excel to a web application",
    pins: [
      { label: "Excel", note: "Employee profiles and documents were previously managed through manual Excel workflows." },
      { label: "Application", note: "Built a full-stack system with Next.js, Prisma, and PostgreSQL." },
      { label: "Records", note: "Centralized employee profiles, CVs, training records, and assignment letters." },
    ],
  },
  {
    projectId: "kg", artifact: "Knowledge Graph", color: "var(--g)",
    question: "Have you presented a project?",
    answer: "I presented an AI Engineering session at Neo4j NODES 2025 on a question-answering system that combines two LLMs with a knowledge graph.",
    preview: "AI Engineering session at NODES 2025",
    pins: [
      { label: "Dataset", note: "The system uses a raw fashion dataset as its source." },
      { label: "Graph", note: "The first LLM builds a knowledge graph from the dataset." },
      { label: "Answers", note: "The second LLM processes questions and retrieves answers from the graph." },
    ],
  },
  {
    projectId: "dw", artifact: "Dashboard", color: "var(--r)",
    question: "Have you built a dashboard?",
    answer: "For the Data Warehouse project, I processed public datasets with Pentaho and built an interactive Power BI dashboard.",
    preview: "From raw data to Power BI",
    pins: [
      { label: "Raw data", note: "The project began with open datasets in Excel format." },
      { label: "ETL", note: "Used Pentaho to transform raw data into structured tables." },
      { label: "Dashboard", note: "Published the results in a public Power BI dashboard." },
    ],
  },
];

export const caseStudies = [
  {
    id: "ta",
    problem: "Could a model predict the winning price of an inspection or certification tender more closely than PT BKI Balikpapan's own bid estimate?",
    role: "I consolidated 2,622 records from monthly Excel sheets. Only 673 qualified for regression, mostly because winning prices were missing. I tested linear regression, random forest and support vector regression (SVR), both with and without BKI's estimate.",
    result: "SVR performed best among the three models. On 214 validation tenders, the original estimate had a lower mean absolute percentage error (5.93%) than SVR (9.16%).",
    steps: ["Prepare historical bids", "Compare models with BKI's estimate", "Validate on January–May 2026 tenders"],
    takeaway: "BKI's estimate was the strongest predictor. I also built a separate rule-based web calculator for direct costs, indirect costs and profit. The model comparison covers one branch, so other branches would need their own validation.",
  },
  {
    id: "midi",
    problem: "How much additional stock should each branch receive for products on promotion?",
    role: "As a Product Analyst Development Intern at PT Midi Utama Indonesia Tbk, I translate inventory allocation rules into automated calculations using Google Apps Script.",
    result: "The web dashboard calculates additional stock and lets teams visualize, validate and review allocations across branches.",
    steps: ["Apply promotional stock rules", "Calculate additional inventory", "Review branch allocations"],
  },
  {
    id: "bki",
    result: "Replaced manual Excel workflows with a centralized web application",
    problem: "Employee profiles, CVs, training records, and assignment letters were previously managed through manual Excel workflows.",
    role: "As an IT System Analyst intern, I built a full-stack system to centralize these four functions.",
    flow: {
      before: ["Employee data", "Manual Excel management"],
      after: ["Employee data", "Centralized web application", "Profiles, CVs, training & assignment letters"],
      contribution: 1,
    },
  },
  {
    id: "sig",
    result: "I documented seven BPMN-based SOPs and developed a 2025–2030 IT roadmap.",
    problem: "Bappeda East Java needed to identify shortcomings in its information system and prioritize improvements.",
    role: "I reviewed the system, identified gaps in its workflows and recommended changes to address them.",
    steps: ["Review existing workflows", "Recommend system improvements", "Document SOPs and roadmap"],
  },
  {
    id: "dw",
    result: "Built a public Power BI dashboard that lets people explore open data from Excel files.",
    problem: "The raw Excel files needed a consistent structure before they could be used for reporting.",
    role: "I used Pentaho to transform the files, organized the data into tables in DBeaver and built the dashboard in Power BI.",
    steps: ["Raw Excel files", "Pentaho ETL", "Interactive Power BI dashboard"],
  },
  {
    id: "cls",
    problem: "Which of seven classifiers best separated the two classes across different decision thresholds?",
    role: "I explored the data in Python and compared logistic regression, decision tree, random forest, KNN, Naive Bayes, SVM and BPNN.",
    result: "I selected the model with the highest ROC-AUC, using the same ranking criterion for all seven candidates.",
    steps: ["Explore the dataset", "Compare seven classifiers", "Rank models by ROC-AUC"],
  },
  {
    id: "fc",
    problem: "What can past weather observations tell us about future temperature trends?",
    role: "I analyzed the temperature series in Python and used ARIMA to model how observations changed over time.",
    result: "The model produced a temperature forecast that could be compared with the historical trend.",
    steps: ["Review weather observations", "Model the series with ARIMA", "Forecast temperature trends"],
  },
  {
    id: "db",
    problem: "How can one database support online and offline purchases, vendor orders and stock replenishment?",
    role: "I designed a normalized schema and implemented stored procedures, functions and triggers in AdventureWorks.",
    result: "The database automated restocking and calculated order totals, taxes and shipping costs.",
    steps: ["Map transactions to entities", "Normalize tables", "Automate order and stock calculations"],
  },
  {
    id: "neo",
    problem: "How can someone follow connections between records in a structured dataset?",
    role: "I modeled records as nodes and their connections as relationships, using Neo4j and SPARQL to explore the data.",
    result: "The interactive graph lets users follow a relationship from one record to another and see how the records connect.",
    steps: ["Identify entities", "Model relationships", "Explore connected records"],
  },
  {
    id: "fr",
    problem: "What do people need from an app that helps them keep track of food at home?",
    role: "I interviewed users, translated their needs into low-fidelity screens and refined those designs in Figma.",
    result: "I produced a high-fidelity food inventory prototype and evaluated its usability against design heuristics.",
    steps: ["Interview users", "Prototype inventory screens", "Evaluate usability"],
  },
  {
    id: "kc",
    problem: "How can parents find age-appropriate ways to discuss sexual education with their children?",
    role: "I worked on a progressive web app that combines interactive learning materials, communication tips and webinars.",
    result: "KinderCare gives parents access to these resources and uses AI to personalize content based on each family's profile.",
    steps: ["Family profile", "Personalized learning materials", "Guidance for conversations"],
  },
];

export const featuredCases = caseStudies.filter(({ id }) => id === "ta" || id === "midi");

export const jobs = [
  { id: "midi", role: "Product Analyst Development Intern", org: "PT Midi Utama Indonesia Tbk", period: "Sep 2026 – Present", color: "var(--g)", images: midiPhotos,
    bullets: ["Build a web dashboard in Google Apps Script to calculate additional stock for promotional campaigns.", "Translate allocation rules into automated calculations and add visualizations and validation checks so teams can review stock by branch."],
    tools: ["Google Apps Script", "Dashboard Development", "Data Validation"] },
  { id: "bki", role: "IT System Analyst Intern", org: "PT Biro Klasifikasi Indonesia (Persero)", period: "Jul 2025 – Jan 2026", color: "var(--b)", images: imgs("experience/bki", 3),
    bullets: ["Built a full-stack system from the ground up for employee profiles, CVs, training records, and assignment letters.", "Replaced manual Excel workflows with a centralized web application."],
    tools: ["Next.js", "PostgreSQL", "Prisma", "Tailwind CSS", "Figma"] },
  { id: "bappeda", role: "Information Systems Research Assistant", org: "ITS · Bappeda East Java Project", period: "Feb – Jun 2025", color: "var(--r)", images: imgs("experience/bappeda", 3),
    bullets: ["Analyzed gaps in the existing system and recommended improvements.", "Documented seven workflows as BPMN-based SOPs and developed a 2025–2030 IT roadmap."],
    tools: ["BPMN", "SWOT", "Ward & Peppard"] },
  { id: "petsaurus", role: "Chief Financial Officer & Business Strategist", org: "Petsaurus (PKM-K)", period: "", color: "var(--y)", images: imgs("experience/petsaurus", 3),
    bullets: ["Developed business and financial strategies for a pet-care platform built as a PWA.", "The project received funding through PKM-K to expand access to animal healthcare services in Indonesia."],
    tools: ["Business Strategy", "PWA"] },
  { id: "nodes", role: "Speaker, AI Engineering Track", org: "Neo4j NODES 2025", period: "", color: "var(--g)", images: imgs("experience/nodes", 2),
    bullets: ["Presented a Dual LLM Q&A system that transforms a raw fashion dataset into an interactive knowledge graph using Neo4j and Google Gemini."],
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
  { id: "pkm", t: "Student Creativity Program 2024", s: "Ministry of Education, Culture, Research, and Technology", c: "var(--r)", img: "/certs/pkm.png" },
  { id: "s4hana", t: "Introduction to SAP S/4HANA with GBI 4.2", s: "SAP University Alliances", c: "var(--g)", img: "/certs/s4hana.png" },
];
