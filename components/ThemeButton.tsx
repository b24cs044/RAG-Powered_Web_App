import { toggleTheme } from "../lib/api";

// CSS shows the sun in light theme and the moon in dark theme.
export default function ThemeButton({ className = "" }: { className?: string }) {
  return (
    <button type="button" className={`theme ${className}`} onClick={toggleTheme} aria-label="Change theme" title="Change theme">
      <svg className="sun" viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="4" />
        <path d="M12 2v2M12 20v2M2 12h2M20 12h2M5 5l1.5 1.5M17.5 17.5L19 19M19 5l-1.500 1.500M6.500 17.500L5 19" />
      </svg>
      <svg className="moon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M21 13A9 9 0 1 1 11 3a7 7 0 0 0 10 10z" />
      </svg>
    </button>
  );
}