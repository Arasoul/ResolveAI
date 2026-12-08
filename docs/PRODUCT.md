# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

delegated: Next.js with TypeScript, Tailwind CSS, server-side API routes, accessible reusable components, Recharts, and Zod.

## Users

- Customers who need an instant answer, a human-reviewed response, or a way to track a support request.
- Support administrators who monitor ticket activity, queues, SLA health, and operational performance.

## Product Purpose

ResolveAI presents the existing n8n customer support automation as a unified, trustworthy web product. It lets customers reach AI or human support through chat and other customer-facing flows while giving administrators a clear operational view.

## Positioning

ResolveAI combines knowledge-grounded AI responses, human-in-the-loop escalation, SLA monitoring, and operational transparency in one application. The backend is intentionally not replaced or bypassed.

## Operating Context

The application integrates with n8n webhooks only through secure Next.js server routes. Mock providers enable a complete visual and functional demo before authorized backend endpoints exist. Customer chat uses server-held API credentials and ownership-bound sessions.

## Capabilities and Constraints

- Working mock and live chat provider adapters.
- Customer landing, chat, ticket submission, ticket tracking, and help center surfaces.
- Administrative dashboard, ticket management, review queue, SLA monitoring, knowledge base, audit logs, and reports using mock data or explicit integration stubs.
- Only chat submit and poll contracts are verified; unsupported integrations must not be presented as live.
- Ticket tracking, human approval, and administrative operations require server-side authorization and separate authorized endpoints.
- UTC timestamps are stored internally and rendered in the user's locale.

## Brand Commitments

- Product name: ResolveAI.
- Tagline: Intelligent support. Human when it matters.
- Experience: premium, calm, intelligent, and enterprise-ready.
- Deep navy with indigo and electric cyan accents.
- Dark and light modes.
- Arabic and English display support in the customer experience.

## Evidence on Hand

- Eight existing n8n workflow exports in the project root.
- Verified web-chat submit and poll contracts described in the implementation brief.
- Recorded classification evaluation result: 97.5% category accuracy on 40 evaluation cases.
- No claim may turn mock metrics or demo content into live operational evidence.

## Product Principles

- Preserve the existing n8n backend.
- Keep browser callers away from authenticated n8n endpoints.
- Distinguish live, unavailable, and mock functionality clearly.
- Use real recorded workflow states without inventing lifecycle stages.
- Make AI and human responsibilities explicit.

## Accessibility & Inclusion

- Responsive layouts for desktop, tablet, and mobile.
- Keyboard-accessible controls and visible focus states.
- Text contrast meeting WCAG AA where supported.
- Bilingual customer-facing copy and RTL-compatible layout considerations.
