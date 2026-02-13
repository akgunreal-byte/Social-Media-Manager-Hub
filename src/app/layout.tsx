import "./globals.css";
import { inter, spaceGrotesk } from "@/lib/brand/fonts";
import ThemeLoader from "@/components/ThemeLoader";
import { AuthProvider } from "@/contexts/AuthContext";

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html
      lang="en"
      className={`${inter.variable} ${spaceGrotesk.variable}`}
      suppressHydrationWarning
    >
      <body>
        {/* Theme must load before UI */}
        <ThemeLoader />

        {/* ✅ REQUIRED for Firebase auth stability */}
        <AuthProvider>
          {children}
        </AuthProvider>
      </body>
    </html>
  );
}
