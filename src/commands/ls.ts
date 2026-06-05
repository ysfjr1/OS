import { FileSystem } from "../core/FileSystem";
import { CommandResult } from "../types";

export function lsCommand(fs: FileSystem, path: string = ""): CommandResult {
  return fs.ls(path);
}
