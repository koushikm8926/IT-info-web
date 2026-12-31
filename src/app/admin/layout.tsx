import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Admin | Innovexa Systems",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return <div className="flex-1 bg-slate-50 min-h-screen">{children}</div>;
}
