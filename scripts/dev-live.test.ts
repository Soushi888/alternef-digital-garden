import test, { describe } from "node:test"
import assert from "node:assert"
import { portsFrom, quartzArgs } from "./dev-live"

describe("dev-live ports", () => {
  test("defaults to 4380 and 4381", () => {
    assert.deepStrictEqual(portsFrom({}), { http: 4380, ws: 4381 })
  })

  test("reads both ports from the environment", () => {
    assert.deepStrictEqual(portsFrom({ GARDEN_DEV_PORT: "5000", GARDEN_DEV_WS_PORT: "5001" }), {
      http: 5000,
      ws: 5001,
    })
  })

  test("falls back on a port that is not a valid number", () => {
    assert.deepStrictEqual(portsFrom({ GARDEN_DEV_PORT: "abc", GARDEN_DEV_WS_PORT: "70000" }), {
      http: 4380,
      ws: 4381,
    })
  })
})

describe("dev-live quartz arguments", () => {
  test("serve on the given ports", () => {
    assert.deepStrictEqual(quartzArgs({ http: 4380, ws: 4381 }), [
      "quartz",
      "build",
      "--serve",
      "--port",
      "4380",
      "--wsPort",
      "4381",
    ])
  })
})
