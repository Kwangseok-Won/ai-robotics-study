// The downloadable dataset and the desktop examples must use identical files.
import { mkdir, readFile, writeFile } from "node:fs/promises"
import { join } from "node:path"
import { zipSync } from "fflate"

const directory = new URL("../../../tools/opennav/", import.meta.url)
const destination = join(process.argv[2], "opennav")
await mkdir(destination, { recursive: true })
const assets = [
  "warehouse.png",
  "annotations.xml",
  "warehouse.ply",
  "warehouse.pcd",
  "warehouse.yaml",
  "warehouse.pgm",
]
const files = {
  "opennav/LICENSE": await readFile(new URL("../../LICENSE", directory)),
}
for (const name of assets) {
  const bytes = await readFile(new URL("data/" + name, directory))
  files["opennav/data/" + name] = bytes
  await writeFile(join(destination, name), bytes)
}
// Use an explicit manifest so a local ROS build or private bag is never served.
const examples = [
  "README.md",
  "generate.py",
  "perception/CMakeLists.txt",
  "perception/package.xml",
  "perception/warehouse.cpp",
  "ros/synthetic.py",
  "ros/coverage_goal.yaml",
  "ros/watch_cart.py",
  "ros/test_ros.py",
  "ros/README.md",
  "ros/plan.launch.py",
  "ros/get_path.py",
  "ros/planner.yaml",
  "ros/slam.yaml",
  "ros/ekf.yaml",
  "ros/stvl.yaml",
  "ros/npvl.yaml",
]
for (const name of examples) {
  files["opennav/" + name] = await readFile(new URL(name, directory))
}
const options = { mtime: new Date(2026, 0, 1) }
const annotations = zipSync(
  {
    "annotations.xml": files["opennav/data/annotations.xml"],
    "images/warehouse.png": files["opennav/data/warehouse.png"],
  },
  options
)
await writeFile(join(destination, "annotations.zip"), annotations)
files["opennav/data/annotations.zip"] = annotations
await writeFile(join(destination, "kit.zip"), zipSync(files, options))
