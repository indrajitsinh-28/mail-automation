import "./globals.css";

export const metadata = {
  title: "Lead Mailer",
  description: "Send mail to leads",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
