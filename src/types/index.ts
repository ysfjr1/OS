export enum BlockStatus {
  FREE = "FREE",
  OCCUPIED = "OCCUPIED",
}

export interface FilePermissions {
  read: boolean;
  write: boolean;
  execute: boolean;
}

export interface FileMetadata {
  name: string;
  size: number;
  blockIndices: number[];
  createdAt: Date;
  modifiedAt: Date;
  permissions: FilePermissions;
}

export interface IBlock {
  id: number;
  data: string;
  status: BlockStatus;
}

export interface IDirectoryEntry {
  name: string;
  isDirectory: boolean;
  children: Map<string, IDirectoryEntry>;
  files: Map<string, FileMetadata>;
  parent: IDirectoryEntry | null;
}

export interface DiskStats {
  totalBlocks: number;
  usedBlocks: number;
  freeBlocks: number;
  usagePercent: number;
  blockMap: BlockStatus[];
}

export interface CommandResult {
  success: boolean;
  message: string;
  data?: unknown;
}
