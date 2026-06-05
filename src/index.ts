/**
 * ============================================================
 *  File System Simulator — Interactive CLI
 * ============================================================
 *
 * Entry point for the interactive shell.  Run with:
 *   npm start       (after building)
 *   npm run dev     (with ts-node)
 *
 * Supported commands:
 *   mkdir <path>                 — create a directory
 *   create <path>               — create an empty file
 *   write <path> "content"      — write content to a file
 *   read <path>                 — read a file's content
 *   delete <path>               — delete a file
 *   ls [path]                   — list directory contents
 *   tree [path]                 — show directory tree
 *   disk-status                 — show disk statistics
 *   disk-map                    — visual block map
 *   history                     — command history
 *   seed                        — load demo data
 *   help                        — show this help
 *   clear                       — clear the screen
 *   exit                        — quit
 */

import * as readline from "readline";
import chalk from "chalk";

import { FileSystem } from "./core/FileSystem";
import { Logger } from "./utils/logger";

import { mkdirCommand } from "./commands/mkdir";
import { createCommand } from "./commands/create";
import { writeCommand } from "./commands/write";
import { readCommand } from "./commands/read";
import { deleteCommand } from "./commands/delete";
import { lsCommand } from "./commands/ls";
import { treeCommand } from "./commands/tree";
import { seedFileSystem } from "./demo/seed";

const fs = new FileSystem(100, 64);

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

function printBanner(): void {
  console.log(
    chalk.bold.cyan(`
  ╔═══════════════════════════════════════════════════╗
  ║        FILE SYSTEM SIMULATOR v1.0                 ║
  ║        Operating Systems — Group Assignment       ║
  ║                                                   ║
  ║   Type 'help' for available commands              ║
  ║   Type 'seed' to load demo data                   ║
  ╚═══════════════════════════════════════════════════╝
  `)
  );
}

function printHelp(): void {
  Logger.header("Available Commands");
  const cmds = [
    ["mkdir <path>", "Create a new directory"],
    ["create <path>", "Create an empty file"],
    ['write <path> "content"', "Write content to a file"],
    ["read <path>", "Read file content"],
    ["delete <path>", "Delete a file"],
    ["ls [path]", "List directory contents"],
    ["tree [path]", "Show directory tree"],
    ["disk-status", "Show disk usage statistics"],
    ["disk-map", "Visual disk block map"],
    ["history", "Show command history"],
    ["seed", "Load demo data"],
    ["help", "Show this help message"],
    ["clear", "Clear the screen"],
    ["exit", "Quit the simulator"],
  ];
  for (const [cmd, desc] of cmds) {
    console.log(`  ${chalk.green(cmd.padEnd(28))} ${chalk.gray(desc)}`);
  }
  Logger.blank();
}

function parseInput(input: string): { command: string; args: string[] } {
  const tokens: string[] = [];
  const regex = /[^\s"]+|"([^"]*)"/gi;
  let match: RegExpExecArray | null;

  while ((match = regex.exec(input)) !== null) {
    tokens.push(match[1] !== undefined ? match[1] : match[0]);
  }

  const command = (tokens.shift() ?? "").toLowerCase();
  return { command, args: tokens };
}

function handleCommand(input: string): boolean {
  const trimmed = input.trim();
  if (!trimmed) return true;

  fs.logCommand(trimmed);
  const { command, args } = parseInput(trimmed);

  switch (command) {
    case "mkdir": {
      if (!args[0]) {
        Logger.error("Usage: mkdir <path>");
        break;
      }
      mkdirCommand(fs, args[0]);
      break;
    }

    case "create": {
      if (!args[0]) {
        Logger.error("Usage: create <path>");
        break;
      }
      createCommand(fs, args[0]);
      break;
    }

    case "write": {
      if (!args[0] || args[1] === undefined) {
        Logger.error('Usage: write <path> "content"');
        break;
      }
      writeCommand(fs, args[0], args.slice(1).join(" "));
      break;
    }

    case "read": {
      if (!args[0]) {
        Logger.error("Usage: read <path>");
        break;
      }
      const result = readCommand(fs, args[0]);
      if (result.success) {
        Logger.blank();
        console.log(chalk.white(`  Content: "${result.message}"`));
        Logger.blank();
      }
      break;
    }

    case "delete": {
      if (!args[0]) {
        Logger.error("Usage: delete <path>");
        break;
      }
      deleteCommand(fs, args[0]);
      break;
    }

    case "ls": {
      const lsResult = lsCommand(fs, args[0] || "");
      if (lsResult.success) {
        Logger.header(lsResult.message);
        if (lsResult.data) {
          (lsResult.data as string[]).forEach((line) => console.log(line));
        }
        Logger.blank();
      }
      break;
    }

    case "tree": {
      const treeResult = treeCommand(fs, args[0] || "");
      if (treeResult.success) {
        Logger.header(`Tree: ${treeResult.message}`);
        if (treeResult.data) {
          (treeResult.data as string[]).forEach((line) =>
            console.log("  " + line)
          );
        }
        Logger.blank();
      }
      break;
    }

    case "disk-status": {
      const stats = fs.getDiskStats();
      Logger.header("Disk Status");
      console.log(chalk.white(`  Total blocks  : ${stats.totalBlocks}`));
      console.log(chalk.white(`  Used blocks   : ${stats.usedBlocks}`));
      console.log(chalk.white(`  Free blocks   : ${stats.freeBlocks}`));
      console.log(chalk.white(`  Disk usage    : ${stats.usagePercent}%`));

      const barWidth = 40;
      const filled = Math.round((stats.usagePercent / 100) * barWidth);
      const bar =
        chalk.red("█".repeat(filled)) +
        chalk.green("░".repeat(barWidth - filled));
      console.log(chalk.white(`  Usage bar     : [${bar}${chalk.white("]")}`));
      Logger.blank();
      break;
    }

    case "disk-map": {
      fs.printDiskMap();
      break;
    }

    case "history": {
      const history = fs.getHistory();
      Logger.header("Command History");
      if (history.length === 0) {
        console.log("  (no commands yet)");
      } else {
        history.forEach((cmd, i) => {
          console.log(chalk.gray(`  ${String(i + 1).padStart(3)}.  `) + cmd);
        });
      }
      Logger.blank();
      break;
    }

    case "seed": {
      seedFileSystem(fs);
      break;
    }

    case "help": {
      printHelp();
      break;
    }

    case "clear": {
      console.clear();
      printBanner();
      break;
    }

    case "exit":
    case "quit": {
      Logger.info("Shutting down File System Simulator. Goodbye!");
      return false;
    }

    default: {
      Logger.error(`Unknown command: '${command}'. Type 'help' for usage.`);
    }
  }

  return true;
}

function prompt(): void {
  rl.question(chalk.yellow("fs> "), (answer) => {
    const shouldContinue = handleCommand(answer);
    if (shouldContinue) {
      prompt();
    } else {
      rl.close();
      process.exit(0);
    }
  });
}

printBanner();
prompt();
