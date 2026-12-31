import Image from "next/image";

const FIRMS = [
  { name: "McKinsey & Company", file: "mckinsey" },
  { name: "Boston Consulting Group", file: "bcg" },
  { name: "EY", file: "ey" },
  { name: "Bain & Company", file: "bain" },
  { name: "Deloitte", file: "deloitte" },
  { name: "PwC", file: "pwc" },
  { name: "Accenture", file: "accenture" },
  { name: "Kearney", file: "kearney" },
  { name: "Redseer Strategy Consultants", file: "redseer" },
  { name: "Alvarez & Marsal", file: "alvarez-marsal" },
  { name: "KPMG", file: "kpmg" },
  { name: "Oliver Wyman", file: "oliver-wyman" },
  { name: "BDO", file: "bdo" },
];

/**
 * Single-line logo strip that scrolls right to left in an endless loop.
 * The list is rendered twice and the track moves by exactly one copy, so the
 * loop has no visible seam. Animation lives in `.logo-marquee` (globals.css).
 */
export function LogoMarquee() {
  return (
    <div className="logo-marquee">
      <div className="logo-marquee-track">
        {[0, 1].map((copy) => (
          <ul key={copy} aria-hidden={copy === 1} className="flex shrink-0">
            {FIRMS.map((firm) => (
              <li key={firm.file} className="w-[200px] mr-6 shrink-0 text-center">
                <div className="h-[120px] rounded-xl bg-white border border-slate-200 shadow-xs flex items-center justify-center">
                  <Image
                    src={`/images/firms/${firm.file}.png`}
                    alt=""
                    width={180}
                    height={100}
                    loading="eager"
                    unoptimized
                  />
                </div>
                <p className="mt-3 text-sm text-slate-500 whitespace-nowrap">
                  {firm.name}
                </p>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}
