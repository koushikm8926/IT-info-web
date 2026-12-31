import Image from "next/image";
import Link from "next/link";
import { logout } from "./actions";

const TABS = [
  { id: "enquiries", label: "Enquiries", href: "/admin" },
  { id: "courses", label: "Course prices", href: "/admin/courses" },
] as const;

export function AdminHeader({ current }: { current: (typeof TABS)[number]["id"] }) {
  return (
    <header className="bg-white border-b border-slate-200">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 flex flex-wrap items-center justify-between gap-x-8 gap-y-2">
        <Image
          src="/images/logo.png"
          alt="Innovexa Systems"
          width={564}
          height={400}
          priority
          className="h-14 w-auto"
        />
        <nav aria-label="Admin" className="flex flex-1 gap-2 text-sm font-semibold">
          {TABS.map((tab) => (
            <Link
              key={tab.id}
              href={tab.href}
              aria-current={tab.id === current ? "page" : undefined}
              className={`px-3 py-2 rounded-lg ${
                tab.id === current
                  ? "bg-blue-50 text-blue-700"
                  : "text-slate-600 hover:text-blue-600"
              }`}
            >
              {tab.label}
            </Link>
          ))}
        </nav>
        <div className="flex items-center gap-5 text-sm font-medium text-slate-600">
          <Link href="/" className="hover:text-blue-600">
            View website
          </Link>
          <form action={logout}>
            <button className="hover:text-blue-600">Sign out</button>
          </form>
        </div>
      </div>
    </header>
  );
}
