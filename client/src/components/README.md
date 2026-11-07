# components

## Purpose
The `components` directory stores modular, reusable React UI components utilized across all portals and layouts. It enforces visual consistency and DRY design principles.

## Contents
- `navigation/`: Layout-level navigation elements including sidebar drawers, top headers, breadcrumb banners, and footers.
- `ui/`: Design-system atomic widgets such as buttons, cards, status badges, modal dialogs, data tables, file upload zones, and notification toasts.

## How It Works
Components are imported directly by page views and layout wrappers. Navigation components read route state from React Router and user status from `AuthContext` to render dynamic action buttons, notifications, and portal-switching menus. UI primitives provide uniform styling, responsive breakpoints, and accessibility attributes.

## Important Notes
- Components remain stateless whenever possible, taking input data and action handlers via React props.
- No dummy fallback data is hardcoded inside components; empty states use the dedicated `EmptyState.jsx` component.
