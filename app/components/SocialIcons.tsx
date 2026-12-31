type IconProps = {
  className?: string;
};

export function GitHubLogo({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M12 1.5C6.2 1.5 1.5 6.2 1.5 12c0 4.64 3.01 8.57 7.18 9.96.53.1.72-.23.72-.5v-1.78c-2.92.63-3.54-1.41-3.54-1.41-.48-1.22-1.17-1.54-1.17-1.54-.95-.65.07-.64.07-.64 1.05.07 1.61 1.08 1.61 1.08.94 1.6 2.46 1.14 3.06.87.09-.68.37-1.14.67-1.4-2.33-.27-4.78-1.17-4.78-5.19 0-1.15.41-2.09 1.08-2.82-.11-.27-.47-1.33.1-2.78 0 0 .88-.28 2.89 1.08a10.04 10.04 0 0 1 5.26 0c2-1.36 2.88-1.08 2.88-1.08.58 1.45.21 2.51.11 2.78.67.73 1.08 1.67 1.08 2.82 0 4.03-2.46 4.92-4.8 5.18.38.33.71.97.71 1.95v2.89c0 .28.19.61.73.5A10.5 10.5 0 0 0 22.5 12C22.5 6.2 17.8 1.5 12 1.5Z" />
    </svg>
  );
}

export function XLogo({ className }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      aria-hidden="true"
      className={className}
    >
      <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231 5.451-6.231Zm-1.161 17.52h1.833L7.084 4.126H5.117L17.083 19.77Z" />
    </svg>
  );
}

export function LinkedInLogo({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <rect width="24" height="24" rx="4" fill="#0A66C2" />
      <path
        fill="#FFFFFF"
        d="M7.34 9.25H4.42v9.4h2.92v-9.4ZM5.88 4.65a1.69 1.69 0 1 0 0 3.38 1.69 1.69 0 0 0 0-3.38ZM19.58 13.1c0-2.85-1.52-4.18-3.55-4.18a3.08 3.08 0 0 0-2.79 1.54V9.25h-2.91c.04.82 0 9.4 0 9.4h2.91v-5.25c0-.28.02-.56.1-.76a1.63 1.63 0 0 1 1.53-1.09c1.08 0 1.51.82 1.51 2.02v5.08h2.91v-5.55Z"
      />
    </svg>
  );
}

export function GmailLogo({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        fill="#4285F4"
        d="M2.25 6.8v11.08c0 .84.68 1.52 1.52 1.52H6.5V11.2L2.25 8.01V6.8Z"
      />
      <path
        fill="#34A853"
        d="M17.5 19.4h2.73c.84 0 1.52-.68 1.52-1.52V6.8v1.21L17.5 11.2v8.2Z"
      />
      <path
        fill="#FBBC04"
        d="M17.5 6.38v4.82l4.25-3.19V6.1c0-1.88-2.15-2.96-3.65-1.83L17.5 4.72v1.66Z"
      />
      <path fill="#EA4335" d="M6.5 11.2V6.38L12 10.5l5.5-4.12v4.82L12 15.32 6.5 11.2Z" />
      <path
        fill="#C5221F"
        d="M2.25 6.1v1.91l4.25 3.19V6.38l-.6-.45C4.4 4.8 2.25 5.88 2.25 6.1Z"
      />
    </svg>
  );
}

export function ResumeLogo({ className }: IconProps) {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true" className={className}>
      <path
        fill="#4285F4"
        d="M6 2h8.5L20 7.5V20a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2Z"
      />
      <path fill="#A1C2FA" d="M14.5 2 20 7.5h-4a1.5 1.5 0 0 1-1.5-1.5V2Z" />
      <rect x="7.5" y="10.5" width="9" height="1.6" rx="0.8" fill="#FFFFFF" />
      <rect x="7.5" y="13.7" width="9" height="1.6" rx="0.8" fill="#FFFFFF" />
      <rect x="7.5" y="16.9" width="5.8" height="1.6" rx="0.8" fill="#FFFFFF" />
    </svg>
  );
}
