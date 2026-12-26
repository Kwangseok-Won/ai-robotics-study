import type { SidebarsConfig } from "@docusaurus/plugin-content-docs"
import catalog from "../../content/lesson-topics.json"

type SidebarItemConfig = Extract<SidebarsConfig[string], unknown[]>[number]

const sidebars: SidebarsConfig = {
  lessons: catalog.flatMap<SidebarItemConfig>(({ label, lessons }) => {
    const items = Object.entries(lessons).map(([id, topics]) => ({
      type: "doc" as const,
      id,
      customProps: { topics },
    }))
    if (!label) return items
    return [
      { type: "category", label, collapsed: label !== "기초 개념", items },
    ]
  }),
}

export default sidebars
