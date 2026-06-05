import { FileSystem } from "../core/FileSystem";
import { Logger } from "../utils/logger";
import chalk from "chalk";

export function seedFileSystem(fs: FileSystem): void {
  Logger.header("Seeding Demo File System");

  fs.mkdir("docs");
  fs.mkdir("docs/reports");
  fs.mkdir("images");
  fs.mkdir("src");
  fs.mkdir("src/core");
  fs.mkdir("src/utils");

  fs.createFile("docs/readme.txt");
  fs.writeFile(
    "docs/readme.txt",
    "Welcome to the File System Simulator! This project demonstrates core OS file system concepts including disk block management, indexed allocation, and directory trees."
  );

  fs.createFile("docs/reports/summary.txt");
  fs.writeFile(
    "docs/reports/summary.txt",
    "Quarterly report: All systems operational. Disk usage is within normal parameters."
  );

  fs.createFile("images/logo.txt");
  fs.writeFile(
    "images/logo.txt",
    "[Binary data placeholder for logo.png — 2048 bytes]"
  );

  fs.createFile("src/core/main.ts");
  fs.writeFile(
    "src/core/main.ts",
    'console.log("Hello from the simulated source code!");'
  );

  fs.createFile("src/utils/helpers.ts");
  fs.writeFile(
    "src/utils/helpers.ts",
    "export function add(a: number, b: number): number { return a + b; }"
  );

  Logger.header("Seed Complete");

  const stats = fs.getDiskStats();
  console.log(chalk.white(`  Total blocks : ${stats.totalBlocks}`));
  console.log(chalk.white(`  Used blocks  : ${stats.usedBlocks}`));
  console.log(chalk.white(`  Free blocks  : ${stats.freeBlocks}`));
  console.log(chalk.white(`  Usage        : ${stats.usagePercent}%`));
  Logger.blank();
}

if (require.main === module) {
  const fs = new FileSystem(100, 64);
  seedFileSystem(fs);
  fs.printDiskMap();

  Logger.header("Tree View");
  const treeResult = fs.tree();
  if (treeResult.data) {
    (treeResult.data as string[]).forEach((line) => console.log("  " + line));
  }
  Logger.blank();
}
