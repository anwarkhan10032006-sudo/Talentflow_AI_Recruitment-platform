# ui

## Purpose
The `ui` directory contains reusable, presentational UI building blocks and the toast notification provider conforming to the Talentflow design system (`tailwind.config.js`).

## Contents
- `Badge.jsx`: Status indicators with semantic color variants (`purple`, `success`, `warning`, `error`, `info`, `neutral`), three sizes, optional dot, and icon slot.
- `Button.jsx`: Framer Motion-animated action button (`primary`, `secondary`, `soft`, `outline`, `ghost`, `danger`) with loading spinner and icon slots.
- `Card.jsx`: Surface container (`default`, `elevated`, `highlighted`, `soft`, `glass`) exporting `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, and `CardFooter`.
- `EmptyState.jsx`: Placeholder container with optional icon, title, description, and CTA button.
- `FileUpload.jsx`: Drag-and-drop and click-to-browse file picker validating `maxSizeMB` client-side and invoking `onFileSelect`.
- `Input.jsx`: Exports `Input` and `Textarea` using `forwardRef`, standard top `<label>`, left/right icon slots, `error`, and `helperText`.
- `Modal.jsx`: Animated modal overlay with body-scroll locking, backdrop click dismissal, header close button, scrollable body, and footer slot.
- `ProgressBar.jsx`: Animated percentage bar (`purple`, `success`, `warning`, `info`) clamped between `0` and `100`.
- `Select.jsx`: Native `<select>` wrapper with custom chevron icon, placeholder option, `error`, and `helperText`.
- `StatCard.jsx`: KPI summary card with trend pill (`up`, `down`, `neutral`), value, timeframe, and icon badge.
- `Table.jsx`: Responsive table wrappers exporting `Table`, `TableHeader`, `TableBody`, `TableRow`, `TableHead`, and `TableCell`.
- `Tabs.jsx`: Animated tab selector using Framer Motion `layoutId` with optional icons and count badges.
- `Toast.jsx`: Exports `ToastProvider` and `useToast()` providing bottom-right auto-dismissing toast alerts with duplicate suppression.

## How It Works
`DesignSystemShowcase.jsx` and portal views import these primitives (most notably `useToast()` across portal pages and `ToastProvider` in `main.jsx`) to maintain uniform spacing, light/dark surface classes, and interactive feedback without making direct network requests.

## Important Notes
- `Toast.jsx` prevents empty/duplicate toasts and clears timers after `duration` ms (default `4000`).
- Several portal pages also build domain-specific Tailwind modals and tables inline alongside `Toast.jsx`.
