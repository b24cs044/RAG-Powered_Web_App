import "./globals.css";

export const metadata = { title: "NoteCite" };
export const viewport = { width: "device-width", initialScale: 1, viewportFit: "cover" as const };

// Runs before first paint so the page never flashes the wrong theme.
const theme = `try{document.documentElement.dataset.theme=localStorage.getItem("theme")||(matchMedia("(prefers-color-scheme: dark)").matches?"dark":"light")}catch(e){}`;

export default function Layout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head><script dangerouslySetInnerHTML={{ __html: theme }} /></head>
      <body>{children}</body>
    </html>
  );
}