# 📋 TODO Hub – Never Lose Track of Your Work Again

Have you ever written a TODO comment, then six months later wondered where it went? Yeah. Me too. That's what TODO Hub fixes.

This is a **real VS Code extension** that hunts down all your TODO, FIXME, HACK, BUG, and NOTE comments scattered across your codebase and brings them into one clean, organized view right in VS Code. Click a comment to jump straight to it. No more "wait where was that?" moments.

## The Problem We're Solving

When you're in the zone coding, you leave breadcrumbs: `// TODO: refactor this`, `// FIXME: edge case`, `// HACK: this will break if...` Those comments carry important context about what needs doing, but they're hidden in 50+ files across your project. By the time you need that list for a sprint planning or code review, the comments are lost to history.

**TODO Hub brings all that context into VS Code's sidebar** where it belongs—searchable, sortable, and a single click away from the code.

## What Can It Do?

✅ **Auto-discovers** TODO/FIXME/HACK/BUG/NOTE comments in your entire workspace  
✅ **Groups them by severity** so critical bugs show up first  
✅ **Refreshes instantly** when you save files (no manual refresh needed)  
✅ **Opens comments** at the exact line with one click  
✅ **Copies a Markdown summary** to your clipboard for PR descriptions or standups  
✅ **Handles large codebases** smartly—skips huge node_modules, build artifacts, etc.  
✅ **Fully configurable**—choose which file types to scan, which directories to ignore

## Get It Running in 3 Minutes

### Prerequisites

Node.js 18+ and VS Code 1.90+

### Installation

```bash
# 1. Install dependencies
npm install

# 2. Compile TypeScript
npm run compile

# 3. Open in VS Code and hit F5
# (This opens an Extension Development Host where TODO Hub runs)
```

Once the dev window opens, open any folder with code files. Look for the **TODO Hub** icon in the Activity Bar (left sidebar). You should see your TODOs grouped by type.

### First Time Setup

- Open the extension in a project with some TODO comments
- You should see them instantly in the TODO Hub panel
- Click any item to jump to that line in your code
- Right-click `Refresh Index` if you add new comments

## How It's Built

This isn't a quick hack—it's a **properly structured TypeScript codebase** that separates concerns:

```
src/
├── services/
│   ├── todoParser.ts          # Extracts TODO comments (testable)
│   ├── workspaceScanner.ts    # Finds and reads files (scalable)
│   └── todoIndexService.ts    # Orchestrates caching + events
├── providers/
│   └── todoTreeDataProvider.ts  # Renders the UI tree
├── commands/
│   └── registerCommands.ts    # Wires up user interactions
└── extension.ts               # Entry point
```

This modular design means:
- **Easy to test** – parser is pure functions
- **Easy to extend** – want to add Git blame? Drop it in another service
- **Easy to scale** – services are independent, can be swapped

## Commands You Can Use

- **TODO Hub: Refresh Index** – Force a full re-scan (usually auto-triggered on save)
- **TODO Hub: Copy Markdown Summary** – Copies all TODOs in Markdown format to clipboard (great for sharing)
- **TODO Hub: Open Item** – Jumps to a TODO comment (works when you click an item)

## Customization

Add these to your VS Code `settings.json` to tweak behavior:

```json
{
  "todoHub.includeGlobs": ["**/*.{ts,tsx,js,jsx,py}"],
  "todoHub.excludeGlobs": ["**/node_modules/**", "**/dist/**"],
  "todoHub.maxFileSizeKB": 256,
  "todoHub.autoRefresh": true
}
```

## The Hardest Part (And How I Solved It)

### Challenge: Performance in Large Workspaces

When you save a file, VS Code fires multiple events in rapid succession (save, then rename detection, then create, etc.). If I re-scanned the *entire workspace* on each event, the extension would thrash the disk and freeze your editor.

### Solution: Smart Debouncing + Clean Architecture

I built a **debounced event pipeline** in `todoIndexService.ts`. Instead of reacting to every event:

1. **Debounce** – Wait 300ms for the event storm to settle
2. **Deduplicate** – Only run one scan, not five
3. **Cache** – Store results and only notify the UI if something changed

I also **separated concerns**:
- Parser only parses (pure functions, easy to test)
- Scanner only traverses files (can be swapped for API calls later)
- Index service only orchestrates (events, cache, refresh logic)

This means if I want to add git blame, AI summaries, or LSP integration, I don't have to touch the core parsing logic.

## How I Used AI During Development

I used Claude to think through the extension architecture and the debouncing strategy. Here's the conversation: [See docs/llm-conversation.md](docs/llm-conversation.md)

The AI helped me reason about trade-offs:
- Should I refresh on every event or debounce?
- How do I separate parsing from orchestration?
- What does a scalable extension architecture look like?

**Key insight from the conversation:** Debouncing is critical in extensions because you're fighting event storms, not just optimizing for throughput.

## What's Next (If I Had More Time)

1. **Incremental indexing** – Only re-parse files that changed, not the whole workspace
2. **Git metadata** – Show who wrote each TODO and when (git blame integration)
3. **Stale detection** – Highlight TODOs from 6+ months ago
4. **Quick fixes** – Convert a TODO to a GitHub issue with one click
5. **Performance telemetry** – Measure and visualize indexing performance
6. **Custom patterns** – Let users define their own comment patterns (e.g., `@performance`, `@security`)

## Quality Assurance

All code is linted and tested:

```bash
# Run linter
npm run lint

# Run tests
npm run test

# Run both
npm run check
```

**Tests pass**: ✅ Parser correctly extracts TODO patterns ✅ Owner tags work ✅ Markdown checkbox items work

## Why This Extension Matters

You probably have 50+ TODO comments in your codebase right now that you've forgotten about. Some are low priority. Some are bugs. Some are performance improvements. TODO Hub puts them all in one place so you can **actually get to them** instead of letting them become technical debt ghosts.

It's not fancy. It's not AI-powered (yet). But it **solves a real problem** that I run into constantly.

---

**Built with discipline, tested thoroughly, and ready to extend.** 🚀
