---
title: Worktree reaper pass 2026-12-05 01:40
type: retirement-manifest
maturity: final
created: 2026-12-05
---

# Worktree reaper pass, 2026-12-05 01:40

The hourly worktree reaper (org-design-tooling `repo-kit/worktree_reaper.py`, LaunchAgent com.brien.worktree-reaper) retired these linked worktrees of this repo. Each one's work was already on main, nothing had touched it within the idle window, and no running process or recent Claude session was using it. Nothing was lost: each tip is pinned by a pushed archive tag, and each uncommitted file was kept as listed. The worktree folder and its local branch were removed after this record landed.

## intent-site-wt-2026-11-23-site-wording-2026-11-23

- Path: `~/Workspaces/Core/frameworks/intent-site-wt-2026-11-23-site-wording-2026-11-23` (kit worktree)
- Branch: `agent/claude/2026-11-23-site-wording-2026-11-23`, tip `3e6a3d28`, last commit 2026-11-23
- Tag: `archive/agent/claude/2026-11-23-site-wording-2026-11-23-2026-12-05`
- Landing on main: tip is on origin/main
- Idle: 268.0 hours when retired
- Residue: nothing uncommitted
- Commits not on main by hash: none
- Files those commits touched: none
- Recover: `git checkout -b agent/claude/2026-11-23-site-wording-2026-11-23 archive/agent/claude/2026-11-23-site-wording-2026-11-23-2026-12-05`
