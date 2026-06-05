# File System Simulator

> An educational CLI-based file system simulation for Operating Systems coursework.

## Overview

This project simulates core operating system file system concepts:

| Concept                   | Implementation                                     |
| ------------------------- | -------------------------------------------------- |
| **Disk Block Management** | Fixed-size block array with occupied/free tracking |
| **Indexed Allocation**    | Each file stores a list of block indices           |
| **Free Space Management** | First-fit allocation via sequential free-list scan |
| **Directory Structure**   | Tree-based hierarchy (like ext4/NTFS)              |
| **File Operations**       | Create, read, write, delete with metadata          |
| **Permissions**           | Unix-style rwx per file                            |

## Project Structure

```
src/
 ├── core/
 │    ├── Block.ts              — Single disk block (smallest storage unit)
 │    ├── Disk.ts               — Simulated disk device (array of blocks)
 │    ├── AllocationManager.ts  — Free space & block allocation logic
 │    ├── FileEntry.ts          — File metadata (inode equivalent)
 │    ├── Directory.ts          — Tree-structured directory manager
 │    └── FileSystem.ts         — High-level FS controller (orchestrator)
 │
 ├── commands/
 │    ├── create.ts             — create command handler
 │    ├── read.ts               — read command handler
 │    ├── write.ts              — write command handler
 │    ├── delete.ts             — delete command handler
 │    ├── mkdir.ts              — mkdir command handler
 │    ├── ls.ts                 — ls command handler
 │    └── tree.ts               — tree command handler
 │
 ├── utils/
 │    ├── logger.ts             — Colored CLI output
 │    └── helpers.ts            — Path parsing, block math
 │
 ├── types/
 │    └── index.ts              — All TypeScript interfaces & enums
 │
 ├── demo/
 │    └── seed.ts               — Pre-populated demo data
 │
 └── index.ts                   — Interactive CLI entry point
```

## Setup & Run

### Prerequisites

- **Node.js** v16 or higher
- **npm**

### Installation

```bash
npm install
```

### Build

```bash
npm run build
```

### Run (Interactive CLI)

```bash
npm start
# or without building:
npm run dev
```

### Run Demo Script

```bash
npm run demo
```

## CLI Commands

| Command                  | Description                       |
| ------------------------ | --------------------------------- |
| `mkdir <path>`           | Create a new directory            |
| `create <path>`          | Create an empty file              |
| `write <path> "content"` | Write content to a file           |
| `read <path>`            | Read a file's content             |
| `delete <path>`          | Delete a file and free its blocks |
| `ls [path]`              | List directory contents           |
| `tree [path]`            | Show recursive directory tree     |
| `disk-status`            | Display disk usage statistics     |
| `disk-map`               | Visual block allocation map       |
| `history`                | Show command history              |
| `seed`                   | Load demo data                    |
| `help`                   | Show available commands           |
| `clear`                  | Clear the screen                  |
| `exit`                   | Quit the simulator                |

## Sample Session

```
fs> seed
[DIR]   Created directory 'docs' in /
[DISK]  Allocated 1 block(s): [0]
[FILE]  Created 'readme.txt' in /docs
[DISK]  Freed 1 block(s): [0]
[DISK]  Allocated 3 block(s): [0, 1, 2]
[FILE]  Wrote 183 bytes to 'readme.txt' using 3 block(s)
...

fs> tree
root/
├── docs/
│   ├── reports/
│   │   └── summary.txt (87B)
│   └── readme.txt (183B)
├── images/
│   └── logo.txt (51B)
└── src/
    ├── core/
    │   └── main.ts (54B)
    └── utils/
        └── helpers.ts (67B)

fs> disk-status
  Total blocks  : 100
  Used blocks   : 12
  Free blocks   : 88
  Disk usage    : 12%
  Usage bar     : [█████░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░░]

fs> create docs/notes.txt
[DISK]  Allocated 1 block(s): [12]
[FILE]  Created 'notes.txt' in /docs

fs> write docs/notes.txt "These are my study notes for the OS exam"
[DISK]  Freed 1 block(s): [12]
[DISK]  Allocated 1 block(s): [12]
[FILE]  Wrote 40 bytes to 'notes.txt' using 1 block(s)

fs> read docs/notes.txt
[FILE]  Read 40 bytes from 'notes.txt' (1 block(s))
  Content: "These are my study notes for the OS exam"

fs> delete docs/notes.txt
[DISK]  Freed 1 block(s): [12]
[FILE]  Deleted 'notes.txt' — freed 1 block(s)
```

## Complexity Analysis

### File Operations

| Operation    | Time Complexity | Space Complexity |
| ------------ | --------------- | ---------------- |
| `createFile` | O(N + d)        | O(1)             |
| `writeFile`  | O(N + d + k)    | O(k)             |
| `readFile`   | O(d + k)        | O(S)             |
| `deleteFile` | O(d + k)        | O(1)             |

Where: N = total disk blocks, d = directory depth, k = blocks per file, S = file size

### Directory Operations

| Operation | Time Complexity | Space Complexity |
| --------- | --------------- | ---------------- |
| `mkdir`   | O(d)            | O(1)             |
| `ls`      | O(d + C)        | O(C)             |
| `tree`    | O(T)            | O(D)             |

Where: d = path depth, C = children count, T = total subtree nodes, D = max depth

### Disk Operations

| Operation           | Time Complexity | Space Complexity |
| ------------------- | --------------- | ---------------- |
| `allocateBlocks(k)` | O(N)            | O(k)             |
| `freeBlocks(k)`     | O(k)            | O(1)             |
| `readBlock`         | O(1)            | O(1)             |
| `writeBlock`        | O(1)            | O(1)             |

## Key OS Concepts Demonstrated

### 1. Disk Block Management

The simulated disk is a fixed-size array of blocks. Each block can be free or occupied, mirroring how real disks manage storage at the block level.

### 2. Indexed Allocation

Each file maintains an index of block numbers where its data is stored. This is the same strategy used by Unix inodes, allowing non-contiguous allocation.

### 3. Free Space Management

A first-fit sequential scan finds available blocks. This demonstrates the trade-off between scan speed and fragmentation.

### 4. Directory Tree Structure

Directories form a tree with parent/child relationships, supporting nested paths and full path traversal — identical to real file systems like ext4.

### 5. File Metadata (Inode)

Each file has metadata (size, timestamps, permissions, block list) stored separately from its data — the fundamental inode concept.

## Technology

- **TypeScript** — strong typing and modern OOP
- **Node.js** — runtime environment
- **chalk** — colored terminal output
