import { FileSystem } from "../core/FileSystem";
import { CommandResult } from "../types";

export function writeCommand(
  fs: FileSystem,
  path: string,
  content: string
): CommandResult {
  return fs.writeFile(path, content);
}
