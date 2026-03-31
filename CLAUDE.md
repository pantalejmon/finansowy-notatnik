# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Meta-rule: Challenge Bad Outcomes

If a user request, combined with the rules in this file, would lead to something clearly wrong, ugly, or
nonsensical — **push back**. Don't blindly follow rules when the result is obviously bad. Instead, explain the
conflict and propose a better approach. The rules here are guidelines, not dogma — they exist to produce good
code, and when they'd produce bad code in a specific situation, that's a bug in the rules, not a reason to
write bad code.

## Project Overview

PWA financial notebook application with React 19 frontend. Local-only storage (localStorage). Supports
multiple wallets with income/expense transactions. Polish language UI.

## Build & Run Commands

```bash
npm run dev          # Start dev server (Vite)
npm run build        # Type-check (tsc) + production build
npm run lint         # ESLint
npm run preview      # Preview production build
```

## Tech Stack

- **Framework:** React 19, TypeScript, Vite
- **Styling:** Tailwind CSS 4
- **Storage:** localStorage
- **PWA:** Service worker via vite-plugin-pwa, offline-first

## Project Structure

```
src/
├── components/          — React components
├── hooks/               — custom React hooks
├── lib/                 — utility functions (storage, formatting)
├── types.ts             — shared TypeScript interfaces
├── App.tsx              — root component
└── main.tsx             — entry point
```

## Code Style & Design Rules

- **Interfaces for simple data, classes when behavior justifies it**: plain data (wallet, transaction) uses
  TypeScript interfaces. Classes only when there's real behavior logic. Interfaces for React props and configs.
- **Immutable updates**: prefer returning new objects over mutating in place. Use spread
  (`{ ...wallet, name: newName }`) for simple data updates.
- **No unnecessary abstractions**: don't create helpers, utilities, or abstractions for one-time operations.
  Three similar lines of code is better than a premature abstraction.
- **One component per file**: every component gets its own file — keeps things readable and easy to find.
- **No `any`**: always use explicit types. `any` hides intent and breaks type safety. Use `unknown` when the
  type is genuinely unknown, then narrow it.
- **Always use braces**: even for single-line `if`/`else`/`for`/`while` bodies. No braceless one-liners.
- **No tutorial-style code**: no gratuitous layers, no `export` on everything, no getter/setter antipattern.
  Write clean TypeScript, not enterprise boilerplate.
- **No barrel files**: don't create `index.ts` re-export files. Import directly from the source file.
  Barrel files cause circular dependencies and slow down IDE resolution.
- **Explicit null handling**: use nullish coalescing (`??`) and optional chaining (`?.`) instead of ternary
  null checks. For complex chains, prefer early returns over deep nesting.

## Change Verification Checklist

**Before committing any change, always verify:**

1. **Frontend type-checks** — after touching `.ts`/`.tsx` files, mentally verify imports, prop types, and hook
   return types are consistent with existing code. Check that referenced components, classes, and hooks
   actually exist.
2. **Cross-component callers** — when changing a component's props or a hook's return type, grep for usages
   across the codebase. Other components may depend on the old signature.
