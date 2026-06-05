import { FileSystem } from "../core/FileSystem";
import { CommandResult } from "../types";

export function mkdirCommand(fs: FileSystem, path: string): CommandResult {
  return fs.mkdir(path);
}
