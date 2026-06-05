import { IBlock, BlockStatus } from "../types";

export class Block implements IBlock {
  public id: number;
  public data: string;
  public status: BlockStatus;

  constructor(id: number) {
    this.id = id;
    this.data = "";
    this.status = BlockStatus.FREE;
  }

  /** Write data into this block and mark it occupied */
  write(content: string): void {
    this.data = content;
    this.status = BlockStatus.OCCUPIED;
  }

  /** Read the data stored in this block */
  read(): string {
    return this.data;
  }

  /** Clear the block and mark it free */
  clear(): void {
    this.data = "";
    this.status = BlockStatus.FREE;
  }

  /** Check whether the block is free */
  isFree(): boolean {
    return this.status === BlockStatus.FREE;
  }
}
