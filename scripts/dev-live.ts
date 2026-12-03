// dev-live: serve the garden with hot reload on a fixed port, for a SoushUI (Herdr) pane (#64).
// Prints one `READY <url>` line once the site answers, and stops Quartz when the pane closes.
//
//   nix develop -c bun run dev:live
//   GARDEN_DEV_PORT=4380 GARDEN_DEV_WS_PORT=4381 bun run dev:live
import { spawn } from "node:child_process"

export type DevPorts = { readonly http: number; readonly ws: number }

const portFrom = (raw: string | undefined, fallback: number): number => {
  const n = Number(raw)
  return Number.isInteger(n) && n > 0 && n < 65536 ? n : fallback
}

export const portsFrom = (env: Record<string, string | undefined>): DevPorts => ({
  http: portFrom(env.GARDEN_DEV_PORT, 4380),
  ws: portFrom(env.GARDEN_DEV_WS_PORT, 4381),
})

export const quartzArgs = (ports: DevPorts): readonly string[] => [
  "quartz",
  "build",
  "--serve",
  "--port",
  String(ports.http),
  "--wsPort",
  String(ports.ws),
]

const answers = async (url: string): Promise<boolean> => {
  try {
    return (await fetch(url)).ok
  } catch {
    return false
  }
}

const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms))

const waitUntilReady = async (url: string, alive: () => boolean): Promise<boolean> => {
  while (alive()) {
    if (await answers(url)) return true
    await sleep(500)
  }
  return false
}

const main = async () => {
  const ports = portsFrom(process.env)
  const url = `http://127.0.0.1:${ports.http}/`
  const quartz = spawn("bun", [...quartzArgs(ports)], { stdio: ["ignore", "inherit", "inherit"] })
  let running = true
  quartz.on("exit", (code) => {
    running = false
    process.exit(code ?? 1)
  })
  for (const signal of ["SIGINT", "SIGTERM", "SIGHUP"] as const)
    process.on(signal, () => quartz.kill(signal))
  if (await waitUntilReady(url, () => running)) console.log(`READY ${url}`)
}

if (import.meta.main) main()
