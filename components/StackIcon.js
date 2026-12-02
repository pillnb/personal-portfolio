import { siGit, siGooglecloud, siNextdotjs, siPostgresql, siPython, siTailwindcss } from "simple-icons";

const logos = {
  Git: siGit, "Google Cloud (GCP)": siGooglecloud, "Next.js": siNextdotjs,
  PostgreSQL: siPostgresql, Python: siPython, "Tailwind CSS": siTailwindcss,
};

const symbols = {
  SQL: "M4 6c0-2 16-2 16 0s-16 2-16 0v12c0 2 16 2 16 0V6M4 12c0 2 16 2 16 0",
  "Regression Models": "M4 4v16h16M7 16 18 6M8 11h.1M13 16h.1M16 9h.1",
  LLMs: "M4 5h16v11H9l-5 4zM8 10h.1m4 0h.1m4 0h.1",
  "Graph Knowledge": "M11 6 6 17m7-11 5 11M7 18h10M12 2a2 2 0 1 0 0 4 2 2 0 0 0 0-4ZM5 16a2 2 0 1 0 0 4 2 2 0 0 0 0-4Zm14 0a2 2 0 1 0 0 4 2 2 0 0 0 0-4Z",
  "Power BI": "M4 20v-6h3v6zm6 0V9h3v11zm6 0V4h3v16z",
  Tableau: "M12 2v6M9 5h6m-3 4v6m-3-3h6m-3 4v6m-3-3h6M5 8v6m-3-3h6m11-2v6m-3-3h6",
  "Microsoft Excel": "M4 4h16v16H4zm7 0v16m0-11h9m-9 6h9M6 9l3 6m0-6-3 6",
  "System Analysis": "M3 4h12v8H3zM6 15h6m-3-3v3m8-1a3 3 0 1 0 0 6 3 3 0 0 0 0-6zm2 5 3 3",
  "Gap Analysis": "M3 5h7v14H3zm11 0h7v14h-7M8 12h8m-3-3 3 3-3 3",
  "Requirement Gathering": "M8 4H5v17h14V4h-3M8 2h8v5H8zm0 10 2 2 4-4m-6 8h8",
  "UI/UX Research": "M3 4h18v14H3zm0 4h18M8 13h4m4 2 3 6 1-3 3-1z",
  SDLC: "M19 10a7 7 0 0 0-12-4L4 9m0-5v5h5m-4 5a7 7 0 0 0 12 4l3-3m0 5v-5h-5",
  "Business Process Modelling": "M8 3h8v5H8zm4 5v4m-6 3v-3h12v3m-15 0h6v6H3zm12 0h6v6h-6z",
};

export default function StackIcon({ name }) {
  const logo = logos[name];
  return (
    <svg className="pg-icon" viewBox="0 0 24 24" aria-hidden="true" focusable="false">
      {logo ? <path fill="currentColor" d={logo.path} /> : (
        <path d={symbols[name] ?? symbols["System Analysis"]} fill="none" stroke="currentColor"
          strokeWidth="1.65" strokeLinecap="round" strokeLinejoin="round" />
      )}
    </svg>
  );
}
