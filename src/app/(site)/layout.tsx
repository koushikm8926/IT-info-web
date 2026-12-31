import { Navbar } from "@/components/layout/Navbar";
import { Footer } from "@/components/layout/Footer";
import { MotionProviders } from "@/components/motion/MotionProviders";

/** Public website chrome. The admin portal lives outside this group. */
export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <MotionProviders>
        <Navbar />
        <main className="flex-1">{children}</main>
        <Footer />
      </MotionProviders>
      <noscript>
        <style>{`.hero-reveal :is(:has(> h1) > *, :has(> img), [data-hero-extra]){opacity:1!important}`}</style>
      </noscript>
    </>
  );
}
