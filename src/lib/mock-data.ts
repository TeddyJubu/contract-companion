export type ChangeOrderStatus = "draft" | "pending" | "approved" | "declined";

export interface LineItem {
  id: string;
  description: string;
  amount: number;
}

export interface ChangeOrder {
  id: string;
  projectName: string;
  clientName: string;
  clientEmail: string;
  items: LineItem[];
  notes: string;
  status: ChangeOrderStatus;
  total: number;
  createdAt: string;
  approvedAt?: string;
  signatureName?: string;
  declineReason?: string;
  token: string;
}

export const mockChangeOrders: ChangeOrder[] = [
  {
    id: "1",
    projectName: "Kitchen Renovation — 123 Oak St",
    clientName: "Sarah Johnson",
    clientEmail: "sarah@email.com",
    items: [
      { id: "1a", description: "Upgrade to marble countertops", amount: 2000 },
      { id: "1b", description: "Additional under-cabinet lighting", amount: 450 },
    ],
    notes: "Client requested premium marble during walkthrough.",
    status: "approved",
    total: 2450,
    createdAt: "2026-03-01T10:00:00Z",
    approvedAt: "2026-03-02T14:30:00Z",
    signatureName: "Sarah Johnson",
    token: "abc123",
  },
  {
    id: "2",
    projectName: "Bathroom Remodel — 456 Elm Ave",
    clientName: "Mike Davis",
    clientEmail: "mike@email.com",
    items: [
      { id: "2a", description: "Heated floor installation", amount: 1800 },
    ],
    notes: "",
    status: "pending",
    total: 1800,
    createdAt: "2026-03-05T09:00:00Z",
    token: "def456",
  },
  {
    id: "3",
    projectName: "Deck Addition — 789 Pine Rd",
    clientName: "Lisa Chen",
    clientEmail: "lisa@email.com",
    items: [
      { id: "3a", description: "Composite decking upgrade", amount: 3200 },
      { id: "3b", description: "Built-in bench seating", amount: 900 },
      { id: "3c", description: "LED rail lighting", amount: 650 },
    ],
    notes: "Client prefers Trex composite material.",
    status: "declined",
    total: 4750,
    createdAt: "2026-03-04T11:00:00Z",
    declineReason: "Budget constraints — will revisit next month.",
    token: "ghi789",
  },
  {
    id: "4",
    projectName: "Kitchen Renovation — 123 Oak St",
    clientName: "Sarah Johnson",
    clientEmail: "sarah@email.com",
    items: [
      { id: "4a", description: "Farmhouse sink upgrade", amount: 750 },
    ],
    notes: "",
    status: "draft",
    total: 750,
    createdAt: "2026-03-07T16:00:00Z",
    token: "jkl012",
  },
];
