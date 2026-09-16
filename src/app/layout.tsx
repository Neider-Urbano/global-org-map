import type { Metadata } from "next";
import { cookies } from "next/headers";
import { Chakra_Petch, Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import "leaflet/dist/leaflet.css";
import { Providers } from "@/components/providers";
import { APP_NAME, APP_TAGLINE } from "@/constants";
import { THEME_STORAGE_KEY } from "@/lib/i18n";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const chakraPetch = Chakra_Petch({
  variable: "--font-chakra-petch",
  subsets: ["latin"],
  weight: ["500", "600", "700"],
});

export const metadata: Metadata = {
  title: {
    default: `${APP_NAME} · ${APP_TAGLINE}`,
    template: `%s · ${APP_NAME}`,
  },
  description:
    "Plataforma SaaS para visualizar organizaciones, empresas e instituciones y sus sucursales en un mapa interactivo mundial.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  // theme cookie drives the server-rendered <html> class (no FOUC script needed)
  const cookieStore = await cookies();
  const isLight = cookieStore.get(THEME_STORAGE_KEY)?.value === "light";

  return (
    <html
      lang="es"
      className={`${isLight ? "" : "dark "}${geistSans.variable} ${geistMono.variable} ${chakraPetch.variable} h-full antialiased`}
      data-scroll-behavior="smooth"
    >
      <body className="min-h-full flex flex-col">
        <Providers initialTheme={isLight ? "light" : "dark"}>{children}</Providers>
      </body>
    </html>
  );
}
