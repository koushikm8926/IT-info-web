export interface CoursePrice {
  /** Rupees. `null` shows "Enquire for fees" instead of a price. */
  price: number | null;
  /** Optional higher price, shown crossed out. */
  originalPrice: number | null;
}

export interface CatalogCourse extends CoursePrice {
  id: string;
  title: string;
  description?: string;
  duration?: string;
  sessions?: string;
}

/** Link that opens the Edutech page at this course's card. */
export const courseHref = (id: string) => `/edutech#course-${id}`;

/**
 * The course list. Prices here are only starting values: once a price is saved
 * in the admin portal (/admin/courses), the saved one is used instead.
 * Keep each `id` unchanged, since saved prices are linked to it.
 */
export const COURSE_CATALOG: CatalogCourse[] = [
  {
    id: "it-support",
    title: "IT Support",
    price: null,
    originalPrice: null,
  },
  {
    id: "ai-azure-devops",
    title: "AI-Powered Azure DevOps: Automate, Deploy & Scale",
    description:
      "Automate, integrate and deploy with Azure DevOps and AI, with hands-on projects and live mentor support.",
    duration: "3 Months",
    price: 30000,
    originalPrice: null,
  },
  {
    id: "agentic-ai",
    title: "Agentic AI Masterclass",
    description:
      "Master Agentic AI to build intelligent, autonomous AI systems that reason, plan, use tools and act.",
    duration: "3 Months",
    price: 32000,
    originalPrice: null,
  },
  {
    id: "snowflake-data-engineer",
    title: "Snowflake Data Engineer",
    description:
      "Build job-ready Snowflake data engineering skills with hands-on projects and modern data pipelines.",
    duration: "2 Months",
    price: 25000,
    originalPrice: null,
  },
  {
    id: "generative-ai",
    title: "Generative AI",
    description: "Unlock the potential of AI with our comprehensive Generative AI course.",
    duration: "2 Months",
    sessions: "90 sessions",
    price: 35000,
    originalPrice: 39999,
  },
  {
    id: "web-development",
    title: "Web Development",
    description: "Master web development skills to elevate your career and build dynamic websites.",
    duration: "90 Days",
    sessions: "2 sessions",
    price: 30000,
    originalPrice: 34999,
  },
  {
    id: "java-full-stack",
    title: "Java Full Stack Developer",
    description: "Kickstart your career with our comprehensive Java Full Stack Developer course.",
    duration: "3 Months",
    sessions: "90 sessions",
    price: 30000,
    originalPrice: 34999,
  },
  {
    id: "azure-devops",
    title: "Azure DevOps",
    description: "Master Azure DevOps and transform your development workflow with modern tools.",
    duration: "3 Months",
    sessions: "2 sessions",
    price: 20000,
    originalPrice: 24999,
  },
  {
    id: "azure-data-engineer",
    title: "Azure Data Engineer",
    description: "Become an Azure Data Engineer and master key data tools!",
    duration: "90 Days",
    sessions: "2 sessions",
    price: 20000,
    originalPrice: 24999,
  },
];
