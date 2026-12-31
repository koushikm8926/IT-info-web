import { getCourses } from "@/lib/server/courses";
import { EdutechClient } from "./EdutechClient";

export default async function EdutechPage() {
  return <EdutechClient courses={await getCourses()} />;
}
