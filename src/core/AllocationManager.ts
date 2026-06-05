import { Disk } from "./Disk";
import { Logger } from "../utils/logger";

export class AllocationManager {
  private disk: Disk;

  constructor(disk: Disk) {
    this.disk = disk;
  }

  allocateBlocks(count: number): number[] {
    const freeIndices = this.disk.getFreeBlockIndices();

    if (freeIndices.length < count) {
      throw new Error(
        `Insufficient disk space: requested ${count} blocks but only ${freeIndices.length} free`
      );
    }

    const allocated = freeIndices.slice(0, count);

    for (const idx of allocated) {
      this.disk.writeBlock(idx, "");
    }

    Logger.disk(
      `Allocated ${count} block(s): [${allocated.join(", ")}]`
    );
    return allocated;
  }

  freeBlocks(indices: number[]): void {
    for (const idx of indices) {
      this.disk.freeBlock(idx);
    }
    Logger.disk(
      `Freed ${indices.length} block(s): [${indices.join(", ")}]`
    );
  }

  availableBlocks(): number {
    return this.disk.freeBlockCount();
  }
}
