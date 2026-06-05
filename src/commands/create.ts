import { FileSystem } from "../core/FileSystem";
import { CommandResult } from "../types";

export function createCommand(fs: FileSystem, path: string): CommandResult {
  return fs.createFile(path);
}
