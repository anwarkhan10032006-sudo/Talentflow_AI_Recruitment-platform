# ui

## Purpose
The `ui` directory contains reusable, presentational UI building blocks conforming to the Talentflow design system. These atomic components provide consistent buttons, input controls, cards, modals, and data visualizers across all user roles.

## Contents
- `Badge.jsx`: Status indicators with semantic color variants (success, warning, error, info, purple).
- `Button.jsx`: Primary, secondary, outline, and destructive action triggers with loading spinner states.
- `Card.jsx`: Surface container cards featuring standardized border radii, shadows, and header dividers.
- `EmptyState.jsx`: Clean empty-data placeholders displaying explanatory copy, icons, and action buttons.
- `FileUpload.jsx`: Drag-and-drop file upload zone with file-type validation, size limits, and upload progress indicators.
- `Input.jsx`: Form text inputs with floating labels, error messages, and icon prefix/suffix slots.
- `Modal.jsx`: Accessible modal overlay dialogues with backdrop blur, focus trapping, and escape-key handling.
- `ProgressBar.jsx`: Animated horizontal meter showing percentage completion for goals and learning tracks.
- `Select.jsx`: Styled drop-down select controls with custom option formatting.
- `StatCard.jsx`: Metric display cards showing numerical totals, trend percentages, and iconography.
- `Table.jsx`: Responsive data table wrapper supporting zebra striping, sticky headers, and pagination.
- `Tabs.jsx`: Tab navigation strip for switching sub-views within complex dashboard workspaces.
- `Toast.jsx`: Ephemeral alert notifications for success, failure, and real-time Socket event messages.

## How It Works
Pages import these components to compose forms, listings, modal dialogs, and analytical dashboards. Each component accepts standard HTML attributes alongside customized style variants, ensuring consistent responsiveness and theme compliance.

## Important Notes
- All UI components are pure presentation units that do not perform network requests.
- Color palettes map strictly to Tailwind classes defined in `tailwind.config.js` (`tf-purple`, `tf-bg-secondary`, `tf-border`, etc.).
