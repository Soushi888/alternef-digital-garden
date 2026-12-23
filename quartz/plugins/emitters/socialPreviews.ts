import fs from "fs"
import path from "path"
import sharp from "sharp"
import DepGraph from "../../depgraph"
import { BuildCtx } from "../../util/ctx"
import { glob } from "../../util/glob"
import { FilePath, joinSegments } from "../../util/path"
import { isPreviewable, previewPath, publishedPath } from "../../util/socialPreview"
import { QuartzEmitterPlugin } from "../types"

const WIDTH = 1200

const contentImages = async ({ argv, cfg }: BuildCtx): Promise<FilePath[]> =>
  (await glob("**", argv.directory, ["**/*.md", ...cfg.configuration.ignorePatterns])).filter(
    isPreviewable,
  )

const destination = ({ argv }: BuildCtx, fp: FilePath): FilePath =>
  joinSegments(argv.output, previewPath(publishedPath(fp))) as FilePath

/**
 * Publishes a light JPEG of every content image, for link previews. Some headers
 * weigh over 6 MB, more than several networks accept.
 */
export const SocialPreviews: QuartzEmitterPlugin = () => ({
  name: "SocialPreviews",
  getQuartzComponents() {
    return []
  },
  async getDependencyGraph(ctx, _content, _resources) {
    const graph = new DepGraph<FilePath>()
    for (const fp of await contentImages(ctx)) {
      graph.addEdge(joinSegments(ctx.argv.directory, fp) as FilePath, destination(ctx, fp))
    }
    return graph
  },
  async emit(ctx, _content, _resources): Promise<FilePath[]> {
    return Promise.all(
      (await contentImages(ctx)).map(async (fp) => {
        const dest = destination(ctx, fp)
        await fs.promises.mkdir(path.dirname(dest), { recursive: true })
        await sharp(joinSegments(ctx.argv.directory, fp))
          .rotate()
          .resize({ width: WIDTH, withoutEnlargement: true })
          .flatten({ background: "#ffffff" })
          .jpeg({ quality: 80 })
          .toFile(dest)
        return dest
      }),
    )
  },
})
