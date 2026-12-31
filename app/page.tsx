import Image from "next/image";
import { LuArrowUpRight } from "react-icons/lu";
import GitHubContributions from "./components/GitHubContributions";
import GradientASCII from "./components/GradientASCII";
import Header from "./components/Header";
import NeonName from "./components/NeonName";
import RotatingRole from "./components/RotatingRole";
import SecretAgentSprite from "./components/SecretAgentSprite";
import {
  GitHubLogo,
  GmailLogo,
  LinkedInLogo,
  ResumeLogo,
  XLogo,
} from "./components/SocialIcons";
import VisitorCount from "./components/VisitorCount";

const SOCIAL_LINKS = [
  {
    label: "GitHub",
    href: "https://www.github.com/iamkaifyyy",
    icon: GitHubLogo,
    iconClass: "h-5 w-5 shrink-0 text-[#181717] dark:text-white",
    accent: "currentColor",
  },
  {
    label: "X",
    href: "https://www.x.com/iamkaifyyy",
    icon: XLogo,
    iconClass: "h-[18px] w-[18px] shrink-0 text-black dark:text-white",
    accent: "currentColor",
  },
  {
    label: "LinkedIn",
    href: "https://www.linkedin.com/in/iamkaifyyy",
    icon: LinkedInLogo,
    iconClass: "h-5 w-5 shrink-0",
    accent: "#0A66C2",
  },
  {
    label: "Gmail",
    href: "mailto:mkaifm728@gmail.com",
    icon: GmailLogo,
    iconClass: "h-5 w-5 shrink-0",
    accent: "#EA4335",
  },
  {
    label: "Resume",
    href: "/resume.pdf",
    icon: ResumeLogo,
    iconClass: "h-5 w-5 shrink-0",
    accent: "#4285F4",
  },
];

