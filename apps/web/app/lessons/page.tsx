import type { Metadata } from "next"

import { LessonView } from "@/components/lesson-view"
import { listLessons } from "@/lib/lessons"

export async function generateMetadata(): Promise<Metadata> {
  const intro = (await listLessons()).find((l) => l.slug === "")
  return { title: intro?.title, description: intro?.description }
}

export default function Page() {
  return <LessonView slug="" />
}
