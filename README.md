<div align="center">

# SoftModeler

**A modern, open-source BPMN 2.0 Process Designer for Flowable**

[![MIT License](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![TypeScript](https://img.shields.io/badge/TypeScript-6.0-3178c6.svg)](https://www.typescriptlang.org/)
[![React](https://img.shields.io/badge/React-19-61dafb.svg)](https://react.dev/)
[![Flowable](https://img.shields.io/badge/Flowable-Compatible-e4372e.svg)](https://www.flowable.com/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](https://github.com/softmodeler/softmodeler/pulls)

Build, validate, and export Flowable-compatible BPMN 2.0 process definitions — entirely in your browser.

[Getting Started](#-getting-started) · [Features](#-features) · [Architecture](#-architecture) · [Contributing](#-contributing)

</div>

---

<!-- Replace with actual screenshot -->
<!-- ![SoftModeler Editor](docs/screenshots/editor-hero.png) -->

## Why SoftModeler?

Existing open-source BPMN tools either lack **Flowable-specific properties** or feel outdated. SoftModeler is built from the ground up with Flowable compatibility in mind — assignees, listeners, form fields, call activity parameters, async configuration, and more — all with a clean, modern UI.

> **No backend required.** Everything runs in the browser. Import a file, design your process, export and deploy to Flowable.

## ✨ Features

<table>
<tr>
<td width="50%">

**Visual Editor**
- Drag-and-drop palette with all BPMN 2.0 elements
- Events, tasks, gateways, subprocesses, pools/lanes, artifacts
- Call activities with in/out parameter mapping
- Collapsed subprocess with drill-down editing

</td>
<td width="50%">

**Flowable Extensions**
- User task assignment (assignee, candidates, groups)
- Execution & task listeners with class/expression/delegate
- Form properties with enum values
- Service task implementation (Java class, expression, delegate)

</td>
</tr>
<tr>
<td width="50%">

**Validation & Safety**
- Real-time validation with error/warning indicators
- Blocks save/export when errors exist
- Unsaved changes protection on page refresh
- Disconnected element detection

</td>
<td width="50%">

**Developer Experience**
- XML source viewer with element highlighting (Monaco)
- Multi-tab editing for multiple processes
- Import/export BPMN XML, SVG, PNG
- Keyboard shortcuts (Ctrl+S, Ctrl+Z, Ctrl+E)

</td>
</tr>
</table>

## 🚀 Getting Started

### Prerequisites

- **Node.js** 22+
- **pnpm** 11+

### Quick Start

```bash
# Clone the repository
git clone https://github.com/softmodeler/softmodeler.git
cd softmodeler

# Install dependencies
pnpm install

# Start development server
pnpm dev
```

Open **http://localhost:5173** — you're ready to model.

### Commands

| Command | Description |
|---------|-------------|
| `pnpm dev` | Start dev server |
| `pnpm build` | Build all packages |
| `pnpm test` | Run tests |
| `pnpm lint` | Lint with ESLint |
| `pnpm typecheck` | TypeScript type check |
| `pnpm format` | Format with Prettier |
| `pnpm clean` | Remove build artifacts |

## 🏗 Architecture

SoftModeler is a **pnpm monorepo** powered by Turbo:

```
softmodeler/
├── apps/
│   ├── studio/                 Main web application (Vite + React)
│   └── docs/                   Documentation (VitePress)
│
├── packages/
│   ├── modeler-core/           bpmn-js wrapper with React hooks
│   ├── properties-panel/       BPMN element property editors
│   ├── ui-kit/                 Shared UI components (Radix UI)
│   ├── flowable-moddle/        Flowable BPMN extension descriptors
│   ├── palette-extensions/     Custom palette & rendering
│   ├── validators/             BPMN validation rules engine
│   └── tokens/                 Design tokens & Tailwind preset
│
└── examples/                   Example BPMN process files
```

### Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | React 19 + React Router 7 |
| Build | Vite 8 + Turbo |
| BPMN | bpmn-js 18 + bpmn-moddle |
| State | Zustand |
| UI Components | Radix UI + Tailwind CSS 4 |
| Code Editor | Monaco Editor |
| Language | TypeScript 6 (strict) |
| Package Manager | pnpm 11 |

### Packages

#### `@softmodeler/modeler-core`
bpmn-js integration for React — context provider and hooks:

```tsx
const modeler = useModeler();       // bpmn-js instance
const selection = useSelection();   // selected elements
const { undo, redo } = useCommandStack();
```

#### `@softmodeler/properties-panel`
Provider/section registry mapping BPMN types → property editors. Supports General, Assignment, Implementation, Script, Call Activity, Multi-Instance, Listeners, Form Fields, Conditions, Event Definitions, and more.

#### `@softmodeler/validators`
Validation engine with rules for missing names, disconnected elements, missing start/end events, gateway conditions, service task implementation, user task assignment, and more.

#### `@softmodeler/flowable-moddle`
bpmn-moddle descriptor for Flowable extensions — assignee, candidateUsers, listeners, async config, call activity parameters, form properties, etc.

#### `@softmodeler/ui-kit`
Shared component library: Button, Dialog, Select, Switch, Tabs, Accordion, Input, Toast, and more. Built on Radix UI with a Tailwind preset.

## 🎨 Design System

| Token | Color | Usage |
|-------|-------|-------|
| Slate Blue | ![#3D5A6C](https://img.shields.io/badge/-%233D5A6C-3D5A6C) `#3D5A6C` | Primary / structure |
| Slate Blue Soft | ![#5B7A8C](https://img.shields.io/badge/-%235B7A8C-5B7A8C) `#5B7A8C` | Secondary text |
| Slate Blue Faint | ![#E8EEF2](https://img.shields.io/badge/-%23E8EEF2-E8EEF2) `#E8EEF2` | Borders / backgrounds |
| Sage Green | ![#6B8270](https://img.shields.io/badge/-%236B8270-6B8270) `#6B8270` | Interactive accents |
| Off White | ![#F8F9FA](https://img.shields.io/badge/-%23F8F9FA-F8F9FA) `#F8F9FA` | Background |
| SM Black | ![#1A1A1A](https://img.shields.io/badge/-%231A1A1A-1A1A1A) `#1A1A1A` | Text |

**Fonts:** Inter (UI) · JetBrains Mono (code/XML)

## ⚠️ Current Limitations

- **BPMN only** — DMN (Decision Model) and CMMN (Case Management) editors are not yet available
- **No backend integration** — runs entirely client-side; no direct deployment to Flowable engine
- **No collaboration** — single-user editing only, no real-time multi-user support
- **No process simulation** — validation catches structural issues, but there is no execution/simulation mode

These are on the roadmap. Contributions in any of these areas are especially welcome.

## 🤝 Contributing

Contributions are welcome! Whether it's bug reports, feature requests, or pull requests — all help is appreciated.

1. Fork the repository
2. Create a feature branch: `git checkout -b feat/my-feature`
3. Make your changes and commit: `git commit -m "feat: add my feature"`
4. Push and open a Pull Request

### Areas where help is needed:

- Additional BPMN validation rules
- Flowable-specific element support
- Testing with real-world Flowable process definitions
- Documentation and examples
- Accessibility improvements
- Internationalization (i18n)

## 📄 License

[MIT](LICENSE) — free to use, modify, and distribute.

---

<div align="center">

**Built with care for the Flowable community.**

If you find SoftModeler useful, consider giving it a ⭐ on GitHub.

</div>
