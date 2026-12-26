/**
 * Image files that widgets import. Next.js turns the import into an object whose src
 * is the URL (StaticImageData, declared by next/image-types/global), Docusaurus into
 * the URL itself; imageUrl() in yolo-arm-data.ts reads both.
 */
declare module "*.jpg" {
  const image: string | { src: string; width: number; height: number }
  export default image
}

declare module "*.png" {
  const image: string | { src: string; width: number; height: number }
  export default image
}

declare module "*.webp" {
  const image: string | { src: string; width: number; height: number }
  export default image
}

declare module "*.svg" {
  const image: string | { src: string }
  export default image
}
