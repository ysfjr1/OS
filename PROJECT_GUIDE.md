# File System Simulator — In-Depth Project Guide

> **Operating Systems Course — Group Assignment**  
> An educational simulation of how a real operating system manages files, directories, and disk storage.

---

## Table of Contents

1. [What Is This Project?](#what-is-this-project)
2. [Why Does This Matter in OS?](#why-does-this-matter-in-os)
3. [High-Level Architecture](#high-level-architecture)
4. [Core Terminology](#core-terminology)
5. [Layer-by-Layer Breakdown](#layer-by-layer-breakdown)
6. [How Data Is Stored on Disk](#how-data-is-stored-on-disk)
7. [Directory Tree Structure](#directory-tree-structure)
8. [File Operations — Step by Step](#file-operations--step-by-step)
9. [Allocation Strategy](#allocation-strategy)
10. [CLI Commands Reference](#cli-commands-reference)
11. [Project File Structure](#project-file-structure)
12. [Running the Simulator](#running-the-simulator)
13. [Worked Example Walkthrough](#worked-example-walkthrough)
14. [Complexity Analysis](#complexity-analysis)
15. [Comparison to Real Operating Systems](#comparison-to-real-operating-systems)
16. [Limitations & Design Choices](#limitations--design-choices)

---

## What Is This Project?

This project is a **File System Simulator** — a command-line program written in TypeScript that models how an operating system stores and manages files on a disk.

It is **not** a real file system that writes to your computer's hard drive. Instead, everything lives **in memory** (RAM). The "disk" is a simulated array of fixed-size storage units called **blocks**.

You interact with it through a shell prompt (`fs>`) using familiar commands:

```
mkdir docs
create docs/readme.txt
write docs/readme.txt "Hello, world!"
read docs/readme.txt
ls docs
tree
disk-status
disk-map
```

The simulator demonstrates three fundamental OS concepts:

| Concept | What the simulator shows |
|---------|--------------------------|
| **Disk block management** | Fixed-size storage units, free/occupied tracking |
| **Indexed file allocation** | Each file stores a list of which blocks it owns |
| **Hierarchical directories** | Tree-structured folders like Unix/Linux/Windows |

---

## Why Does This Matter in OS?

In a real computer, when you save a file, the OS does not simply "put bytes somewhere." It must answer several questions:

1. **Where on the physical disk should the data go?** → Block allocation
2. **How does the OS remember which blocks belong to which file?** → File metadata (like an inode)
3. **How do users organize files?** → Directory tree
4. **How does the OS find a file when you type a path?** → Path traversal

This project answers all four questions in a simplified, visible way. Every allocation, write, and free operation is logged to the terminal so you can **see** the OS working.

---

## High-Level Architecture

The project follows a **layered design** — each layer has one job and talks only to the layers directly below it.

```
┌─────────────────────────────────────────────────────────┐
│                    CLI (index.ts)                      │
│         User types commands → parse → dispatch           │
└────────────────────────┬────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────┐
│              Command Modules (commands/)                 │
│    mkdir, create, write, read, delete, ls, tree          │
│         Thin wrappers — delegate to FileSystem           │
└────────────────────────┬────────────────────────────────┘
                         │
┌────────────────────────▼────────────────────────────────┐
│              FileSystem (core/FileSystem.ts)           │
│   Orchestrates everything: files, dirs, disk stats     │
│         THE main API — commands only talk here         │
└──────────┬─────────────────────────────┬────────────────┘
           │                             │
┌──────────▼──────────┐    ┌───────────▼───────────────┐
│  Directory (tree)   │    │  AllocationManager         │
│  FileEntry (meta)   │    │  Finds & frees blocks      │
└─────────────────────┘    └───────────┬───────────────┘
                                       │
                           ┌───────────▼───────────────┐
                           │  Disk (array of Blocks)    │
                           │  Raw block read/write/free │
                           └───────────────────────────┘
```

**Key design principle:** Separation of concerns.

- `Disk` knows about blocks, not files.
- `AllocationManager` knows about free space, not directory paths.
- `Directory` knows about the tree, not raw disk I/O.
- `FileSystem` ties everything together.

---

## Core Terminology

### Block

A **block** is the **smallest unit of storage** on the simulated disk.

- In this project: each block holds up to **64 characters** (configurable).
- In a real OS: blocks are typically **4 KB** (4096 bytes).
- Each block has:
  - An **ID** (index: 0, 1, 2, … 99)
  - **Data** (the actual content stored)
  - **Status** (`FREE` or `OCCUPIED`)

Think of blocks like **lockers in a hallway**. Each locker has a number, can hold a fixed amount of stuff, and is either empty or in use.

```
Block 0:  [FREE]     data=""
Block 1:  [OCCUPIED] data="Welcome to the File System Simul"
Block 2:  [OCCUPIED] data="ator! This project demonstrates"
Block 3:  [FREE]     data=""
...
```

### Disk

The **disk** is the entire collection of blocks — a flat array of 100 blocks (by default).

```
Disk = [ Block₀, Block₁, Block₂, … Block₉₉ ]
```

The disk handles only low-level operations:
- `writeBlock(index, data)` — write to one block
- `readBlock(index)` — read from one block
- `freeBlock(index)` — clear a block and mark it free

It does **not** know what a "file" or "directory" is.

### Indexed Allocation

This project uses **indexed allocation** — one of the classic file allocation methods taught in OS courses.

Each file keeps a list (an **index**) of which block numbers it owns:

```
File: readme.txt
  blockIndices: [1, 2, 5]
  size: 95 bytes
```

To read the file, the OS reads blocks 1, then 2, then 5, and concatenates the data.

Other allocation methods (not used here, but good to know):

| Method | How it works | Used in this project? |
|--------|--------------|----------------------|
| **Contiguous** | File occupies consecutive blocks | No |
| **Linked** | Each block points to the next | No |
| **Indexed** | File has a table of block numbers | **Yes** |

### FileEntry (Inode Analog)

A **FileEntry** is the **metadata record** for one file. It is analogous to an **inode** in Unix/Linux.

It stores:
- `name` — filename
- `size` — file size in bytes
- `blockIndices` — which disk blocks hold the data
- `createdAt` / `modifiedAt` — timestamps
- `permissions` — read/write/execute flags (Unix-style `rwx`)

It does **not** store the actual file content. Content lives on disk blocks; the FileEntry only points to them.

```
┌─────────────────┐         ┌──────────────────────────┐
│   FileEntry     │         │   Disk Blocks            │
│  name: readme   │──────►  │  Block 1: "Welcome to..."│
│  size: 95       │         │  Block 2: "ator! This..."│
│  blocks: [1,2]  │         └──────────────────────────┘
└─────────────────┘
```

### Directory

A **directory** is a node in a **tree structure** that can contain:
- **Child directories** (subfolders)
- **Files** (FileEntry metadata records)

```
root/
├── docs/
│   ├── readme.txt
│   └── reports/
│       └── summary.txt
├── images/
│   └── logo.txt
└── src/
    ├── core/
    │   └── main.ts
    └── utils/
        └── helpers.ts
```

Each directory is implemented as a `Directory` object with:
- `children: Map<string, Directory>` — subdirectories
- `files: Map<string, FileEntry>` — files in this folder
- `parent: Directory | null` — link back up the tree

### AllocationManager

The **AllocationManager** sits between `FileSystem` and `Disk`. Its job:

1. **Allocate** — find free blocks and reserve them for a file
2. **Free** — return blocks to the free pool when a file is deleted or rewritten

It uses a **First-Fit** strategy: scan the free block list from the beginning and take the first N available blocks.

### FileSystem

The **FileSystem** class is the **brain** of the project. It:
- Owns the `Disk`, `AllocationManager`, and `root` directory
- Exposes all high-level operations (`createFile`, `writeFile`, `mkdir`, etc.)
- Is the **only** class that command modules interact with

### BlockStatus

Every block is either:
- `FREE` — available for allocation
- `OCCUPIED` — currently assigned to a file

---

## Layer-by-Layer Breakdown

### 1. Block (`src/core/Block.ts`)

The atomic storage unit.

```typescript
class Block {
  id: number;           // Block number (0–99)
  data: string;         // Content stored in this block
  status: BlockStatus;  // FREE or OCCUPIED

  write(content)  // Store data, mark OCCUPIED
  read()          // Return stored data
  clear()         // Empty data, mark FREE
  isFree()        // Check availability
}
```

**Time complexity:** All operations are **O(1)**.

### 2. Disk (`src/core/Disk.ts`)

Models a physical disk device as an array of blocks.

**Configuration (set at startup):**
- `totalBlocks = 100` — disk has 100 blocks
- `blockSize = 64` — each block holds 64 characters

```typescript
// Created in index.ts:
const fs = new FileSystem(100, 64);
```

**Key methods:**

| Method | Purpose | Complexity |
|--------|---------|------------|
| `getBlock(index)` | Get block by ID | O(1) |
| `writeBlock(index, data)` | Write to block | O(1) |
| `readBlock(index)` | Read from block | O(1) |
| `freeBlock(index)` | Clear block | O(1) |
| `getFreeBlockIndices()` | List all free block IDs | O(N) |
| `getStats()` | Disk usage statistics | O(N) |
| `printBlockMap()` | Visual █/░ map | O(N) |

### 3. AllocationManager (`src/core/AllocationManager.ts`)

Handles **which** blocks to use — not **what** to store in them.

**Allocate flow:**
1. Get list of all free block indices from Disk
2. Check if enough blocks are available
3. Take the first N free blocks (First-Fit)
4. Mark them as occupied (write empty string)
5. Return the list of allocated indices

**Free flow:**
1. For each index in the list, call `disk.freeBlock(index)`
2. Blocks become available again

### 4. FileEntry (`src/core/FileEntry.ts`)

Metadata-only record for a file.

```typescript
class FileEntry {
  name: string;
  size: number;              // bytes
  blockIndices: number[];    // indexed allocation list
  createdAt: Date;
  modifiedAt: Date;
  permissions: FilePermissions;  // { read, write, execute }
}
```

Default permissions: `rwx` = `rw-` (read and write allowed, no execute).

The `describe()` method produces `ls`-style output:
```
rw-      95 bytes  blocks=[1,2]  modified=Jun 05, 2026, 10:30:00 AM  readme.txt
```

### 5. Directory (`src/core/Directory.ts`)

Tree node for folder hierarchy.

**Path traversal** (`traverse(path)`):
1. Split path into components: `"docs/reports"` → `["docs", "reports"]`
2. Start at current directory
3. For each component, follow `children` map
4. Return the final directory, or `undefined` if not found

**Complexity:** O(d) where d = path depth.

### 6. FileSystem (`src/core/FileSystem.ts`)

The orchestrator. Every user-facing operation flows through here.

**Internal helpers:**
- `resolveDirectory(path)` — convert a path string to a `Directory` object
- `splitParentAndBase(path)` — `"docs/readme.txt"` → parent=`"docs"`, name=`"readme.txt"`
- `buildTree()` — recursive tree rendering for the `tree` command

---

## How Data Is Stored on Disk

### Block Size and Multi-Block Files

If a file's content is longer than one block (64 characters), it spans multiple blocks.

**Formula:**
```
blocksNeeded = ceil(fileSize / blockSize)
```

**Example:** A 95-byte file with 64-char blocks:
```
blocksNeeded = ceil(95 / 64) = ceil(1.48) = 2 blocks
```

**Writing across blocks:**
```
Content: "Welcome to the File System Simulator! This project demonstrates..."

Block 1 ← characters 0–63:   "Welcome to the File System Simulator! This project demonst"
Block 2 ← characters 64–95:  "rates core OS file system concepts including disk block"
```

The slicing logic in `writeFile`:
```typescript
for (let i = 0; i < needed; i++) {
  const chunk = content.slice(
    i * blockSize,       // start index
    (i + 1) * blockSize  // end index
  );
  disk.writeBlock(newBlocks[i], chunk);
}
```

**Reading across blocks:**
```typescript
let content = "";
for (const idx of file.blockIndices) {
  content += disk.readBlock(idx);
}
content = content.slice(0, file.size);  // trim padding from last block
```

The last block may be partially filled. The `size` field tells us exactly how many bytes are valid, so we trim any leftover space.

### Visual: File on Disk

```
File: docs/readme.txt (95 bytes, blocks [1, 2])

Disk:
  [0] ░ FREE
  [1] █ "Welcome to the File System Simulator! This project demonst"
  [2] █ "rates core OS file system concepts including disk block"
  [3] ░ FREE
  ...
```

---

## Directory Tree Structure

Directories form a **tree** (specifically, an N-ary tree where each node can have many children).

```
                    root
                   /  |  \
               docs images src
               /          /    \
          reports      core   utils
            |
         summary.txt
```

**In memory**, this is NOT stored on disk blocks. The directory tree is a set of linked `Directory` objects in RAM. Only **file content** goes on disk blocks.

In a real OS, directory entries ARE stored on disk (as special files or fixed structures). This simulator simplifies that — directories are purely in-memory for clarity.

**Path resolution example** for `docs/reports/summary.txt`:

```
1. splitParentAndBase → parent="docs/reports", base="summary.txt"
2. resolveDirectory("docs/reports"):
   - root.traverse("docs/reports")
   - root → children["docs"] → children["reports"]
3. parentDir.getFile("summary.txt") → FileEntry
4. Read blocks from FileEntry.blockIndices
```

---

## File Operations — Step by Step

### Create File (`create <path>`)

```
User: create docs/readme.txt
```

| Step | What happens |
|------|--------------|
| 1 | Split path → parent=`docs`, name=`readme.txt` |
| 2 | Resolve `docs` directory (must exist) |
| 3 | Check file doesn't already exist |
| 4 | Allocate **1 block** (minimum, even for empty file) |
| 5 | Create `FileEntry` with size=0, blockIndices=[allocated] |
| 6 | Add FileEntry to `docs.files` map |

**Result:** Empty file exists, 1 disk block reserved.

---

### Write File (`write <path> "content"`)

```
User: write docs/readme.txt "Hello, world!"
```

| Step | What happens |
|------|--------------|
| 1 | Locate file in directory tree |
| 2 | Check write permission |
| 3 | **Free old blocks** (if file was written before) |
| 4 | Calculate blocks needed: `ceil(13 / 64) = 1` |
| 5 | Allocate 1 new block |
| 6 | Write content chunk into block |
| 7 | Update FileEntry: new blockIndices, size=13, modifiedAt |

**Important:** Every write **re-allocates** blocks. Old blocks are freed first. This is a simplification — real OSes often try to reuse blocks in place.

---

### Read File (`read <path>`)

| Step | What happens |
|------|--------------|
| 1 | Locate file in directory tree |
| 2 | Check read permission |
| 3 | For each block index in `file.blockIndices`, read from disk |
| 4 | Concatenate all block data |
| 5 | Trim to `file.size` bytes |
| 6 | Return content to CLI for display |

---

### Delete File (`delete <path>`)

| Step | What happens |
|------|--------------|
| 1 | Locate and remove FileEntry from parent directory |
| 2 | Free all blocks in `file.blockIndices` |
| 3 | Blocks return to FREE status — available for reuse |

**Note:** There is no `rmdir` command. Directories can be created but not deleted in this version.

---

### Create Directory (`mkdir <path>`)

| Step | What happens |
|------|--------------|
| 1 | Split path → parent path + new folder name |
| 2 | Resolve parent directory (must exist) |
| 3 | Create new `Directory` object |
| 4 | Add to parent's `children` map |

**Note:** `mkdir` does NOT create intermediate directories. `mkdir docs/reports` fails if `docs` doesn't exist. You must `mkdir docs` first.

---

## Allocation Strategy

### First-Fit Sequential Scan

When a file needs N blocks:

1. Scan all blocks from index 0 upward
2. Collect indices where `status === FREE`
3. Take the first N from that list
4. Mark them occupied

```
Free blocks: [3, 7, 12, 15, 20, ...]
Request: 2 blocks
Allocated: [3, 7]
```

### What Happens on Disk Full?

If a write needs 3 blocks but only 2 are free:

```
Error: Insufficient disk space: requested 3 blocks but only 2 free
```

### Fragmentation

Because First-Fit takes the first available blocks, files end up scattered across the disk:

```
Block:  0  1  2  3  4  5  6  7  8  9
        ░  █  █  ░  █  ░  ░  █  ░  ░
           fileA    fileB    fileC
```

This is called **external fragmentation** — free space exists but is not contiguous. Indexed allocation handles this fine because files don't need consecutive blocks.

---

## CLI Commands Reference

| Command | Syntax | Description |
|---------|--------|-------------|
| `mkdir` | `mkdir <path>` | Create a directory |
| `create` | `create <path>` | Create an empty file (allocates 1 block) |
| `write` | `write <path> "content"` | Write content to a file |
| `read` | `read <path>` | Read and display file content |
| `delete` | `delete <path>` | Delete a file and free its blocks |
| `ls` | `ls [path]` | List directory contents (default: root) |
| `tree` | `tree [path]` | Recursive directory tree view |
| `disk-status` | `disk-status` | Show total/used/free blocks and usage % |
| `disk-map` | `disk-map` | Visual block map (█ = used, ░ = free) |
| `history` | `history` | Show all commands entered this session |
| `seed` | `seed` | Load pre-built demo file system |
| `help` | `help` | Show command list |
| `clear` | `clear` | Clear terminal and reprint banner |
| `exit` | `exit` | Quit the simulator |

### Path Rules

- Paths use forward slashes: `docs/reports/summary.txt`
- No leading slash required: `docs/readme.txt` (not `/docs/readme.txt`)
- Parent directories must exist before creating nested items
- Paths are case-sensitive

### Quoted Content

The `write` command supports quoted strings:
```
write docs/readme.txt "Hello, world!"
write docs/readme.txt "Content with spaces and special chars!"
```

---

## Project File Structure

```
src/
├── index.ts                  # CLI entry point, command dispatcher
├── types/
│   └── index.ts              # Interfaces, enums (BlockStatus, FileMetadata, etc.)
├── core/
│   ├── Block.ts              # Single disk block
│   ├── Disk.ts               # Block array (simulated disk device)
│   ├── AllocationManager.ts  # Block allocation / deallocation
│   ├── FileEntry.ts          # File metadata (inode analog)
│   ├── Directory.ts          # Directory tree node
│   └── FileSystem.ts         # Main orchestrator
├── commands/
│   ├── mkdir.ts              # mkdir command handler
│   ├── create.ts             # create command handler
│   ├── write.ts              # write command handler
│   ├── read.ts               # read command handler
│   ├── delete.ts             # delete command handler
│   ├── ls.ts                 # ls command handler
│   └── tree.ts               # tree command handler
├── utils/
│   ├── helpers.ts            # Path parsing, block math, date formatting
│   └── logger.ts             # Colored console output
└── demo/
    └── seed.ts               # Pre-populated demo data
```

### Data Flow for a Write Command

```
User types: write docs/readme.txt "Hello"
       │
       ▼
index.ts → parseInput() → command="write", args=["docs/readme.txt", "Hello"]
       │
       ▼
commands/write.ts → writeCommand(fs, path, content)
       │
       ▼
FileSystem.writeFile(path, content)
       ├── splitParentAndBase() → parent="docs", base="readme.txt"
       ├── resolveDirectory("docs") → Directory object
       ├── getFile("readme.txt") → FileEntry
       ├── allocator.freeBlocks(old indices)
       ├── allocator.allocateBlocks(needed)
       ├── disk.writeBlock(index, chunk) for each block
       └── file.updateOnWrite(size)
       │
       ▼
Logger prints: [FILE] Wrote 5 bytes to 'readme.txt' using 1 block(s)
              [DISK] Allocated 1 block(s): [3]
```

---

## Running the Simulator

### Prerequisites

- Node.js installed
- Dependencies installed: `npm install`

### Commands

```bash
# Development mode (runs TypeScript directly)
npm run dev

# Build then run
npm run build
npm start

# Run demo seed script (creates sample data + prints disk map)
npm run demo
```

### Recommended First Session

```
fs> seed          # Load demo directories and files
fs> tree          # See the full directory structure
fs> disk-map      # See which blocks are used
fs> disk-status   # See usage statistics
fs> read docs/readme.txt
fs> ls docs
```

---

## Worked Example Walkthrough

Let's trace creating and writing a file from scratch on a fresh disk (100 blocks, all free).

### Step 1: Create directory

```
fs> mkdir docs
```

- `root.addChild("docs")` creates a new Directory node
- No disk blocks used (directories are in-memory only)

### Step 2: Create empty file

```
fs> create docs/hello.txt
```

- Allocate 1 block → gets block `[0]` (first free)
- Create FileEntry: `{ name: "hello.txt", size: 0, blockIndices: [0] }`
- Disk: block 0 is OCCUPIED (but empty)

```
Disk: [█ ░ ░ ░ ░ ░ ░ ░ ░ ░ ...]
       0
```

### Step 3: Write content

```
fs> write docs/hello.txt "Hello, File System!"
```

- Content length = 20 bytes
- Blocks needed = ceil(20/64) = 1
- Free old block [0], allocate new block [0] (still first free)
- Write "Hello, File System!" into block 0
- Update FileEntry: size=20

### Step 4: Write a longer file

```
fs> create docs/big.txt
fs> write docs/big.txt "A" repeated 100 times
```

- Blocks needed = ceil(100/64) = 2
- Allocate blocks [1, 2]
- Block 1 gets chars 0–63, Block 2 gets chars 64–99

```
Disk: [█ █ █ ░ ░ ░ ░ ░ ░ ░ ...]
       0 1 2
       hello  big.txt (2 blocks)
```

### Step 5: Delete a file

```
fs> delete docs/hello.txt
```

- Remove FileEntry from docs.files
- Free block [0]
- Block 0 is FREE again

```
Disk: [░ █ █ ░ ░ ░ ░ ░ ░ ░ ...]
       0 1 2
          big.txt only
```

### Step 6: Check status

```
fs> disk-status
  Total blocks  : 100
  Used blocks   : 2
  Free blocks   : 98
  Disk usage    : 2%
```

---

## Complexity Analysis

| Operation | Time | Space | Notes |
|-----------|------|-------|-------|
| `createFile` | O(N + d) | O(1) | N = scan for free blocks, d = path depth |
| `writeFile` | O(N + d + k) | O(k) | k = blocks written |
| `readFile` | O(d + k) | O(S) | S = file size |
| `deleteFile` | O(d + k) | O(1) | k = blocks freed |
| `mkdir` | O(d) | O(1) | |
| `ls` | O(d + C) | O(C) | C = children count |
| `tree` | O(T) | O(D) | T = total nodes, D = max depth |
| `getDiskStats` | O(N) | O(N) | N = total blocks |

Where:
- **N** = total blocks on disk (100)
- **d** = directory path depth
- **k** = number of blocks a file uses
- **B** = block size (64)
- **S** = file size in bytes

---

## Comparison to Real Operating Systems

| Feature | This Simulator | Real OS (e.g., ext4, NTFS) |
|---------|---------------|---------------------------|
| Storage medium | In-memory array | Physical disk / SSD |
| Block size | 64 characters | 4 KB (4096 bytes) |
| Directory storage | In-memory tree | Stored on disk as special files |
| File metadata | FileEntry object | Inode on disk |
| Allocation | Indexed (in-memory list) | Indexed (inode block pointers) |
| Permissions | Simple rwx booleans | Full Unix permission model + ACLs |
| Persistence | Lost when program exits | Survives reboots |
| Journaling | None | ext4/NTFS have write-ahead logs |
| Caching | None | Buffer cache / page cache |
| Multi-user | None | User IDs, ownership, groups |

### Unix Inode Parallel

```
Unix Inode                    FileEntry (this project)
─────────────────────────     ─────────────────────────
i_ino   (inode number)        (no inode number)
i_size  (file size)       →   size
i_block[] (block pointers)→   blockIndices
i_atime (access time)         (not tracked)
i_mtime (modify time)     →   modifiedAt
i_ctime (create time)     →   createdAt
i_mode  (permissions)     →   permissions
```

---

## Limitations & Design Choices

These are intentional simplifications for an educational project:

1. **No persistence** — Everything is lost when you exit. A real file system writes metadata and data to persistent storage.

2. **Directories not on disk** — Only file content uses blocks. Real OSes store directory entries on disk too.

3. **No directory deletion** — You can `mkdir` but not `rmdir`. Files can be deleted but empty directories remain.

4. **Write always re-allocates** — Every `write` frees old blocks and allocates new ones, even if the new content would fit in the same number of blocks.

5. **No sub-directory creation in one step** — `mkdir a/b/c` fails unless `a` and `a/b` already exist.

6. **Character-based block size** — Real disks measure in bytes. This project uses string length (characters) for readability in demos.

7. **No file growth/shrink optimization** — Real OSes may extend files in place or use indirect blocks for very large files.

8. **Single-user, no locking** — No concurrent access control.

9. **Minimum 1 block per file** — Even a completely empty file reserves 1 block after `create`.

10. **First-Fit only** — Real OSes may use Best-Fit, Worst-Fit, or more sophisticated free-space management (bitmaps, buddy systems).

---

## Quick Reference: Mental Model

```
┌──────────────────────────────────────────────────────────────┐
│                         YOUR PROGRAM                         │
│                                                              │
│   ┌─────────────┐    ┌──────────────┐    ┌───────────────┐  │
│   │  Directory  │    │  FileEntry   │    │     Disk      │  │
│   │    Tree     │───►│  (metadata)  │───►│   (blocks)    │  │
│   │  (folders)  │    │  name, size  │    │  actual data  │  │
│   │             │    │  block list  │    │               │  │
│   └─────────────┘    └──────────────┘    └───────────────┘  │
│         ▲                                        ▲           │
│         │                                        │           │
│   "Where is          "Which blocks         "What bytes       │
│    the file?"         does it use?"         are stored?"      │
│                                                              │
│   ┌──────────────────────────────────────────────────────┐   │
│   │              AllocationManager                      │   │
│   │         "Which blocks are free right now?"            │   │
│   └──────────────────────────────────────────────────────┘   │
└──────────────────────────────────────────────────────────────┘
```

**Three questions every file operation answers:**

1. **WHERE in the tree?** → Directory traversal
2. **WHICH blocks?** → FileEntry.blockIndices / AllocationManager
3. **WHAT data?** → Disk block read/write

---

*This guide covers the complete `src/` codebase of the File System Simulator v1.0. For hands-on learning, run `npm run dev`, type `seed`, then explore with `tree`, `disk-map`, and `disk-status`.*