export default function Home() {
  return (
    <main className="relative min-h-screen overflow-x-clip bg-background px-4 py-5 text-foreground sm:p-6">
      <div className="ynz-ascii-arch pointer-events-none absolute inset-x-0 top-0 h-[125px] sm:h-[165px]">
        <GradientASCII
          colors={["#1e3fd8", "#38bdf8", "#a5d8ff", "#f6f8ff"]}
          shape="horizon"
          characters=" =+xX0S8#@"
          cellSize={18}
          density={0.8}
          glyphOpacity={0.65}
          glow={0.2}
          depthOfField={0}
          flicker={0.2}
          softness={0.5}
          scale={1}
          flow={0.5}
          speed={1}
          gradientOpacity={0.68}
          grain={0.08}
          variation={0}
          mouseInteraction
          scrambleRadius={0.1}
          clickEffect="wave"
          intro
          lightMode={false}
        />
      </div>

      <Header />

      <section className="relative z-10 mx-auto mt-20 max-w-2xl pb-32 sm:mt-32 sm:pb-28 lg:mt-36">
        <div className="flex items-center gap-3.5 sm:gap-5">
          <div className="relative shrink-0">
            <a
              href="mailto:mkaifm728@gmail.com"
              className="ynz-link font-handwritten absolute -top-6 -left-[112px] hidden -rotate-12 whitespace-nowrap text-[22px] font-semibold tracking-wide text-neutral-500 transition-colors hover:text-foreground lg:block dark:text-neutral-400 dark:hover:text-white"
            >
              HIRE ME
            </a>

            <Image
              src="/loop-arrow.png"
              alt=""
              width={56}
              height={56}
              aria-hidden="true"
              className="pointer-events-none absolute top-1/2 -left-[66px] hidden h-14 w-14 -translate-y-[38%] rotate-[12deg] scale-x-[-1] select-none opacity-65 lg:block dark:invert"
            />

            <div
              tabIndex={0}
              role="img"
              aria-label="Kaify profile photo — hover or tap to flip"
              className="ynz-flip-card ynz-link h-20 w-20 shrink-0 [perspective:1000px] focus-visible:outline-none sm:h-[104px] sm:w-[104px]"
            >
              <div className="ynz-flip-inner">
                <div className="ynz-flip-face overflow-hidden rounded-2xl border-2 border-black bg-neutral-100 dark:bg-neutral-900">
                  <Image
                    src="/avatar.jpg"
                    alt="Kaify"
                    fill
                    priority
                    sizes="(min-width: 640px) 104px, 80px"
                    className="object-cover object-[center_45%]"
                  />
                </div>

                {/* Swap /avatar-back.jpg for /avatar-back.gif once you place the animated .gif in public/ */}
                <div className="ynz-flip-face ynz-flip-back overflow-hidden rounded-2xl border-2 border-black bg-neutral-100 dark:bg-neutral-900">
                  <Image
                    src="/avatar-back.jpg"
                    alt="Kaify hover artwork"
                    fill
                    unoptimized
                    sizes="(min-width: 640px) 104px, 80px"
                    className="object-cover"
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="flex flex-wrap items-center gap-x-2 gap-y-1 font-serif text-[32px] font-normal leading-none tracking-tight text-foreground sm:text-[42px]">
              <span>Kaify</span>
              <svg
                viewBox="0 0 22 22"
                aria-label="Verified"
                role="img"
                className="h-5 w-5 shrink-0 translate-y-[1px] sm:h-[22px] sm:w-[22px]"
              >
                <path
                  fill="#1D9BF0"
                  d="M20.396 11c-.018-.646-.215-1.275-.57-1.816-.354-.54-.852-.972-1.438-1.246.223-.607.27-1.264.14-1.897-.131-.634-.437-1.218-.882-1.687-.47-.445-1.053-.75-1.687-.882-.633-.13-1.29-.083-1.897.14-.273-.587-.704-1.086-1.245-1.44S11.647 1.62 11 1.604c-.646.017-1.273.213-1.813.568s-.969.854-1.24 1.44c-.608-.223-1.267-.272-1.902-.14-.635.13-1.22.436-1.69.882-.445.47-.749 1.055-.878 1.688-.13.633-.08 1.29.144 1.896-.587.274-1.087.705-1.443 1.245-.356.54-.555 1.17-.574 1.817.02.647.218 1.276.574 1.817.356.54.856.972 1.443 1.245-.224.606-.274 1.263-.144 1.896.13.634.433 1.218.877 1.688.47.443 1.054.747 1.687.878.633.132 1.29.084 1.897-.136.274.586.705 1.084 1.246 1.439.54.354 1.17.551 1.816.569.647-.016 1.276-.213 1.817-.567s.972-.854 1.245-1.44c.604.239 1.266.296 1.903.164.636-.132 1.22-.447 1.68-.907.46-.46.776-1.044.908-1.681s.075-1.299-.165-1.903c.586-.274 1.084-.705 1.439-1.246.354-.54.551-1.17.569-1.816z"
                />
                <path
                  fill="#FFFFFF"
                  d="M9.662 14.85l-3.429-3.428 1.293-1.302 2.072 2.072 4.4-4.794 1.347 1.246z"
                />
              </svg>
              <NeonName />
            </h1>
            <div className="mt-1.5 flex flex-wrap items-center justify-between gap-x-4 gap-y-0.5">
              <RotatingRole />
              <VisitorCount />
            </div>
          </div>
        </div>

        <a
          href="mailto:mkaifm728@gmail.com"
          className="ynz-link font-handwritten mt-4 inline-block text-lg font-semibold tracking-wide text-neutral-500 underline decoration-neutral-300 underline-offset-4 transition-colors hover:text-foreground lg:hidden dark:text-neutral-400 dark:decoration-neutral-700 dark:hover:text-white"
        >
          HIRE ME →
        </a>

        <div className="mt-5 space-y-4 text-[15px] leading-[1.7] text-neutral-600 sm:text-base lg:mt-9 dark:text-neutral-400">
          <p>
            I&apos;m a{" "}
            <strong className="font-semibold text-foreground">
              software engineer
            </strong>{" "}
            building{" "}
            <strong className="font-semibold text-foreground">
              fast web apps, AI products
            </strong>{" "}
            and{" "}
            <strong className="font-semibold text-foreground">dApps</strong>{" "}
            with{" "}
            <strong className="font-semibold text-foreground">
              React, Next.js, Tailwind CSS
            </strong>
            , and Solana &amp; EVM.
          </p>

          <p>
            I focus on shipping{" "}
            <strong className="font-semibold text-foreground">
              real products end to end
            </strong>
            . When I&apos;m not coding, I&apos;m at the{" "}
            <strong className="font-semibold text-foreground">gym</strong> or
            listening to{" "}
            <strong className="font-semibold text-foreground">music</strong>.
          </p>
        </div>

        <div className="mt-10">
          <p className="text-[15px] text-neutral-600 dark:text-neutral-400">
            My{" "}
            <strong className="font-semibold text-foreground">
              social links
            </strong>{" "}
            if you wish to connect with me
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-x-5 gap-y-3 sm:gap-x-6">
            {SOCIAL_LINKS.map(({ label, href, icon: Icon, iconClass, accent }) => (
              <a
                key={label}
                href={href}
                target={
                  href.startsWith("http") || href.endsWith(".pdf")
                    ? "_blank"
                    : undefined
                }
                rel={
                  href.startsWith("http") || href.endsWith(".pdf")
                    ? "noopener noreferrer"
                    : undefined
                }
                className="ynz-link group relative inline-flex items-center gap-2 pb-1 text-sm font-medium text-neutral-700 transition-colors duration-200 hover:text-foreground dark:text-neutral-300 dark:hover:text-white"
              >
                <Icon
                  className={`${iconClass} ynz-tire-spin transition-transform duration-200 ease-out`}
                />
                <span className="relative">
                  {label}
                  <svg
                    className="ynz-swoosh pointer-events-none absolute -bottom-1.5 left-0 h-2 w-full overflow-visible"
                    style={{ color: accent }}
                    viewBox="0 0 120 12"
                    fill="none"
                    preserveAspectRatio="none"
                    aria-hidden="true"
                  >
                    <path
                      d="M2 8.5C36 2 84 2 118 7.5"
                      pathLength={100}
                      stroke="currentColor"
                      strokeWidth="2.2"
                      strokeLinecap="round"
                    />
                  </svg>
                </span>
                <LuArrowUpRight
                  className="h-3.5 w-3.5 opacity-60 transition-all duration-300 ease-out group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                  aria-hidden="true"
                />
              </a>
            ))}
          </div>
        </div>

        <hr className="mt-12 border-neutral-200 sm:mt-16 dark:border-neutral-800" />

        <GitHubContributions />
      </section>

      <SecretAgentSprite />
    </main>
  );
}
