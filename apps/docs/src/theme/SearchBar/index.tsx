import useBaseUrl from "@docusaurus/useBaseUrl"
import useDocusaurusContext from "@docusaurus/useDocusaurusContext"
import { LessonSearch } from "@workspace/widgets/lesson-search"

export default function SearchBar() {
  const { siteConfig } = useDocusaurusContext()
  return (
    <LessonSearch
      baseUrl={useBaseUrl("/")}
      remote={siteConfig.customFields?.lessonOpenSearch === true}
    />
  )
}
