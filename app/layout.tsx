import type { Metadata } from "next";
import { Roboto } from "next/font/google";
import ThemeSync from "@/features/settings/components/ThemeSync";
import { settingsKey } from "@/features/settings/storage";
import "./theme.css";

const roboto = Roboto({
  variable: "--font-sans",
  subsets: ["latin"],
});

// Apply explicit preferences before paint. CSS resolves the System preference.
const themeScript = `
  try {
    const theme = JSON.parse(localStorage.getItem(${JSON.stringify(settingsKey)}))?.preferences?.theme;
    if (theme === "Light" || theme === "Dark") {
      document.documentElement.dataset.theme = theme.toLowerCase();
    }
  } catch {}
`;

export const metadata: Metadata = {
  title: "Spendwise",
  description: "Money tracker and analytics",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${roboto.variable} h-full  antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh bg-page text-foreground">
        <ThemeSync />
        {children}
      </body>
    </html>
  );
}
