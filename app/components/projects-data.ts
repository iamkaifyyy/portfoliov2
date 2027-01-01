import { type ComponentType } from "react";
import {
  LuBot,
  LuCloudSun,
  LuKeyRound,
  LuLayers,
  LuTerminal,
  LuZap,
} from "react-icons/lu";
import {
  SiEthereum,
  SiExpress,
  SiGooglegemini,
  SiHtml5,
  SiJavascript,
  SiNextdotjs,
  SiNodedotjs,
  SiNpm,
  SiOllama,
  SiPostgresql,
  SiReact,
  SiRust,
  SiSolidity,
  SiTailwindcss,
  SiTypescript,
} from "react-icons/si";

export type TagMeta = {
  icon: ComponentType<{ className?: string }>;
  className: string;
};

export const TAG_META: Record<string, TagMeta> = {
  TypeScript: { icon: SiTypescript, className: "text-[#3178C6]" },
  JavaScript: {
    icon: SiJavascript,
    className: "text-[#CA8A04] dark:text-[#F7DF1E]",
  },
  Solidity: {
    icon: SiSolidity,
    className: "text-neutral-800 dark:text-neutral-200",
  },
  Rust: { icon: SiRust, className: "text-[#B7410E] dark:text-[#F97316]" },
  HTML: { icon: SiHtml5, className: "text-[#E34F26]" },
  "Next.js": {
    icon: SiNextdotjs,
    className: "text-neutral-900 dark:text-white",
  },
  React: { icon: SiReact, className: "text-[#087EA4] dark:text-[#61DAFB]" },
  "Tailwind CSS": { icon: SiTailwindcss, className: "text-[#06B6D4]" },
  "Node.js": {
    icon: SiNodedotjs,
    className: "text-[#339933] dark:text-[#5FA04E]",
  },
  Express: { icon: SiExpress, className: "text-neutral-900 dark:text-white" },
  PostgreSQL: { icon: SiPostgresql, className: "text-[#4169E1]" },
  "Gemini AI": { icon: SiGooglegemini, className: "text-[#8E75B2]" },
  Ollama: { icon: SiOllama, className: "text-neutral-900 dark:text-white" },
  npm: { icon: SiNpm, className: "text-[#CB3837]" },
  Web3: { icon: SiEthereum, className: "text-[#627EEA]" },
  DeFi: { icon: SiEthereum, className: "text-[#627EEA]" },
  "AI Agent": { icon: LuBot, className: "text-emerald-500" },
  WebSocket: { icon: LuZap, className: "text-amber-500" },
  "Full-Stack": { icon: LuLayers, className: "text-amber-500" },
  BIP39: { icon: LuKeyRound, className: "text-amber-500" },
  Weather: { icon: LuCloudSun, className: "text-sky-500" },
  CLI: { icon: LuTerminal, className: "text-neutral-600 dark:text-neutral-300" },
};

export type Project = {
  title: string;
  description: string;
  tags: string[];
  github: string;
  live?: string;
};

export const FEATURED_PROJECTS: Project[] = [
  {
    title: "luminaDeFi",
    description:
      "Decentralised exchange for Trench Bets on Virtuals.io with a fast trading interface.",
    tags: ["TypeScript", "Web3", "DeFi"],
    github: "https://github.com/iamkaifyyy/luminaDeFi",
    live: "https://lumina-de-fi.vercel.app",
  },
  {
    title: "atlas",
    description:
      "No-code AI autonomous agent that executes orders directly on crypto markets.",
    tags: ["Solidity", "AI Agent", "Web3"],
    github: "https://github.com/iamkaifyyy/atlas",
  },
  {
    title: "RescueNet",
    description:
      "Real-time crisis coordination platform visualizing live USGS alerts on a 3D globe.",
    tags: ["TypeScript", "Express", "PostgreSQL"],
    github: "https://github.com/iamkaifyyy/RescueNet",
    live: "https://rescue-net-pi.vercel.app",
  },
  {
    title: "Taaleem",
    description:
      "Learning platform with live classrooms, interactive whiteboards, recorded lectures, and assignments.",
    tags: ["TypeScript", "Full-Stack"],
    github: "https://github.com/iamkaifyyy/Taaleem",
    live: "https://taaleem-one.vercel.app",
  },
  {
    title: "Odyssey",
    description:
      "Web3 BIP39 wallet for BTC, SOL, and ETH supporting public & private key generation.",
    tags: ["TypeScript", "Web3", "BIP39"],
    github: "https://github.com/iamkaifyyy/Odyssey",
    live: "https://odyssey-1yjh.vercel.app",
  },
  {
    title: "CLI-sh",
    description:
      "Custom CLI shell for system commands, Git repo syncing, and AI-powered commands via Gemini.",
    tags: ["TypeScript", "CLI", "Gemini AI"],
    github: "https://github.com/iamkaifyyy/CLI-sh",
  },
];

