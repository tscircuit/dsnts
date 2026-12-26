import { mkdir, writeFile } from "node:fs/promises"
import { resolve, dirname } from "node:path"
import { fileURLToPath } from "node:url"

// Pin the original boards so moves and renames upstream don't change test data.
const freeroutingRevision = "0d2696fbc84e5661331374c12c83ef6370e4d91a"
const demos = [
  "empty_board.dsn",
  "BBD_Mars-64.dsn",
  "Issue110-testPCBSpecctraFile.dsn",
  "Issue270-non-ansi_bracket.dsn",
  "Issue313-FastTest.dsn",
  "Issue145-smoothieboard.dsn",
  "Issue367-Charger.dsn",
]

const __dirname = dirname(fileURLToPath(import.meta.url))
const repoRoot = resolve(__dirname, "..")
const demosDir = resolve(repoRoot, "demos")

async function fetchDemo(filename: string): Promise<void> {
  const url = `https://raw.githubusercontent.com/freerouting/freerouting/${freeroutingRevision}/tests/${filename}`
  const response = await fetch(url)

  if (!response.ok) {
    throw new Error(`${url} (${response.status} ${response.statusText})`)
  }

  const content = await response.text()
  const targetPath = resolve(demosDir, filename)

  await writeFile(targetPath, content, "utf8")
  console.log(`Saved ${filename}`)
}

async function main(): Promise<void> {
  await mkdir(demosDir, { recursive: true })

  console.log("Downloading DSN demo files from freerouting tests...")

  await Promise.all(
    demos.map(async (filename) => {
      try {
        await fetchDemo(filename)
      } catch (error) {
        console.error(`Failed to download ${filename}:`, error)
        process.exitCode = 1
      }
    }),
  )

  console.log("\nDownload complete!")
}

await main()
