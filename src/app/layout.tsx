import type { Metadata } from "next";
import "./globals.css";
import { ThemeProvider } from "@/components/ThemeContext";
import { AuthProvider } from "@/components/AuthContext";

export const metadata: Metadata = {
  title: "Тайный Санта — обмен подарками для команды и друзей",
  description:
    "Удобный сервис для проведения Тайного Санты: жеребьёвка, вишлисты, анонимный чат и история комнат",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ru">
      <body>
        <ThemeProvider>
          <AuthProvider>{children}</AuthProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