export const MORE_PROJECTS: Project[] = [
  {
    title: "unnatisetu",
    description:
      "AI-enabled scholarship and fellowship management platform built for the Ministry of Tribal Affairs, Government of India.",
    tags: ["TypeScript", "Full-Stack", "AI Agent"],
    github: "https://github.com/iamkaifyyy/unnatisetu",
    live: "https://unnatisetu.vercel.app",
  },
  {
    title: "relayChatWS",
    description:
      "Real-time chat app with multiple rooms, live messaging, typing indicators, and online presence over WebSockets.",
    tags: ["JavaScript", "React", "Node.js", "WebSocket"],
    github: "https://github.com/iamkaifyyy/relayChatWS",
  },
  {
    title: "onewave-trade",
    description:
      "Real-time trading simulator featuring live prices, interactive charts, and custom watchlists.",
    tags: ["Next.js", "TypeScript", "Tailwind CSS"],
    github: "https://github.com/iamkaifyyy/onewave-trade",
  },
  {
    title: "onewave-trade-fe",
    description:
      "Frontend client for OneWave Trade connected to a live Express API deployed on Render.",
    tags: ["Next.js", "TypeScript", "Express"],
    github: "https://github.com/iamkaifyyy/onewave-trade-fe",
    live: "https://onewave-trade-fe.vercel.app",
  },
  {
    title: "ollama-friday",
    description:
      "Local, offline AI coding assistant running directly on your machine with Ollama, React, and TypeScript.",
    tags: ["TypeScript", "React", "Ollama"],
    github: "https://github.com/iamkaifyyy/ollama-friday",
  },
  {
    title: "slaughter",
    description:
      "Lightweight npm CLI package for quickly inspecting and killing processes occupying local ports.",
    tags: ["JavaScript", "npm", "CLI"],
    github: "https://github.com/iamkaifyyy/slaughter",
  },
  {
    title: "WeatherMETRIC",
    description:
      "Minimalist weather dashboard with a flat UI, subtle borders, and refined typography.",
    tags: ["HTML", "Weather"],
    github: "https://github.com/iamkaifyyy/WeatherMETRIC",
  },
  {
    title: "Climent",
    description:
      "Fast, ad-free weather app delivering real-time temperatures, humidity, and wind speeds.",
    tags: ["TypeScript", "Weather"],
    github: "https://github.com/iamkaifyyy/Climent",
  },
  {
    title: "TrustLab",
    description:
      "Pharmaceutical and laboratory directory listing website deployed on Vercel.",
    tags: ["JavaScript", "Full-Stack"],
    github: "https://github.com/iamkaifyyy/TrustLab",
    live: "https://trust-lab-xi.vercel.app",
  },
  {
    title: "pre-req-vault",
    description:
      "Rust-based vault implementation exploring safe systems and on-chain programming patterns.",
    tags: ["Rust"],
    github: "https://github.com/iamkaifyyy/pre-req-vault",
  },
];

export const ALL_PROJECTS: Project[] = [
  ...FEATURED_PROJECTS,
  ...MORE_PROJECTS,
];
