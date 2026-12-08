export type TicketStatus = "Open" | "Responded" | "Human Review" | "Resolved";
export type TicketChannel = "Web chat" | "Gmail" | "Web form";

export interface Ticket {
  id: string;
  channel: TicketChannel;
  category: string;
  subject: string;
  urgency: "Critical" | "High" | "Medium" | "Low";
  sentiment: "Positive" | "Neutral" | "Negative";
  status: TicketStatus;
  confidence: number;
  createdAt: string;
  slaDeadline: string;
  responseType: "Automatic" | "Human" | "Pending";
  customerName: string;
  customerEmail: string;
  message: string;
  aiDraft?: string;
  finalResponse?: string;
  reviewReason?: string;
}

export interface ChatMessage {
  id: string;
  ticketId: string;
  role: "customer" | "assistant";
  content: string;
  createdAt: string;
  route?: "AUTO_REPLY" | "HUMAN_REVIEW";
  origin?: "AI" | "Human";
}
