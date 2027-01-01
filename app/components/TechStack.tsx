import { type ComponentType } from "react";
import {
  LuCpu,
  LuDatabase,
  LuLayers,
  LuTerminal,
  LuWrench,
} from "react-icons/lu";

type StackGroup = {
  title: string;
  icon: ComponentType<{ className?: string; strokeWidth?: number }>;
  items: string;
};

const STACK_GROUPS: StackGroup[] = [
  {
    title: "Languages",
    icon: LuTerminal,
    items: "JavaScript, TypeScript, Python, C++, SQL, Solidity, Rust",
  },
  {
    title: "Frontend",
    icon: LuLayers,
    items: "React.js, Next.js, HTML5, CSS3, Tailwind CSS, RainbowKit",
  },
  {
    title: "Backend",
    icon: LuCpu,
    items: "Node.js, Express.js, FastAPI, REST APIs, WebSocket, JWT, RBAC",
  },
  {
    title: "Web3 & Databases",
    icon: LuDatabase,
    items:
      "Solana, Smart Contracts, On-chain Attestation, IPFS, PostgreSQL, MongoDB, Supabase",
  },
  {
    title: "DevOps & Tools",
    icon: LuWrench,
    items: "Docker, Git, GitHub Actions, Linux, Vercel, Render, Postman",
  },
];

export default function TechStack() {
  return (
    <section aria-label="Stacks" className="mt-8">
      <h2 className="mb-6 font-serif text-2xl font-normal tracking-tight text-foreground">
        Stacks
      </h2>

      <div className="space-y-6">
        {STACK_GROUPS.map(({ title, icon: Icon, items }) => (
          <div key={title}>
            <h3 className="inline-flex items-center gap-2 font-sans text-[15px] font-medium tracking-tight text-foreground">
              <span>{title}</span>
              <Icon
                className="h-4 w-4 text-neutral-400 dark:text-neutral-500"
                strokeWidth={1.75}
                aria-hidden="true"
              />
            </h3>
            <p className="mt-1 text-sm leading-relaxed text-neutral-600 dark:text-neutral-400">
              {items}
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}
