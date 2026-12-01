import type { Metadata, Viewport } from "next";
import { AuthProvider } from "@/context/AuthContext";
import { Toaster } from "sonner";
import "./globals.css";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
};

const URL_BASE_ERP =
  process.env.NEXT_PUBLIC_ERP_URL || "https://pablobejas-erp.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(URL_BASE_ERP),
  title: "Pablo Bejas | ERP Privado",
  description: "Sistema Integral de Gestión de Clientes, Presupuestos, Proyectos y Agenda Comercial.",
  robots: {
    index: false,
    follow: false,
  },
  icons: {
    icon: [{ url: "/isotipo-robot.svg", type: "image/svg+xml" }],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    title: "Pablo Bejas | ERP Privado",
    description: "Sistema Integral de Gestión de Clientes, Presupuestos, Proyectos y Agenda Comercial.",
    type: "website",
    locale: "es_AR",
    images: [
      {
        url: "/RoboLogo.png",
        width: 1200,
        height: 630,
        alt: "Pablo Bejas | ERP Privado",
        type: "image/png",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Pablo Bejas | ERP Privado",
    description: "Sistema Integral de Gestión de Clientes, Presupuestos, Proyectos y Agenda Comercial.",
    images: ["/RoboLogo.png"],
  },
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="es" className="dark w-full max-w-full overflow-x-clip">
      <body className="bg-[#0B0F17] text-neutral-100 min-h-screen w-full max-w-full overflow-x-clip antialiased selection:bg-sky-500/20 selection:text-sky-300">
        <AuthProvider>
          {children}
          <Toaster
            position="top-right"
            mobileOffset={12}
            theme="dark"
            richColors
            closeButton
            toastOptions={{
              style: {
                background: "#111827",
                border: "1px solid rgba(255, 255, 255, 0.1)",
                color: "#F3F4F6",
              },
            }}
          />
        </AuthProvider>
      </body>
    </html>
  );
}
