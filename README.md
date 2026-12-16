# Daylia

**Your day. Your world. Your growth.**

Daylia is a college-focused companion designed to bring academics, planning, campus life, and personal wellbeing into one thoughtful space.

## Design direction

Daylia uses a warm ivory foundation with a soft pastel palette, rounded surfaces, subtle shadows, playful organic details, and a blend of elegant serif headlines with clear sans-serif UI typography. The dark charcoal navigation and blush accents give the interface its signature contrast.

### Colour tokens

| Token | Hex |
| --- | --- |
| Warm Ivory | #F8F3EC |
| Blush Pink | #F2C9D2 |
| Butter Yellow | #F5E3A8 |
| Soft Lavender | #DCD5F0 |
| Sage Green | #D5E4D5 |
| Powder Blue | #CFE0ED |
| Charcoal | #34313A |

## Stack

- React 18 + TypeScript
- Vite
- Lucide icons
- Plain CSS design tokens and responsive layouts

The foundation is intentionally free and open source. No paid APIs or services are required.

## Run locally

```bash
npm install
npm run dev
```

Create a production build with `npm run build`.

## Product areas

- Overview dashboard
- Academics
- Timetable
- Tasks and goals
- Campus life and community
- Wellbeing
- Profile and preferences

## Project structure

```
src/
  App.tsx
  main.tsx
  styles.css
```

The overview dashboard is the first working screen. Reusable primitives live in `src/components/ui/`, and the canonical visual tokens live in `src/styles/tokens.css`. Product areas will be expanded as independent feature modules while sharing this same Daylia design system.