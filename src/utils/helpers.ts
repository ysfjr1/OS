export function parsePath(path: string): string[] {
  return path.split("/").filter((segment) => segment.length > 0);
}

export function splitParentAndBase(path: string): {
  parentPath: string;
  baseName: string;
} {
  const parts = parsePath(path);
  const baseName = parts.pop() ?? "";
  const parentPath = parts.join("/");
  return { parentPath, baseName };
}

export function blocksNeeded(bytes: number, blockSize: number): number {
  return Math.ceil(bytes / blockSize);
}

export function formatDate(d: Date): string {
  return d.toLocaleString("en-US", {
    year: "numeric",
    month: "short",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
  });
}
