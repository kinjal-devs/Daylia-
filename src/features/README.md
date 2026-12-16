# Daylia feature architecture

The app is organized around a shared shell and independent college-life feature areas.

## Shared application layer

- **App shell:** responsive sidebar, top bar, page container, mobile navigation.
- **Design system:** colour tokens, typography, spacing, radii, surfaces, focus states, motion and responsive breakpoints in `src/styles.css`.
- **Shared UI:** buttons, cards, badges, empty states, dialogs, form fields and section headers should be extracted into `src/components/` as the feature screens grow.

## Feature areas

| Feature | Responsibility |
| --- | --- |
| Overview | Daily snapshot, priorities, next class and progress |
| Academics | Courses, subjects, assignments, notes and study resources |
| Timetable | Weekly schedule, class details and reminders |
| Tasks & goals | To-dos, deadlines, habits and personal goals |
| Campus life | Events, clubs, activities and campus discovery |
| Wellbeing | Breaks, reflection and healthy routines |
| Profile | Student preferences and app settings |

## Suggested structure as modules are implemented

```
src/
  app/
    App.tsx
  components/
    layout/
    ui/
  features/
    overview/
    academics/
    timetable/
    tasks/
    campus/
    wellbeing/
    profile/
  hooks/
  lib/
  styles/
    tokens.css
```

Keep feature logic inside its feature area. Shared components must consume the Daylia tokens rather than introducing one-off colours or visual styles.

## Product principles

1. College-first: academic work and campus life belong together.
2. Calm by default: show the next useful thing, not every possible metric.
3. Student-controlled: reminders and planning should be helpful, never noisy.
4. Mobile-ready: core flows must work on a phone as well as a laptop.
5. Free-first: avoid paid services and proprietary dependencies where practical.
