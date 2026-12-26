import React from "react"
import clsx from "clsx"
import Link from "@docusaurus/Link"
import { ThemeClassNames } from "@docusaurus/theme-common"
import { isSamePath } from "@docusaurus/theme-common/internal"
import OriginalLink from "@theme-original/DocSidebarItem/Link"
import type { Props } from "@theme/DocSidebarItem/Link"
import styles from "./styles.module.css"

export default function LessonLink(props: Props) {
  const {
    item,
    onItemClick,
    activePath,
    level,
    index: _index,
    ...linkProps
  } = props
  const topics = item.customProps?.topics
  if (typeof topics !== "string") return <OriginalLink {...props} />
  const active = isSamePath(item.href, activePath)
  return (
    <li
      className={clsx(
        ThemeClassNames.docs.docSidebarItemLink,
        ThemeClassNames.docs.docSidebarItemLinkLevel(level),
        "menu__list-item",
        item.className
      )}
    >
      <Link
        {...linkProps}
        to={item.href}
        autoAddBaseUrl={item.autoAddBaseUrl}
        aria-current={active ? "page" : undefined}
        className={clsx(
          "menu__link",
          styles.entry,
          active && "menu__link--active"
        )}
        onClick={() => onItemClick?.(item)}
      >
        <span>
          {item.label}
          <small className={styles.topics}>{topics}</small>
        </span>
      </Link>
    </li>
  )
}
