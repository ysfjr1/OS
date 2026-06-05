import { Block } from "./Block";
import { BlockStatus, DiskStats } from "../types";
import { Logger } from "../utils/logger";

export class Disk {
  public readonly totalBlocks: number;
  public readonly blockSize: number;
  private blocks: Block[];

  constructor(totalBlocks: number = 100, blockSize: number = 64) {
    this.totalBlocks = totalBlocks;
    this.blockSize = blockSize;
    this.blocks = Array.from(
      { length: totalBlocks },
      (_, i) => new Block(i)
    );
  }

  getBlock(index: number): Block {
    if (index < 0 || index >= this.totalBlocks) {
      throw new Error(`Block index ${index} out of range [0..${this.totalBlocks - 1}]`);
    }
    return this.blocks[index];
  }

  writeBlock(index: number, data: string): void {
    const block = this.getBlock(index);
    block.write(data);
  }

  readBlock(index: number): string {
    return this.getBlock(index).read();
  }

  freeBlock(index: number): void {
    this.getBlock(index).clear();
  }

  getFreeBlockIndices(): number[] {
    return this.blocks
      .filter((b) => b.isFree())
      .map((b) => b.id);
  }

  freeBlockCount(): number {
    return this.blocks.filter((b) => b.isFree()).length;
  }

  getStats(): DiskStats {
    const free = this.freeBlockCount();
    const used = this.totalBlocks - free;
    return {
      totalBlocks: this.totalBlocks,
      usedBlocks: used,
      freeBlocks: free,
      usagePercent: Math.round((used / this.totalBlocks) * 100),
      blockMap: this.blocks.map((b) => b.status),
    };
  }

  printBlockMap(): void {
    const chalk = require("chalk");
    Logger.header("Disk Block Map");

    const rowSize = 20;
    for (let i = 0; i < this.totalBlocks; i += rowSize) {
      const row = this.blocks.slice(i, i + rowSize);
      const visual = row
        .map((b) =>
          b.isFree()
            ? chalk.green("░")
            : chalk.red("█")
        )
        .join(" ");
      const label = `Block ${String(i).padStart(3, "0")}-${String(
        Math.min(i + rowSize - 1, this.totalBlocks - 1)
      ).padStart(3, "0")}`;
      console.log(`  ${chalk.gray(label)}  ${visual}`);
    }
    Logger.blank();
  }
}
