import { Dither } from "@/components/ui/dither";
import type { Metadata } from "next";
import Link from "next/link";
import { LuArrowLeft, LuArrowRight, LuArrowUpRight } from "react-icons/lu";
import Header from "../components/Header";
import { ALL_PROJECTS } from "../components/projects-data";

export const metadata: Metadata = {
  title: "Experience — Kaify Dev",
  description:
    "Detailed engineering experience, technical competencies, education, and flagship AI, full-stack, and Web3 builds by Kaify.",
};

type TimelineEntry = {
  role: string;
  org: string;
  location: string;
  status: string;
  highlights: string[];
  keywords: string[];
};

const EXPERIENCE_DETAILS: TimelineEntry[] = [
  {
    role: "AI Engineer",
    org: "Amigo India",
    location: "India",
    status: "Jul 2026 – Aug 2026",
    highlights: [
      "Engineering applied machine learning and generative AI workflows integrating LLM APIs into production-ready Python and FastAPI backend services.",
      "Designing structured prompt pipelines, API orchestration layers, and scalable asynchronous processing patterns using Redis and BullMQ.",
      "Collaborating with cross-functional engineering peers to evaluate model outputs, tighten API reliability, and ship iterative AI product releases.",
    ],
    keywords: ["Python", "FastAPI", "GenAI", "LLM APIs", "Redis", "BullMQ"],
  },
  {
    role: "Software Development Engineer (SDE) Intern",
    org: "RevLabz Solutions",
    location: "India",
    status: "Previously",
    highlights: [
      "Developed full-stack web application features using TypeScript, React, Next.js, Node.js, and Express.js following clean component and API architecture.",
      "Implemented RESTful API integrations, authentication/authorization flows (JWT, RBAC), and responsive UI interfaces optimized across desktop and mobile viewports.",
      "Contributed to debugging, code reviews, Git-based CI workflows, and end-to-end feature delivery across development and staging environments.",
    ],
    keywords: [
      "TypeScript",
      "React",
      "Next.js",
      "Node.js",
      "Express.js",
      "REST APIs",
      "JWT",
      "RBAC",
    ],
  },
  {
    role: "Technical Head",
    org: "SMS Lucknow",
    location: "Lucknow, India",
    status: "Leadership",
    highlights: [
      "Directing technical initiatives, engineering workshops, and developer community programs across the college engineering department.",
      "Mentoring student developers on full-stack web development, AI/ML fundamentals, Git/GitHub version control, and hackathon execution.",
      "Coordinating end-to-end technical infrastructure, event tooling, and project showcases for campus developer activities.",
    ],
    keywords: ["Leadership", "Mentorship", "Full-Stack", "AI/ML", "Git"],
  },
  {
    role: "Blockchain Ambassador & Community Member",
    org: "Stellar India · Lucknow DAO",
    location: "Lucknow, India",
    status: "Community",
    highlights: [
      "Representing the Stellar India ecosystem by driving developer onboarding, Web3 education, and ecosystem collaboration across local builders.",
      "Actively contributing as a Lucknow DAO member focused on decentralized applications, smart contracts, and Solana/EVM/Stellar tooling.",
      "Connecting student and indie developers with hands-on blockchain resources, hackathons, and open-source contribution pathways.",
    ],
    keywords: ["Stellar", "Web3", "Solana", "EVM", "Smart Contracts", "DAO"],
  },
  {
    role: "Growth Engineer",
    org: "ynzstudio",
    location: "Independent",
    status: "Ongoing",
    highlights: [
      "Driving growth engineering, end-to-end product architecture, UI/UX engineering, backend APIs, and Vercel/Render deployments for web, AI, and Web3 products at ynzstudio.",
      "Shipping full-lifecycle builds using Next.js, TypeScript, Tailwind CSS, Node.js, PostgreSQL, Supabase, MongoDB, and Docker.",
      "Managing continuous integration (GitHub Actions), automated typechecking/linting, performance optimization, and responsive design systems.",
    ],
    keywords: [
      "Next.js",
      "Tailwind CSS",
      "PostgreSQL",
      "Supabase",
      "Docker",
      "CI/CD",
    ],
  },
];

type CompetencyGroup = {
  label: string;
  skills: string;
};

