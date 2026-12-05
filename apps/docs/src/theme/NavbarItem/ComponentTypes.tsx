import ComponentTypes from "@theme-original/NavbarItem/ComponentTypes"
import type { ComponentTypesObject } from "@theme/NavbarItem/ComponentTypes"

import BrightnessNavbarItem from "@site/src/components/BrightnessNavbarItem"

// Navbar items of type "custom-brightness" (docusaurus.config.ts) render the
// brightness control next to the colour-mode button.
const types: ComponentTypesObject = {
  ...ComponentTypes,
  "custom-brightness": BrightnessNavbarItem,
}

export default types
