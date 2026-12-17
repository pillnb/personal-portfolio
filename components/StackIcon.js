import { siFigma, siGit, siGithub, siGooglecloud, siMysql, siNeo4j, siNextdotjs, siPostgresql, siPython, siTailwindcss, siTypescript } from "simple-icons";

// Logo resmi (dari simple-icons). Nama dengan alias supaya cocok dengan data.
const logos = {
  Git: siGit, GitHub: siGithub, Figma: siFigma, MySQL: siMysql, Neo4j: siNeo4j, TypeScript: siTypescript,
  "Google Cloud": siGooglecloud, "Google Cloud (GCP)": siGooglecloud, "Next.js": siNextdotjs,
  PostgreSQL: siPostgresql, Python: siPython, "Tailwind CSS": siTailwindcss,
};

// Ikon garis untuk alat yang tidak punya logo di simple-icons.
const symbols = {
  SQL: "M4 6c0-2 16-2 16 0s-16 2-16 0v12c0 2 16 2 16 0V6M4 12c0 2 16 2 16 0",
  "Power BI": "M4 20v-6h3v6zm6 0V9h3v11zm6 0V4h3v16z",
  Tableau: "M12 2v6M9 5h6m-3 4v6m-3-3h6m-3 4v6m-3-3h6M5 8v6m-3-3h6m11-2v6m-3-3h6",
  Excel: "M4 4h16v16H4zm7 0v16m0-11h9m-9 6h9M6 9l3 6m0-6-3 6",
  "Microsoft Excel": "M4 4h16v16H4zm7 0v16m0-11h9m-9 6h9M6 9l3 6m0-6-3 6",
};

// Selain itu dipakai monogram huruf.
const monograms = { Pandas: "Pd", "Scikit-learn": "Sk", Prisma: "Pr", Pentaho: "Pn", DBeaver: "Db" };

export default function StackIcon({ name }) {
  const logo = logos[name];
  const symbol = symbols[name];
  return (
    <svg className="pg-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {logo ? <path fill="currentColor" d={logo.path} />
        : symbol ? <path d={symbol} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        : <text className="pg-mono" x="12" y="12.6" textAnchor="middle" dominantBaseline="central" fill="currentColor">
            {monograms[name] ?? name.slice(0, 2)}
          </text>}
    </svg>
  );
}