const COMPETENCIES: CompetencyGroup[] = [
  {
    label: "Languages",
    skills: "TypeScript, JavaScript, Python, C++, SQL, Solidity, Rust",
  },
  {
    label: "AI & Backend",
    skills:
      "FastAPI, Node.js, Express.js, LLM APIs, Generative AI, REST APIs, WebSocket, Socket.io, Redis, BullMQ, JWT, RBAC",
  },
  {
    label: "Frontend",
    skills: "Next.js, React.js, Tailwind CSS, HTML5, CSS3, RainbowKit",
  },
  {
    label: "Web3 & Databases",
    skills:
      "Solana, Anchor, Smart Contracts, On-chain Attestation, IPFS, PostgreSQL, MongoDB, Supabase",
  },
  {
    label: "DevOps & Tooling",
    skills: "Docker, Git, GitHub Actions, Linux, Vercel, Render, Postman",
  },
];

type BuildHighlight = {
  name: string;
  category: string;
  summary: string;
  url?: string;
};

const NOTABLE_BUILDS: BuildHighlight[] = [
  {
    name: "NodeStudio",
    category: "AI · In Development",
    summary:
      "Visual AI workflow builder enabling node-based orchestration of LLM pipelines and automated agent tasks.",
  },
  {
    name: "Lumina (luminaDeFi)",
    category: "Web3 · Solana / DeFi",
    summary:
      "Decentralised prediction market DEX (Trench Bets on Virtuals.io) built with a high-responsiveness TypeScript trading interface.",
    url: "https://lumina-de-fi.vercel.app",
  },
  {
    name: "Relayboard",
    category: "AI Agents · Collaboration",
    summary:
      "Kanban coordination board designed for both autonomous AI agents and human collaborators to track tasks and execution state.",
  },
  {
    name: "RepHood",
    category: "AI · Trust Infrastructure",
    summary:
      "AI agent reputation engine evaluating autonomous agent reliability and interaction signals.",
  },
  {
    name: "Odyssey",
    category: "Web3 · 3-Chain Wallet",
    summary:
      "BIP39-compliant non-custodial crypto wallet supporting BTC, SOL, and ETH public/private key derivation in TypeScript.",
    url: "https://odyssey-1yjh.vercel.app",
  },
  {
    name: "RescueNet",
    category: "Full-Stack · Real-Time",
    summary:
      "Real-time crisis coordination dashboard rendering live USGS seismic alerts on a 3D globe backed by Express and PostgreSQL.",
    url: "https://rescue-net-pi.vercel.app",
  },
];

const QUICK_FACTS = [
  { value: `${ALL_PROJECTS.length}`, label: "Documented builds" },
  { value: "5", label: "Roles & initiatives" },
  { value: "35+", label: "Core technologies" },
  { value: "3", label: "Chains in Odyssey (BTC/SOL/ETH)" },
];

