import Head from "@docusaurus/Head"
import { Redirect } from "@docusaurus/router"
import useBaseUrl from "@docusaurus/useBaseUrl"

export default function Home(): React.JSX.Element {
  // useBaseUrl keeps the target inside the site on GitHub Pages
  // (/ai-robotics-study/docusaurus/). The meta refresh works before the scripts load.
  const lessons = useBaseUrl("/lessons/")
  return (
    <>
      <Head>
        <meta httpEquiv="refresh" content={`0; url=${lessons}`} />
      </Head>
      <Redirect to={lessons} />
    </>
  )
}
