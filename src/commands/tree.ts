import { FileSystem } from "../core/FileSystem";
import { CommandResult } from "../types";

export function treeCommand(fs: FileSystem, path: string = ""): CommandResult {
  return fs.tree(path);
}
