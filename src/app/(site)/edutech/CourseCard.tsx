import {
  ArrowRight,
  Bot,
  Clock,
  Cloud,
  CodeXml,
  Coffee,
  Database,
  Headset,
  Infinity as InfinityIcon,
  MonitorPlay,
  Snowflake,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import type { CatalogCourse } from "@/data/courses";

const COVERS: Record<string, { icon: LucideIcon; gradient: string }> = {
  "it-support": { icon: Headset, gradient: "from-slate-700 to-slate-500" },
  "ai-azure-devops": { icon: InfinityIcon, gradient: "from-blue-800 to-violet-600" },
  "agentic-ai": { icon: Bot, gradient: "from-indigo-900 to-purple-600" },
  "snowflake-data-engineer": { icon: Snowflake, gradient: "from-blue-700 to-cyan-500" },
  "generative-ai": { icon: Sparkles, gradient: "from-violet-800 to-fuchsia-600" },
  "web-development": { icon: CodeXml, gradient: "from-navy-900 to-blue-600" },
  "java-full-stack": { icon: Coffee, gradient: "from-slate-800 to-orange-600" },
  "azure-devops": { icon: Cloud, gradient: "from-blue-900 to-sky-600" },
  "azure-data-engineer": { icon: Database, gradient: "from-blue-800 to-cyan-600" },
};
const DEFAULT_COVER = { icon: CodeXml, gradient: "from-navy-900 to-blue-600" };

const rupees = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

export function CourseCard({
  course,
  onEnquire,
}: {
  course: CatalogCourse;
  onEnquire: () => void;
}) {
  const { icon: Icon, gradient } = COVERS[course.id] ?? DEFAULT_COVER;
  const chips = [
    { icon: Clock, text: course.duration },
    { icon: MonitorPlay, text: course.sessions },
  ].filter((chip) => chip.text);

  return (
    <article
      id={`course-${course.id}`}
      className="flex flex-col rounded-3xl border border-slate-200 bg-white p-4 shadow-xs hover:shadow-xl hover:-translate-y-1 transition-[translate,box-shadow] duration-300"
    >
      <div
        className={`relative h-44 rounded-2xl bg-gradient-to-br ${gradient} flex items-center justify-center overflow-hidden`}
      >
        <Icon className="absolute -right-6 -bottom-8 w-44 h-44 text-white/10" aria-hidden="true" />
        <Icon className="w-16 h-16 text-white" strokeWidth={1.5} aria-hidden="true" />
        <span className="absolute top-3 left-3 inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white text-xs font-semibold text-slate-900">
          <span className="w-2 h-2 rounded-full bg-red-500 ring-3 ring-red-200" />
          Live Class
        </span>
      </div>

      <div className="flex flex-1 flex-col px-2 pt-5">
        <h3 className="text-lg font-bold leading-snug text-slate-900">{course.title}</h3>
        {course.description && (
          <p className="mt-2 text-sm leading-relaxed text-slate-600">{course.description}</p>
        )}
        {chips.length > 0 && (
          <ul className="mt-4 flex flex-wrap gap-2">
            {chips.map((chip) => (
              <li
                key={chip.text}
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-slate-200 bg-slate-50 text-xs font-medium text-slate-600"
              >
                <chip.icon className="w-3.5 h-3.5" aria-hidden="true" />
                {chip.text}
              </li>
            ))}
          </ul>
        )}

        <div className="mt-auto pt-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 pt-4 pb-1">
            {course.price === null ? (
              <span className="text-sm font-semibold text-slate-600">Enquire for fees</span>
            ) : (
              <span className="flex items-baseline gap-2">
                <span className="text-xl font-bold text-slate-900">{rupees(course.price)}</span>
                {course.originalPrice !== null && (
                  <s className="text-sm text-slate-500">{rupees(course.originalPrice)}</s>
                )}
              </span>
            )}
            <button
              onClick={onEnquire}
              aria-label={`Enquire now about ${course.title}`}
              className="arrow-nudge inline-flex items-center gap-2 px-4 py-2 rounded-full bg-blue-50 hover:bg-blue-600 text-sm font-semibold text-blue-700 hover:text-white transition-colors"
            >
              Enquire Now
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
