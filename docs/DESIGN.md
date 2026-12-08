# ResolveAI Design System

<!-- impeccable:design-schema 1 -->

## World

Support control room: calm, precise, operational, and visibly human.

## Palette

- Navy `#07111F`: primary dark ground.
- Navy 2 `#0D1A2D`: administrative and human-support surfaces.
- Indigo `#5B67F1`: primary digital action and customer message state.
- Cyan `#52D2D1`: ResolveAI brand accent and positive signal.
- Paper `#F5F7FB`: application ground.
- Ink `#101828`: primary text.
- Muted `#667085`: secondary text.

## Typography

- Interface: Inter or a system sans-serif fallback.
- Display: bold sans-serif with tight negative tracking.
- Avoid display type that reduces readability or implies a human wrote AI output.

## Layout

- Generous desktop spacing with a 72px public navigation or 64px compact navigation.
- Public pages use one clear information hierarchy and a real working product demonstration.
- Administrative screens use a fixed 220px navigation rail and dense, scanable cards.
- Mobile screens remove secondary navigation and stack task surfaces.

## Components

- Radii: 12–16px for major surfaces, 8–10px for controls.
- Elevation: borders carry structure; soft shadows carry floating product surfaces.
- Status chips communicate state without relying on color alone.
- Tables prioritize reference, status, urgency, and date.
- Chat bubbles keep AI and human origin labels explicit.

## Motion

- Short transform and opacity transitions for hover and state changes.
- Automatic chat scrolling follows new messages.
- Human-review updates remain clear and non-animated.
- Do not use continuous decorative motion in support operations.

## States

- Loading: inline and honest.
- Empty: explain why the list is empty and the available recovery.
- Error: name the problem and the next action.
- Demo: one unobtrusive persistent indicator.

## Constraints

- No invented operational statistics.
- No AI-generated or human-reviewed label without source status.
- No bypass of Slack human approval.
- No live endpoint claim in demo or unavailable integrations.
