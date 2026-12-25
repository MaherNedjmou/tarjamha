import type { Conversation } from "@/types";

export const initialConversations: Conversation[] = [
  {
    id: "conv-1", orderId: "TR-2401", clientId: "c1", translatorId: "t1",
    messages: [
      { id: "m1", senderId: "c1", text: "Hello Sarah, could you keep the original clause numbering in the English version?", time: "2026-12-19 09:12", readBy: ["c1", "t1"] },
      { id: "m2", senderId: "t1", text: "Of course. I will preserve the numbering, headings and annex references exactly.", time: "2026-12-19 09:26", readBy: ["c1", "t1"] },
      { id: "m3", senderId: "t1", text: "I have completed the main agreement and am now reviewing the pricing annex.", time: "2026-12-22 16:12", readBy: ["t1"] },
    ],
  },
  {
    id: "conv-2", orderId: "TR-2403", clientId: "c1", translatorId: "t3",
    messages: [
      { id: "m4", senderId: "t3", text: "Your certified translations are ready. Please check that the names match the passport spelling.", time: "2026-12-22 09:46", readBy: ["t3"] },
    ],
  },
  {
    id: "conv-3", orderId: "TR-2406", clientId: "c1", translatorId: "t5",
    messages: [
      { id: "m5", senderId: "c1", text: "I have attached our approved terminology list for the revision.", time: "2026-12-22 13:24", attachment: { name: "approved-glossary.xlsx", size: "82 KB", type: "application/vnd.ms-excel" }, readBy: ["c1"] },
      { id: "m6", senderId: "t5", text: "Thank you, I will use these terms consistently throughout the deck.", time: "2026-12-22 13:40", readBy: ["c1", "t5"] },
    ],
  },
  {
    id: "conv-4", orderId: "TR-2404", clientId: "c2", translatorId: "t1",
    messages: [
      { id: "m7", senderId: "c2", text: "The leaflets look excellent. Thank you for making the language so accessible.", time: "2026-12-14 10:06", readBy: ["c2", "t1"] },
    ],
  },
  {
    id: "conv-5", orderId: "TR-2412", clientId: "c8", translatorId: "t11",
    messages: [
      { id: "m8", senderId: "c8", text: "The second version still has discrepancies. I have opened an admin review.", time: "2026-12-21 08:44", readBy: ["c8"] },
    ],
  },
];
