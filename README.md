# SoftModeler

A web-based **Flowable-first BPMN 2.0 Process Designer** built with React, bpmn-js, and a modern component architecture.

## Overview

SoftModeler is a visual process modeling tool designed for building Flowable-compatible BPMN 2.0 process definitions. It provides a full-featured editor with drag-and-drop palette, properties panel, real-time validation, multi-tab editing, and XML source view.

## Tech Stack

- **Framework:** React 19 + React Router 7 (SPA)
- **Build:** Vite 8 + Turbo monorepo
- **BPMN Engine:** bpmn-js 18 + bpmn-moddle
- **State:** Zustand
- **UI:** Radix UI primitives + Tailwind CSS 4
- **Code Editor:** Monaco Editor
- **Language:** TypeScript 6 (strict)
- **Package Manager:** pnpm 11

## Project Structure

```
softmodeler/
  apps/
    studio/              Main web application
    docs/                VitePress documentation
  packages/
    modeler-core/        bpmn-js wrapper with React hooks
    properties-panel/    BPMN element properties editor
    ui-kit/              Shared UI components (Radix-based)
    flowable-moddle/     Flowable BPMN extension descriptors
    palette-extensions/  Custom palette items and rendering
    validators/          BPMN validation rules
    tokens/              Design tokens and Tailwind preset
```

## Getting Started

### Prerequisites

- Node.js 22+
- pnpm 11+

### Install & Run

```bash
# Install dependencies
pnpm install

# Start development server
pnpm dev

# Build all packages
pnpm build
```

The studio runs at `http://localhost:5173`.

### Other Commands

```bash
pnpm test        # Run tests
pnpm lint        # ESLint
pnpm typecheck   # TypeScript check
pnpm format      # Prettier
pnpm clean       # Remove dist/ and build artifacts
```

## Packages

### @softmodeler/modeler-core

bpmn-js integration layer for React. Provides `createModeler`, context provider, and hooks:

- `useModeler` — access the bpmn-js modeler instance
- `useSelection` — track selected elements
- `useCommandStack` — undo/redo
- `useEventBus` — subscribe to modeler events

### @softmodeler/properties-panel

Provider/section registry that maps BPMN element types to property editors. Uses a summary sidebar + edit modal pattern. Sections include General, Assignment, Implementation, Script, Call Activity, Multi-Instance, Listeners, Form Fields, Conditions, Event Definitions, and more.

### @softmodeler/ui-kit

Shared component library built on Radix UI: Button, Dialog, Select, Switch, Tabs, Accordion, Input, Textarea, IconButton, Toast, and others. Exports a Tailwind preset for consistent styling.

### @softmodeler/flowable-moddle

bpmn-moddle descriptor for Flowable BPMN extensions — assignee, candidateUsers, executionListeners, taskListeners, async configuration, call activity parameters, form properties, and more.

### @softmodeler/palette-extensions

Custom bpmn-js palette provider and renderer for Flowable-specific elements.

### @softmodeler/validators

Validation engine with rules for: missing names, disconnected elements, missing start/end events, gateway conditions, service task implementation, user task assignment, script task format, and more. Returns issues with `error` or `warning` severity.

### @softmodeler/tokens

Design tokens (colors, typography, spacing, radii) exported as CSS custom properties and a Tailwind preset.

## Features

- Drag-and-drop BPMN palette with all standard and Flowable elements
- Multi-tab editing with per-tab modeler instances
- Properties panel with grouped sections and inline validation
- Real-time BPMN validation with error/warning indicators
- XML source viewer with element highlighting (Monaco Editor)
- Save/export blocking when validation errors exist
- Unsaved changes warning on page refresh
- Collapsed subprocess support with Flowable-compatible export
- Call Activity with in/out parameter mapping and pass-all-variables
- Undo/redo, keyboard shortcuts (Ctrl+S, Ctrl+E, Ctrl+Z)
- Import/export BPMN XML, SVG, and PNG

## Design Tokens

| Token             | Value     |
| ----------------- | --------- |
| Slate Blue        | `#3D5A6C` |
| Slate Blue Soft   | `#5B7A8C` |
| Slate Blue Faint  | `#E8EEF2` |
| Sage Green        | `#6B8270` |
| Off White         | `#F8F9FA` |
| SM Black          | `#1A1A1A` |

Fonts: **Inter** (UI), **JetBrains Mono** (code/XML).

## License

[MIT](LICENSE)
