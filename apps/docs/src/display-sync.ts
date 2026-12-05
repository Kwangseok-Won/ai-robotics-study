/**
 * Client module (docusaurus.config.ts, clientModules): keeps the display settings
 * of this site in step with the Next.js site while a page is open. The inline
 * script in <head> (displayInlineScript) has already applied them before the first
 * paint.
 */

import ExecutionEnvironment from "@docusaurus/ExecutionEnvironment"
import { createStorageSlot } from "@docusaurus/theme-common"
import { bridgeThemeChoice, syncBrightnessAcrossTabs } from "@workspace/display"

if (ExecutionEnvironment.canUseDOM) {
  syncBrightnessAcrossTabs()
  // The key of Docusaurus's colour mode; the slot adds the site's namespace.
  bridgeThemeChoice(createStorageSlot("theme"))
}
