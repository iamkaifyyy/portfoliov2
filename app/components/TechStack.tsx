import Image from "next/image";
import { type ComponentType } from "react";
import {
  LuBadgeCheck,
  LuCpu,
  LuDatabase,
  LuFileCode2,
  LuGlobe,
  LuLayers,
  LuRainbow,
  LuShieldCheck,
  LuTerminal,
  LuWrench,
  LuZap,
} from "react-icons/lu";
import {
  SiCplusplus,
  SiCss,
  SiDocker,
  SiExpress,
  SiFastapi,
  SiGit,
  SiGithubactions,
  SiHtml5,
  SiIpfs,
  SiJavascript,
  SiJsonwebtokens,
  SiLinux,
  SiMongodb,
  SiNextdotjs,
  SiNodedotjs,
  SiPostgresql,
  SiPostman,
  SiPython,
  SiReact,
  SiRender,
  SiRust,
  SiSolana,
  SiSolidity,
  SiSupabase,
  SiTailwindcss,
  SiTypescript,
  SiVercel,
} from "react-icons/si";

type IconComponent = ComponentType<{
  className?: string;
  strokeWidth?: number;
}>;

type StackItem = {
  name: string;
  icon: IconComponent;
  color: string;
};

type StackGroup = {
  title: string;
  zhTitle: string;
  icon: IconComponent;
  items: StackItem[];
};

const STACK_GROUPS: StackGroup[] = [
  {
    title: "Languages",
    zhTitle: "程式語言",
    icon: LuTerminal,
    items: [
      {
        name: "JavaScript",
        icon: SiJavascript,
        color: "text-[#CA8A04] dark:text-[#F7DF1E]",
      },
      { name: "TypeScript", icon: SiTypescript, color: "text-[#3178C6]" },
      {
        name: "Python",
        icon: SiPython,
        color: "text-[#3776AB] dark:text-[#4B8BBE]",
      },
      {
        name: "C++",
        icon: SiCplusplus,
        color: "text-[#00599C] dark:text-[#3B82C4]",
      },
      {
        name: "SQL",
        icon: LuDatabase,
        color: "text-[#336791] dark:text-[#60A5FA]",
      },
      {
        name: "Solidity",
        icon: SiSolidity,
        color: "text-neutral-800 dark:text-neutral-200",
      },
      {
        name: "Rust",
        icon: SiRust,
        color: "text-[#B7410E] dark:text-[#F97316]",
      },
    ],
  },
  {
    title: "Frontend",
    zhTitle: "前端",
    icon: LuLayers,
    items: [
      {
        name: "React.js",
        icon: SiReact,
        color: "text-[#087EA4] dark:text-[#61DAFB]",
      },
      {
        name: "Next.js",
        icon: SiNextdotjs,
        color: "text-neutral-900 dark:text-white",
      },
      { name: "HTML5", icon: SiHtml5, color: "text-[#E34F26]" },
      {
        name: "CSS3",
        icon: SiCss,
        color: "text-[#663399] dark:text-[#A855F7]",
      },
      { name: "Tailwind CSS", icon: SiTailwindcss, color: "text-[#06B6D4]" },
      {
        name: "RainbowKit",
        icon: LuRainbow,
        color: "text-[#E84393] dark:text-[#F472B6]",
      },
    ],
  },
  {
    title: "Backend",
    zhTitle: "後端",
    icon: LuCpu,
    items: [
      {
        name: "Node.js",
        icon: SiNodedotjs,
        color: "text-[#339933] dark:text-[#5FA04E]",
      },
      {
        name: "Express.js",
        icon: SiExpress,
        color: "text-neutral-900 dark:text-white",
      },
      {
        name: "FastAPI",
        icon: SiFastapi,
        color: "text-[#009688] dark:text-[#14B8A6]",
      },
      {
        name: "REST APIs",
        icon: LuGlobe,
        color: "text-[#0284C7] dark:text-[#38BDF8]",
      },
      {
        name: "WebSocket",
        icon: LuZap,
        color: "text-[#D97706] dark:text-[#FBBF24]",
      },
      { name: "JWT", icon: SiJsonwebtokens, color: "text-[#D63AFF]" },
      {
        name: "RBAC",
        icon: LuShieldCheck,
        color: "text-[#059669] dark:text-[#34D399]",
      },
    ],
  },
  {
    title: "Web3 & Databases",
    zhTitle: "數據庫",
    icon: LuDatabase,
    items: [
      {
        name: "Solana",
        icon: SiSolana,
        color: "text-[#9945FF] dark:text-[#14F195]",
      },
      {
        name: "Smart Contracts",
        icon: LuFileCode2,
        color: "text-[#4F46E5] dark:text-[#818CF8]",
      },
      {
        name: "On-chain Attestation",
        icon: LuBadgeCheck,
        color: "text-[#0D9488] dark:text-[#2DD4BF]",
      },
      {
        name: "IPFS",
        icon: SiIpfs,
        color: "text-[#0F766E] dark:text-[#65C2CB]",
      },
      {
        name: "PostgreSQL",
        icon: SiPostgresql,
        color: "text-[#4169E1] dark:text-[#60A5FA]",
      },
      { name: "MongoDB", icon: SiMongodb, color: "text-[#47A248]" },
      {
        name: "Supabase",
        icon: SiSupabase,
        color: "text-[#249361] dark:text-[#3ECF8E]",
      },
    ],
  },
  {
    title: "DevOps & Tools",
    zhTitle: "工具",
    icon: LuWrench,
    items: [
      { name: "Docker", icon: SiDocker, color: "text-[#2496ED]" },
      { name: "Git", icon: SiGit, color: "text-[#F05032]" },
      { name: "GitHub Actions", icon: SiGithubactions, color: "text-[#2088FF]" },
      {
        name: "Linux",
        icon: SiLinux,
        color: "text-neutral-800 dark:text-neutral-200",
      },
      {
        name: "Vercel",
        icon: SiVercel,
        color: "text-neutral-900 dark:text-white",
      },
      {
        name: "Render",
        icon: SiRender,
        color: "text-neutral-900 dark:text-white",
      },
      { name: "Postman", icon: SiPostman, color: "text-[#FF6C37]" },
    ],
  },
];

