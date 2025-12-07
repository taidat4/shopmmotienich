import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import DarkModeProvider from "../components/DarkModeProvider";
import { LanguageProvider } from "../contexts/LanguageContext";
import { ChatProvider } from "../contexts/ChatContext";
import CustomerWidgets from "../components/CustomerWidgets";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "SHOP MMO Tiện Ích - Hệ thống bán tài nguyên tự động",
  description: "Chuyên cung cấp tài khoản ChatGPT, Netflix, Via, Clone uy tín giá rẻ",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                try {
                  const darkMode = localStorage.getItem('darkMode') === 'true';
                  const html = document.documentElement;
                  if (darkMode) {
                    html.classList.add('dark');
                    html.setAttribute('data-theme', 'dark');
                  } else {
                    html.classList.remove('dark');
                    html.removeAttribute('data-theme');
                  }
                } catch (e) {
                  console.error('Error initializing dark mode:', e);
                }
              })();
            `,
          }}
        />
      </head>
      <body className={`${inter.variable} antialiased`}>
        <LanguageProvider>
        <ChatProvider>
        <DarkModeProvider>
          {children}
          {/* Chỉ hiển thị cho khách hàng (ẩn ở login, register, admin) */}
          <CustomerWidgets />
        </DarkModeProvider>
        </ChatProvider>
        </LanguageProvider>
      </body>
    </html>
  );
}
