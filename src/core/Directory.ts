import { IDirectoryEntry, FileMetadata } from "../types";
import { parsePath } from "../utils/helpers";
import { FileEntry } from "./FileEntry";

export class Directory implements IDirectoryEntry {
  public name: string;
  public isDirectory: boolean;
  public children: Map<string, Directory>;
  public files: Map<string, FileEntry>;
  public parent: Directory | null;

  constructor(name: string, parent: Directory | null = null) {
    this.name = name;
    this.isDirectory = true;
    this.children = new Map();
    this.files = new Map();
    this.parent = parent;
  }

  addChild(name: string): Directory {
    if (this.children.has(name)) {
      throw new Error(`Directory '${name}' already exists in '${this.name}'`);
    }
    const child = new Directory(name, this);
    this.children.set(name, child);
    return child;
  }

  removeChild(name: string): void {
    if (!this.children.has(name)) {
      throw new Error(`Directory '${name}' not found in '${this.name}'`);
    }
    this.children.delete(name);
  }

  getChild(name: string): Directory | undefined {
    return this.children.get(name);
  }

  addFile(file: FileEntry): void {
    if (this.files.has(file.name)) {
      throw new Error(`File '${file.name}' already exists in '${this.name}'`);
    }
    this.files.set(file.name, file);
  }

  removeFile(name: string): FileEntry {
    const file = this.files.get(name);
    if (!file) {
      throw new Error(`File '${name}' not found in '${this.name}'`);
    }
    this.files.delete(name);
    return file;
  }

  getFile(name: string): FileEntry | undefined {
    return this.files.get(name);
  }

  traverse(path: string): Directory | undefined {
    if (!path || path === "" || path === "/") return this;

    const parts = parsePath(path);
    let current: Directory | undefined = this;

    for (const part of parts) {
      if (!current) return undefined;
      current = current.getChild(part);
    }
    return current;
  }

  getFullPath(): string {
    const parts: string[] = [];
    let node: Directory | null = this;
    while (node && node.parent) {
      parts.unshift(node.name);
      node = node.parent;
    }
    return "/" + parts.join("/");
  }
}
