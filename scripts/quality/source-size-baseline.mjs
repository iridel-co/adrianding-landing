import { execFileSync } from "node:child_process"
import { countSourceLines } from "./source-size-core.mjs"

export function sourceSizeBaseline(root, base = "HEAD") {
  const git = (...args) =>
    execFileSync("git", args, {
      cwd: root,
      encoding: "utf8",
      maxBuffer: 16 * 1024 * 1024,
    })
  const revision = git("rev-parse", "--verify", base).trim()
  const tracked = new Set(
    git("ls-tree", "-r", "--name-only", "-z", revision, "--", "src").split("\0")
  )
  const fields = git(
    "diff",
    "--name-status",
    "--find-renames",
    "-z",
    revision,
    "--",
    "src"
  ).split("\0")
  const renamed = new Map()
  for (let index = 0; index < fields.length - 1; ) {
    const status = fields[index++]
    const from = fields[index++]
    if (status.startsWith("R")) renamed.set(fields[index++], from)
    else if (status.startsWith("C")) index++
  }
  return (file) => {
    const source = renamed.get(file) ?? file
    return tracked.has(source)
      ? countSourceLines(Buffer.from(git("show", `${revision}:${source}`)))
          .nonempty
      : 0
  }
}
