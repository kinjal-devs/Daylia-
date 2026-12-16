# Daylia shared components

Import reusable interface primitives from `src/components/ui`.

| Component | Purpose |
| --- | --- |
| `Button` | Primary and soft-tone actions |
| `IconButton` | Accessible icon-only controls |
| `Card` | Shared paper surface |
| `Eyebrow` | Small uppercase section label |
| `SectionHeading` | Consistent section title and action layout |
| `ProgressBar` | Accessible progress indicator |
| `EmptyState` | Calm guidance for a section with no content |
| `StatusPill` | Small semantic status label |
| `TaskItem` | Interactive task row with completion state |

All components use the Daylia tokens in `src/styles/tokens.css`. Feature screens should compose these primitives rather than inventing new one-off visual treatments.