export default function TechStack() {
  return (
    <section id="stacks" aria-label="Stacks" className="mt-8 scroll-mt-20">
      <h2 className="mb-6 inline-flex items-baseline gap-2 font-serif text-2xl font-normal tracking-tight text-foreground">
        <span>Stacks</span>
        <span
          lang="zh-HK"
          className="ynz-neon-hover cursor-default text-[0.78em]"
        >
          技術棧
        </span>
      </h2>

      <div className="relative space-y-6">
        <span
          aria-hidden="true"
          className="font-handwritten pointer-events-none absolute -top-9 -right-[142px] hidden rotate-[8deg] select-none text-center text-2xl leading-[1.02] font-semibold tracking-wide text-neutral-500 lg:block xl:-right-[162px] xl:text-[28px] dark:text-neutral-400"
        >
          tech stack
          <br />
          i&apos;ve learned
        </span>

        <Image
          src="/loop-arrow.png"
          alt=""
          width={76}
          height={76}
          aria-hidden="true"
          className="pointer-events-none absolute top-4 -right-[74px] hidden h-[68px] w-[68px] rotate-[12deg] select-none opacity-65 lg:block xl:-right-[84px] xl:h-[76px] xl:w-[76px] dark:invert"
        />

        {STACK_GROUPS.map(({ title, zhTitle, icon: Icon, items }) => (
          <div key={title}>
            <h3 className="inline-flex items-center gap-2 font-sans text-[15px] font-medium tracking-tight text-foreground">
              <span>{title}</span>
              <span
                lang="zh-HK"
                className="ynz-neon-hover cursor-default text-[13px] font-normal"
              >
                {zhTitle}
              </span>
              <Icon
                className="h-4 w-4 text-neutral-400 dark:text-neutral-500"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </h3>
            <ul className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-neutral-600 dark:text-neutral-400">
              {items.map(({ name, icon: ItemIcon, color }) => (
                <li
                  key={name}
                  className="inline-flex items-center gap-1.5 transition-colors hover:text-foreground"
                >
                  <ItemIcon
                    className={`h-3.5 w-3.5 shrink-0 ${color}`}
                    aria-hidden="true"
                  />
                  <span>{name}</span>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
