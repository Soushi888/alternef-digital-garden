import test, { describe } from "node:test"
import assert from "node:assert"
import type { Root } from "hast"
import { FilePath, FullSlug } from "./path"
import { isPreviewable, pagePreview, previewPath, publishedPath } from "./socialPreview"

const page = (...srcs: string[]): Root => ({
  type: "root",
  children: srcs.map((src) => ({
    type: "element",
    tagName: "p",
    properties: {},
    children: [{ type: "element", tagName: "img", properties: { src }, children: [] }],
  })),
})
const assets = new Set(["blog/assets/a.jpeg", "blog/assets/b.png", "k/Pasted-image-1.png"])
const preview = (slug: string, ...srcs: string[]) =>
  pagePreview(slug as FullSlug, page(...srcs), assets)

describe("the preview image of a page", () => {
  test("is its first image, resolved from the page's folder", () => {
    assert.equal(
      preview("blog/post", "../blog/assets/a.jpeg", "./assets/b.png"),
      "blog/assets/a.jpeg",
    )
    assert.equal(preview("blog/fr/post", "../../blog/assets/b.png"), "blog/assets/b.png")
    assert.equal(preview("k/note", "./Pasted-image-1.png"), "k/Pasted-image-1.png")
  })

  test("skips images that are missing, external or not a photo format", () => {
    assert.equal(
      preview("blog/post", "./gone.png", "https://x.org/i.png", "//x.org/i.png", "./assets/b.png"),
      "blog/assets/b.png",
    )
    assert.equal(isPreviewable("a.svg"), false)
    assert.equal(isPreviewable("a.PNG"), true)
  })

  test("is the generic card for a page without an image, and always for the home page", () => {
    assert.equal(preview("blog/post"), undefined)
    assert.equal(preview("index", "./blog/assets/a.jpeg"), undefined)
  })

  test("never leaves the site root and survives a malformed address", () => {
    assert.equal(preview("blog/post", "../../../blog/assets/a.jpeg"), "blog/assets/a.jpeg")
    assert.equal(preview("blog/post", "./%E0%A4%A.png"), undefined)
  })
})

test("the emitter and the page head agree on the published name", () => {
  assert.equal(publishedPath("k/Pasted image 1.png" as FilePath), "k/Pasted-image-1.png")
  assert.equal(previewPath("blog/assets/a.jpeg"), "static/previews/blog/assets/a.jpeg.jpg")
})
