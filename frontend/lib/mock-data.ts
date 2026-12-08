import type { Ticket } from "./types";

export const demoTickets: Ticket[] = [
  {
    id: "TKT-473", channel: "Web chat", category: "Account Access", subject: "Password reset link",
    urgency: "Medium", sentiment: "Neutral", status: "Responded", confidence: 96,
    createdAt: "2026-12-07T14:42:21Z", slaDeadline: "2026-12-07T18:42:21Z",
    responseType: "Automatic", customerName: "Aisha M.", customerEmail: "a***@example.com",
    message: "I forgot my password. How can I reset it?",
    aiDraft: "Open the sign-in page, select Forgot password, and enter the email address linked to your account.",
    finalResponse: "Open the sign-in page, select Forgot password, and enter the email address linked to your account."
  },
  {
    id: "TKT-485", channel: "Web chat", category: "Billing", subject: "Unexpected invoice charge",
    urgency: "High", sentiment: "Negative", status: "Human Review", confidence: 82,
    createdAt: "2026-12-07T15:14:21Z", slaDeadline: "2026-12-07T16:14:21Z",
    responseType: "Pending", customerName: "Omar K.", customerEmail: "o***@example.com",
    message: "I see a duplicate charge on my latest invoice and need someone to review it.",
    aiDraft: "I can help identify invoice details, but payment disputes require a support review.",
    reviewReason: "Billing sensitivity and potential financial impact."
  },
  {
    id: "TKT-491", channel: "Gmail", category: "Technical Support", subject: "Export timing out",
    urgency: "Critical", sentiment: "Negative", status: "Open", confidence: 78,
    createdAt: "2026-12-07T15:32:00Z", slaDeadline: "2026-12-07T16:02:00Z",
    responseType: "Pending", customerName: "Leila S.", customerEmail: "l***@example.com",
    message: "The monthly export stops after 80 percent and leaves the file incomplete.",
    aiDraft: "Try a shorter date range while support investigates the export process.",
    reviewReason: "Technical diagnosis requires account-specific log access."
  },
  {
    id: "TKT-496", channel: "Web form", category: "Subscription", subject: "Plan downgrade question",
    urgency: "Low", sentiment: "Positive", status: "Resolved", confidence: 91,
    createdAt: "2026-12-06T09:20:00Z", slaDeadline: "2026-12-07T09:20:00Z",
    responseType: "Human", customerName: "Nour H.", customerEmail: "n***@example.com",
    message: "Can I downgrade before the end of my billing cycle?",
    finalResponse: "A downgrade can be scheduled for the next billing period."
  }
];

export const volumeData = [
  { date: "Dec 1", tickets: 18 }, { date: "Dec 2", tickets: 24 },
  { date: "Dec 3", tickets: 21 }, { date: "Dec 4", tickets: 31 },
  { date: "Dec 5", tickets: 27 }, { date: "Dec 6", tickets: 35 },
  { date: "Dec 7", tickets: 29 }
];
