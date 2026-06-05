import { Disk } from "./Disk";
import { AllocationManager } from "./AllocationManager";
import { Directory } from "./Directory";
import { FileEntry } from "./FileEntry";
import { DiskStats, CommandResult } from "../types";
import { splitParentAndBase, blocksNeeded } from "../utils/helpers";
import { Logger } from "../utils/logger";

export class FileSystem {
  public readonly disk: Disk;
  private allocator: AllocationManager;
  public readonly root: Directory;
  private commandHistory: string[] = [];

  constructor(totalBlocks: number = 100, blockSize: number = 64) {
    this.disk = new Disk(totalBlocks, blockSize);
    this.allocator = new AllocationManager(this.disk);
    this.root = new Directory("root");
  }

  logCommand(cmd: string): void {
    this.commandHistory.push(cmd);
  }

  getHistory(): string[] {
    return [...this.commandHistory];
  }

  mkdir(path: string): CommandResult {
    try {
      const { parentPath, baseName } = splitParentAndBase(path);
      const parentDir = this.resolveDirectory(parentPath);
      parentDir.addChild(baseName);
      Logger.dir(`Created directory '${baseName}' in ${parentDir.getFullPath()}`);
      return { success: true, message: `Directory '${path}' created` };
    } catch (err: any) {
      Logger.error(err.message);
      return { success: false, message: err.message };
    }
  }

  ls(path: string = ""): CommandResult {
    try {
      const dir = this.resolveDirectory(path);
      const entries: string[] = [];

      for (const [name] of dir.children) {
        entries.push(`  [DIR]  ${name}/`);
      }
      for (const [, file] of dir.files) {
        entries.push(`  [FILE] ${file.describe()}`);
      }

      if (entries.length === 0) {
        entries.push("  (empty)");
      }

      const header = `Contents of ${dir.getFullPath()}`;
      return { success: true, message: header, data: entries };
    } catch (err: any) {
      Logger.error(err.message);
      return { success: false, message: err.message };
    }
  }

  tree(path: string = ""): CommandResult {
    try {
      const dir = this.resolveDirectory(path);
      const lines: string[] = [];
      this.buildTree(dir, "", true, lines);
      return { success: true, message: dir.getFullPath(), data: lines };
    } catch (err: any) {
      Logger.error(err.message);
      return { success: false, message: err.message };
    }
  }

  createFile(path: string): CommandResult {
    try {
      const { parentPath, baseName } = splitParentAndBase(path);
      const parentDir = this.resolveDirectory(parentPath);

      if (parentDir.getFile(baseName)) {
        throw new Error(`File '${baseName}' already exists in ${parentDir.getFullPath()}`);
      }

      const blocks = this.allocator.allocateBlocks(1);
      const file = new FileEntry(baseName, blocks, 0);
      parentDir.addFile(file);

      Logger.file(`Created '${baseName}' in ${parentDir.getFullPath()}`);
      return { success: true, message: `File '${path}' created` };
    } catch (err: any) {
      Logger.error(err.message);
      return { success: false, message: err.message };
    }
  }

  writeFile(path: string, content: string): CommandResult {
    try {
      const { parentPath, baseName } = splitParentAndBase(path);
      const parentDir = this.resolveDirectory(parentPath);
      const file = parentDir.getFile(baseName);

      if (!file) {
        throw new Error(`File '${baseName}' not found in ${parentDir.getFullPath()}`);
      }
      if (!file.permissions.write) {
        throw new Error(`Permission denied: '${baseName}' is not writable`);
      }

      this.allocator.freeBlocks(file.blockIndices);

      const needed = Math.max(1, blocksNeeded(content.length, this.disk.blockSize));
      const newBlocks = this.allocator.allocateBlocks(needed);

      for (let i = 0; i < needed; i++) {
        const chunk = content.slice(
          i * this.disk.blockSize,
          (i + 1) * this.disk.blockSize
        );
        this.disk.writeBlock(newBlocks[i], chunk);
      }

      file.blockIndices = newBlocks;
      file.updateOnWrite(content.length);

      Logger.file(`Wrote ${content.length} bytes to '${baseName}' using ${needed} block(s)`);
      return { success: true, message: `Wrote to '${path}'` };
    } catch (err: any) {
      Logger.error(err.message);
      return { success: false, message: err.message };
    }
  }

  readFile(path: string): CommandResult {
    try {
      const { parentPath, baseName } = splitParentAndBase(path);
      const parentDir = this.resolveDirectory(parentPath);
      const file = parentDir.getFile(baseName);

      if (!file) {
        throw new Error(`File '${baseName}' not found in ${parentDir.getFullPath()}`);
      }
      if (!file.permissions.read) {
        throw new Error(`Permission denied: '${baseName}' is not readable`);
      }

      let content = "";
      for (const idx of file.blockIndices) {
        content += this.disk.readBlock(idx);
      }

      content = content.slice(0, file.size);

      Logger.file(`Read ${file.size} bytes from '${baseName}' (${file.blockIndices.length} block(s))`);
      return { success: true, message: content, data: file };
    } catch (err: any) {
      Logger.error(err.message);
      return { success: false, message: err.message };
    }
  }

  deleteFile(path: string): CommandResult {
    try {
      const { parentPath, baseName } = splitParentAndBase(path);
      const parentDir = this.resolveDirectory(parentPath);
      const file = parentDir.removeFile(baseName);

      this.allocator.freeBlocks(file.blockIndices);

      Logger.file(`Deleted '${baseName}' — freed ${file.blockIndices.length} block(s)`);
      return { success: true, message: `File '${path}' deleted` };
    } catch (err: any) {
      Logger.error(err.message);
      return { success: false, message: err.message };
    }
  }

  getDiskStats(): DiskStats {
    return this.disk.getStats();
  }

  printDiskMap(): void {
    this.disk.printBlockMap();
  }

  private resolveDirectory(path: string): Directory {
    if (!path || path === "" || path === "/") return this.root;

    const dir = this.root.traverse(path);
    if (!dir) {
      throw new Error(`Directory '${path}' does not exist`);
    }
    return dir;
  }

  private buildTree(
    dir: Directory,
    prefix: string,
    isRoot: boolean,
    lines: string[]
  ): void {
    if (isRoot) {
      lines.push(`${dir.name}/`);
    }

    const childDirs = Array.from(dir.children.values());
    const files = Array.from(dir.files.values());
    const totalEntries = childDirs.length + files.length;
    let index = 0;

    for (const child of childDirs) {
      index++;
      const isLast = index === totalEntries;
      const connector = isLast ? "└── " : "├── ";
      const extension = isLast ? "    " : "│   ";
      lines.push(`${prefix}${connector}${child.name}/`);
      this.buildTree(child, prefix + extension, false, lines);
    }

    for (const file of files) {
      index++;
      const isLast = index === totalEntries;
      const connector = isLast ? "└── " : "├── ";
      lines.push(`${prefix}${connector}${file.name} (${file.size}B)`);
    }
  }
}
