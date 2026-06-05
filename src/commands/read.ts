import { FileSystem } from "../core/FileSystem";
import { CommandResult } from "../types";

export function readCommand(fs: FileSystem, path: string): CommandResult {
  return fs.readFile(path);
}
