import { FileMetadata, FilePermissions } from "../types";
import { formatDate } from "../utils/helpers";

const DEFAULT_PERMISSIONS: FilePermissions = {
  read: true,
  write: true,
  execute: false,
};

export class FileEntry implements FileMetadata {
  public name: string;
  public size: number;
  public blockIndices: number[];
  public createdAt: Date;
  public modifiedAt: Date;
  public permissions: FilePermissions;

  constructor(name: string, blockIndices: number[], size: number) {
    this.name = name;
    this.size = size;
    this.blockIndices = blockIndices;
    this.createdAt = new Date();
    this.modifiedAt = new Date();
    this.permissions = { ...DEFAULT_PERMISSIONS };
  }

  updateOnWrite(newSize: number): void {
    this.size = newSize;
    this.modifiedAt = new Date();
  }

  describe(): string {
    const perms = [
      this.permissions.read ? "r" : "-",
      this.permissions.write ? "w" : "-",
      this.permissions.execute ? "x" : "-",
    ].join("");

    return (
      `${perms}  ${String(this.size).padStart(6)} bytes  ` +
      `blocks=[${this.blockIndices.join(",")}]  ` +
      `modified=${formatDate(this.modifiedAt)}  ` +
      `${this.name}`
    );
  }
}
