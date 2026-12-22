import Link from "@docusaurus/Link"
import useBaseUrl from "@docusaurus/useBaseUrl"

export default function Home(): React.JSX.Element {
  // useBaseUrl keeps the target inside the site on GitHub Pages
  // (/ai-robotics-study/docusaurus/).
  const lessons = useBaseUrl("/lessons/")
  return (
    <main className="margin-vert--lg container">
      {/* This tag alone moves the reader on, with and without JavaScript. Keep
          it out of <Head>: while the page hydrates, react-helmet-async swaps
          the tag of the static HTML for a new one, and each tag starts its own
          refresh. React itself keeps the tag. */}
      <meta httpEquiv="refresh" content={`0; url=${lessons}`} />
      <Link to={lessons}>수업 목록으로 이동합니다</Link>
    </main>
  )
}
