import Link from "next/link"
import { redirect } from "next/navigation"

export default function Page() {
  // `next dev` and `next start` answer "/" with an HTTP redirect. A static export
  // (GitHub Pages) cannot, so it gets a meta refresh and a plain link instead.
  if (process.env.STATIC_EXPORT !== "1") redirect("/lessons")
  const lessons = `${process.env.BASE_PATH ?? ""}/lessons/`
  return (
    <main className="p-8">
      <meta httpEquiv="refresh" content={`0; url=${lessons}`} />
      <Link href="/lessons" className="underline">
        수업 목록으로 이동합니다
      </Link>
    </main>
  )
}
