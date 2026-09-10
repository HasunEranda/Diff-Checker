# Text Diff Checker

A high-performance, developer-focused text and code diff comparison web application built with React, Tailwind CSS, `@tanstack/react-virtual`, and `jsdiff`. Modeled after the GitHub and VS Code diff viewing experience, it provides side-by-side (split) and unified comparison modes, line- and word-level diffing, background Web Worker computation, virtualized rendering for 10,000+ lines, and high-density inspection tailored for developer workflows.

---

![](https://github.com/HasunEranda/Diff-Checker/blob/main/public/UI.png)

## Features

### Comparison & Diff Engine
* **Multiple View Modes:** Switch smoothly between a Side-by-Side (Split) view and a single-column Unified view.
* **Deep Granularity:** Computes differences at line-by-line and inline word/character levels.
* **Structural JSON Diffing:** Built-in "Sort JSON" toolbar toggle recursively parses, canonicalizes, and sorts object keys before calculating differences, eliminating false positives caused by reordered keys.
* **Whitespace Character Visualization:** Toggleable "Whitespace (·␣)" mode renders faint, non-selectable glyphs for spaces (`·`) and tabs (`→`), exposing mixed indentation, tab/space mismatches, and trailing whitespace.
* **Diff Controls:** Fine-tune comparisons with toggles for whitespace handling ("Ignore WS"), letter casing ("Ignore Case"), word wrap, whitespace glyph display, and JSON key sorting.
* **Monaco-Style Gutter:** Fixed-width line numbering column with dedicated, color-coded `+` and `-` change markers.
* **Live Diff Metrics:** Real-time calculation of total additions (`+X`) and deletions (`-Y`) directly within the workspace action bar.

### Performance & Scalability
* **Virtualized Windowing (`@tanstack/react-virtual`):** Integrated across both Split (`SplitDiffView`) and Unified (`UnifiedDiffView`) modes. Rows render on-demand based on viewport visibility with dynamic height measurement (`measureElement`) and overscan buffering, keeping active DOM nodes constant (~20–35 nodes) whether viewing 50 lines or 10,000+ lines.
* **Drift-Free Split Alignment:** Paired columns in Split View are anchored inside unified virtual row containers, preventing vertical scroll desynchronization caused by variable line wrapping.
* **Background Web Worker:** Offloads compute-intensive Myers/LCS diffing, inline chunking, and statistics aggregation to a background worker (`/src/workers/diff.worker.ts`).
* **Non-Blocking UI (`useDiffWorker`):** Custom hook features monotonic job identifiers and stale-response cancellation, ensuring rapid keystrokes or setting changes never stutter the main UI thread.
* **Real-Time Telemetry:** Live indicators in the action toolbar and status bar report worker execution duration (`Worker: Xms`) and an active "Virtualized 60fps" status.

### File Handling & Ingestion
* **Drag-and-Drop Zones:** Drag files directly into either the Original or Modified input panels with an active drop overlay.
* **Manual Upload Fallback:** Standard file browser upload fallback buttons for non-drag workflows.
* **100% Client-Side Ingestion:** Employs the native HTML5 `FileReader` API for fast, private processing—no code or sensitive text ever leaves the user's browser.
* **Automatic JSON Formatting:** Automatically detects valid JSON files and pretty-prints them with 2-space indentation for clean structural comparison.
* **File Metadata Badges:** Displays active file names and sizes in KB with quick-remove (`×`) badges.
* **Sample Presets:** Built-in presets to test features on demand, including a **JSON Key-Order Reorder Test** and a **Scale Stress Test (3,000+ Lines)** to evaluate 60 FPS virtualized scrolling and worker diffing.

### Workspace & Productivity
* **Collapsible Source Drawer:** Once a diff is computed, the source input text areas automatically collapse into a slim summary bar, reclaiming vertical screen real estate for code review.
* **Fullscreen Mode:** Expands the diff comparison area across the full viewport, hiding non-essential top headers.
* **Patch Export & Clipboard Tools:** Quick-action buttons to copy raw pane text or export unified diff patches directly to the clipboard.

---

## Supported File Formats

The built-in file reader accepts text and code formats while rejecting binary files:

| Category | Supported File Types |
| :--- | :--- |
| **Plain Text & Docs** | `.txt`, `.md` |
| **Structured Data** | `.json`, `.yaml`, `.yml`, `.sql` |
| **Web Technologies** | `.js`, `.jsx`, `.ts`, `.tsx`, `.html`, `.css` |
| **Systems & Backend** | `.py`, `.java`, `.cpp`, `.go`, `.rs` |

> *Note: Binary files (such as `.pdf`, `.png`, `.jpg`, and executables) trigger warning alerts to avoid parser issues.*

---

## Tech Stack

* **Framework:** [React](https://react.dev/)
* **Virtualization:** [`@tanstack/react-virtual`](https://tanstack.com/virtual/latest)
* **Diff Engine:** [`diff` (jsdiff)](https://github.com/kpdecker/jsdiff)
* **Parallel Processing:** Web Workers API (`diff.worker.ts`)
* **Styling:** [Tailwind CSS](https://tailwindcss.com/)
* **Icons:** [Lucide React](https://lucide.dev/)
* **File Processing:** Native HTML5 Drag & Drop and `FileReader` APIs

---

## Getting Started

### Prerequisites
* Node.js (v18.0.0 or higher)
* npm, yarn, or pnpm

### Installation

1. Clone the repository:
   ```bash
   git clone https://github.com/HasunEranda/Diff-Checker.git
   cd text-diff-checker
   ```

2. Install dependencies:
   ```bash
   npm install
   ```

3. Start the local development server:
   ```bash
   npm run dev
   ```

4. Build for production:
   ```bash
   npm run build
   ```

## Usage Guide
**1. Supply Original Text:** Paste raw text or drop a file into the left panel.  

**2. Supply Modified Text:** Paste raw text or drop a revised file into the right panel.  

**3. Run Comparison:** The diff engine computes changes immediately; click "Compare" if working in manual trigger mode.  

**4. Adjust Views:** Switch between Split and Unified modes, toggle word-level highlighting, or activate Fullscreen mode as needed.  
