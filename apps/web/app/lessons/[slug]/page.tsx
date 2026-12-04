import type { Metadata } from "next"

import { LessonView } from "@/components/lesson-view"
import { listLessons } from "@/lib/lessons"

export const dynamicParams = false

export async function generateStaticParams() {
  return (await listLessons())
    .filter((l) => l.slug !== "")
    .map((l) => ({ slug: l.slug }))
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>
}): Promise<Metadata> {
  const { slug } = await params
  const lesson = (await listLessons()).find((l) => l.slug === slug)
  return { title: lesson?.title, description: lesson?.description }
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>
}) {
  const { slug } = await params
  return <LessonView slug={slug} />
}
