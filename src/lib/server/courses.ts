import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { COURSE_CATALOG, type CatalogCourse } from "@/data/courses";
import { getStore, isStoreConfigured } from "./store";

export const COURSES_TAG = "courses";

/** Catalog with the prices saved in the admin portal applied on top. */
export async function getCourses(): Promise<CatalogCourse[]> {
  "use cache";
  cacheTag(COURSES_TAG);
  cacheLife("hours");

  // Without storage (e.g. a build before AWS is connected) use the starting prices.
  // If storage IS set up but failing, let the error through: never show old fees silently.
  const saved = isStoreConfigured() ? await getStore().getPrices() : {};
  return COURSE_CATALOG.map((course) => ({ ...course, ...saved[course.id] }));
}
