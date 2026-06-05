import { FileSystem } from "../core/FileSystem";
import { CommandResult } from "../types";

export function deleteCommand(fs: FileSystem, path: string): CommandResult {
  return fs.deleteFile(path);
}
