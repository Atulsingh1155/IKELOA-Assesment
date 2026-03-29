# LLM Conversation Artifact

This is a short transcript-style artifact showing how I used an AI assistant as a thinking tool during the challenge.

## Prompt

"I am building a VS Code extension that scans and groups TODO comments. Should refresh happen on every file event or be debounced? I care about large workspaces and maintainability."

## AI Discussion Outcome

- Event storms can happen during save/rename batches.
- Debounce refreshes to coalesce bursty events.
- Keep parser pure and testable.
- Keep scanner separate from index cache/orchestration.

## What I Actually Implemented

- Debounced auto-refresh in index service.
- Parser unit tests.
- Service boundary split across parser/scanner/index/provider layers.
