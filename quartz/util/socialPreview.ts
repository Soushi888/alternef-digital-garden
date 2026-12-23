import type { Element, Node, Parent } from "hast"
import path from "path"
import { FilePath, FullSlug, joinSegments, slugifyFilePath } from "./path"

/** Shown for the home page and for every page without an image of its own. */
export const DEFAULT_PREVIEW = "static/social-card.jpg"

/** Formats sharp reads and that make sense as a photo-like preview (svg is left out: no network shows it). */
const RASTER = new Set([".png", ".jpg", ".jpeg", ".webp", ".avif", ".gif"])

export const isPreviewable = (file: string): boolean =>
  RASTER.has(path.posix.extname(file).toLowerCase())

/** Where the resized preview of a content image is published: `blog/a.png` → `static/previews/blog/a.png.jpg`. */
export const previewPath = (asset: string): FilePath =>
  joinSegments("static/previews", `${asset}.jpg`) as FilePath

/** The published path of a content file, as the Assets emitter writes it. */
export const publishedPath = (file: FilePath): string =>
  slugifyFilePath(file, true) + path.posix.extname(file)

const isParent = (node: Node): node is Parent => "children" in node

/** Every `<img src>` of the page, in reading order. */
export const imageSources = (node: Node): string[] => {
  const own =
    node.type === "element" && (node as Element).tagName === "img"
      ? [(node as Element).properties?.src].filter((src): src is string => typeof src === "string")
      : []
  return isParent(node) ? [...own, ...node.children.flatMap(imageSources)] : own
}

const decode = (src: string): string => {
  try {
    return decodeURI(src)
  } catch {
    return src
  }
}

/** The published path a `src` points at from a page, or undefined when it leaves the site. */
const resolveSrc = (slug: FullSlug, src: string): string | undefined =>
  /^([a-z][a-z\d+.-]*:|\/\/)/i.test(src)
    ? undefined
    : path.posix.join("/", path.posix.dirname(slug), decode(src)).slice(1)

/**
 * The preview image of a page, relative to the site root: its first image that
 * exists in the garden, or the generic card. The home page always gets the card.
 */
export const pagePreview = (
  slug: FullSlug,
  tree: Node,
  assets: ReadonlySet<string>,
): string | undefined =>
  slug === "index"
    ? undefined
    : imageSources(tree)
        .map((src) => resolveSrc(slug, src))
        .find((asset): asset is string => asset !== undefined && assets.has(asset))