export default function ExperiencePage() {
  return (
    <main className="relative min-h-screen overflow-x-clip bg-background px-4 py-5 text-foreground sm:p-6">
      <div className="ynz-ascii-arch pointer-events-none absolute inset-x-0 top-0 h-[145px] overflow-hidden sm:h-[185px]">
        <Dither
          pattern="horizon"
          flip
          colors={[
            "var(--dither-low)",
            "var(--dither-mid)",
            "var(--dither-high)",
          ]}
          className="[--dither-high:#4c1d95] [--dither-low:#c4b5fd] [--dither-mid:#7c3aed] opacity-100 dark:[--dither-high:#ede9fe] dark:[--dither-low:#2e1065] dark:[--dither-mid:#8b5cf6]"
        />
      </div>

      <Header />

      <section className="relative z-10 mx-auto mt-16 max-w-2xl pb-28 sm:mt-24">
        <Link
          href="/"
          className="ynz-link group inline-flex items-center gap-1.5 text-sm text-neutral-500 transition-colors hover:text-foreground dark:text-neutral-400 dark:hover:text-white"
        >
          <LuArrowLeft
            className="h-4 w-4 transition-transform duration-200 group-hover:-translate-x-0.5"
            aria-hidden="true"
          />
          <span>Back home</span>
        </Link>

        <header className="mt-6">
          <h1 className="inline-flex flex-wrap items-baseline gap-x-2.5 gap-y-1 font-serif text-[32px] font-normal leading-none tracking-tight text-foreground sm:text-[42px]">
            <span>What I&apos;ve done</span>
            <span
              lang="zh-HK"
              className="ynz-neon-hover cursor-default text-[0.72em]"
            >
              經歷一覽
            </span>
          </h1>
          <p className="mt-3 text-[15px] leading-relaxed text-neutral-600 dark:text-neutral-400">
            Final-year <strong className="font-medium text-foreground">B.Tech CSE (AI/ML)</strong>{" "}
            engineer specializing in{" "}
            <strong className="font-medium text-foreground">
              Full-Stack Web Engineering, Generative AI, and Web3 (Solana &amp; EVM)
            </strong>
            . Experienced shipping end-to-end production systems across TypeScript, Next.js,
            Python/FastAPI, Node.js, Solidity, Rust/Anchor, Redis, BullMQ, and Docker.
          </p>

          <dl className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {QUICK_FACTS.map(({ value, label }) => (
              <div
                key={label}
                className="rounded-xl border border-neutral-200/80 bg-neutral-50/60 px-3.5 py-3 dark:border-neutral-800/80 dark:bg-neutral-950/60"
              >
                <dt className="text-[11px] leading-snug text-neutral-500 dark:text-neutral-400">
                  {label}
                </dt>
                <dd className="mt-1 font-serif text-2xl font-normal leading-none text-foreground">
                  {value}
                </dd>
              </div>
            ))}
          </dl>
        </header>

        <hr className="mt-8 border-black/15 dark:border-white/30" />

        <section aria-label="Professional Experience" className="mt-8">
          <h2 className="mb-5 inline-flex items-baseline gap-2 font-serif text-2xl font-normal tracking-tight text-foreground">
            <span>Experience</span>
            <span
              lang="zh-HK"
              className="ynz-neon-hover cursor-default text-[0.78em]"
            >
              經歷
            </span>
          </h2>

          <ol className="space-y-4">
            {EXPERIENCE_DETAILS.map(
              ({ role, org, location, status, highlights, keywords }) => (
                <li key={`${role}-${org}`}>
                  <article className="rounded-xl border border-neutral-200/80 bg-neutral-50/60 p-4 sm:p-5 dark:border-neutral-800/80 dark:bg-neutral-950/60">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <h3 className="font-sans text-[15px] font-semibold tracking-tight text-foreground sm:text-base">
                        {role}
                        <span className="mx-1.5 font-normal text-neutral-400 dark:text-neutral-600">
                          ·
                        </span>
                        <span className="font-normal text-neutral-600 dark:text-neutral-400">
                          {org}
                        </span>
                      </h3>
                      <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                        {status} · {location}
                      </span>
                    </div>

                    <ul className="mt-3 list-disc space-y-1.5 pl-4 text-[13.5px] leading-relaxed text-neutral-600 marker:text-neutral-400 dark:text-neutral-400 dark:marker:text-neutral-600">
                      {highlights.map((bullet) => (
                        <li key={bullet}>{bullet}</li>
                      ))}
                    </ul>

                    <p className="mt-3.5 text-[11.5px] font-medium tracking-wide text-neutral-500 dark:text-neutral-400">
                      Keywords:{" "}
                      <span className="font-normal text-neutral-700 dark:text-neutral-300">
                        {keywords.join(" · ")}
                      </span>
                    </p>
                  </article>
                </li>
              )
            )}
          </ol>
        </section>

        <hr className="mt-10 border-black/15 dark:border-white/30" />

        <section aria-label="Core Technical Competencies" className="mt-8">
          <h2 className="mb-4 inline-flex items-baseline gap-2 font-serif text-2xl font-normal tracking-tight text-foreground">
            <span>Core competencies</span>
            <span
              lang="zh-HK"
              className="ynz-neon-hover cursor-default text-[0.78em]"
            >
              技術能力
            </span>
          </h2>

          <div className="space-y-2.5 rounded-xl border border-neutral-200/80 bg-neutral-50/60 p-4 sm:p-5 dark:border-neutral-800/80 dark:bg-neutral-950/60">
            {COMPETENCIES.map(({ label, skills }) => (
              <p
                key={label}
                className="text-[13.5px] leading-relaxed text-neutral-600 dark:text-neutral-400"
              >
                <strong className="font-semibold text-foreground">
                  {label}:
                </strong>{" "}
                {skills}
              </p>
            ))}
          </div>
        </section>

        <hr className="mt-10 border-black/15 dark:border-white/30" />

        <section aria-label="Education" className="mt-8">
          <h2 className="mb-4 inline-flex items-baseline gap-2 font-serif text-2xl font-normal tracking-tight text-foreground">
            <span>Education</span>
            <span
              lang="zh-HK"
              className="ynz-neon-hover cursor-default text-[0.78em]"
            >
              學歷
            </span>
          </h2>

          <div className="rounded-xl border border-neutral-200/80 bg-neutral-50/60 p-4 sm:p-5 dark:border-neutral-800/80 dark:bg-neutral-950/60">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <h3 className="font-sans text-[15px] font-semibold tracking-tight text-foreground sm:text-base">
                Bachelor of Technology (B.Tech), Computer Science &amp; Engineering (AI/ML)
              </h3>
              <span className="text-xs font-medium text-neutral-500 dark:text-neutral-400">
                Final year
              </span>
            </div>
            <p className="mt-1 text-[13.5px] text-neutral-600 dark:text-neutral-400">
              SMS Lucknow — Dr. A.P.J. Abdul Kalam Technical University (AKTU)
            </p>
            <p className="mt-2.5 text-[12.5px] leading-relaxed text-neutral-500 dark:text-neutral-400">
              <strong className="font-medium text-neutral-700 dark:text-neutral-300">
                Focus areas:
              </strong>{" "}
              Artificial Intelligence, Machine Learning, Generative AI, Data Structures &amp;
              Algorithms, Database Management Systems, Operating Systems, Computer Networks
            </p>
          </div>
        </section>

        <hr className="mt-10 border-black/15 dark:border-white/30" />

        <section aria-label="Notable Builds" className="mt-8">
          <div className="mb-4 flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="inline-flex items-baseline gap-2 font-serif text-2xl font-normal tracking-tight text-foreground">
              <span>Notable builds</span>
              <span
                lang="zh-HK"
                className="ynz-neon-hover cursor-default text-[0.78em]"
              >
                重點項目
              </span>
            </h2>
            <Link
              href="/projects"
              className="ynz-link group inline-flex items-center gap-1 text-xs text-neutral-500 transition-colors hover:text-foreground dark:text-neutral-400 dark:hover:text-white"
            >
              View all {ALL_PROJECTS.length} projects
              <LuArrowRight
                className="h-3 w-3 transition-transform duration-200 group-hover:translate-x-0.5"
                aria-hidden="true"
              />
            </Link>
          </div>

          <ul className="space-y-3">
            {NOTABLE_BUILDS.map(({ name, category, summary, url }) => (
              <li
                key={name}
                className="rounded-xl border border-neutral-200/80 bg-neutral-50/60 p-4 dark:border-neutral-800/80 dark:bg-neutral-950/60"
              >
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <div className="flex flex-wrap items-baseline gap-2">
                    <h3 className="font-sans text-[15px] font-semibold tracking-tight text-foreground">
                      {name}
                    </h3>
                    <span className="text-[11.5px] font-medium text-neutral-500 dark:text-neutral-400">
                      {category}
                    </span>
                  </div>
                  {url && (
                    <a
                      href={url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="ynz-link inline-flex items-center gap-0.5 text-xs font-medium text-emerald-700 hover:opacity-80 dark:text-emerald-400"
                    >
                      Live
                      <LuArrowUpRight className="h-3 w-3" aria-hidden="true" />
                    </a>
                  )}
                </div>
                <p className="mt-1.5 text-[13.5px] leading-relaxed text-neutral-600 dark:text-neutral-400">
                  {summary}
                </p>
              </li>
            ))}
          </ul>
        </section>
      </section>

      <div className="ynz-dither-arch-bottom pointer-events-none absolute inset-x-0 bottom-0 h-[160px] overflow-hidden sm:h-[210px]">
        <Dither
          pattern="horizon"
          colors={[
            "var(--dither-low)",
            "var(--dither-mid)",
            "var(--dither-high)",
          ]}
          className="[--dither-high:#4c1d95] [--dither-low:#c4b5fd] [--dither-mid:#7c3aed] opacity-100 dark:[--dither-high:#ede9fe] dark:[--dither-low:#2e1065] dark:[--dither-mid:#8b5cf6]"
        />
      </div>
    </main>
  );
}
