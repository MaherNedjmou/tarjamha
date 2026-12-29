export type Role = "client" | "translator" | "admin";
export type VerificationStatus = "Not Submitted" | "Pending Review" | "Verified" | "Rejected";
export type TranslatorType = "Freelance Translator" | "Official Certified Translator";
export type TranslatorService =
  | "Translation"
  | "Proofreading"
  | "Machine translation post-editing"
  | "Simultaneous interpreting"
  | "Consecutive interpreting";
export type TranslatorPlan = "Free" | "Premium";
export type PayoutAccountType = "CCP" | "Bank";
export type OrderStatus =
  | "Pending"
  | "Accepted"
  | "Rejected"
  | "Awaiting Payment"
  | "In Progress"
  | "Submitted"
  | "Under Review"
  | "Revision Requested"
  | "Awaiting Final Payment"
  | "Completed"
  | "Cancelled"
  | "Disputed";
export type PaymentStatus = "Not Required" | "Pending" | "Partially Paid" | "Paid" | "Failed" | "Refunded";
export type PaymentMethod = "CIB" | "Edahabia" | "Bank Transfer";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export interface LanguagePair {
  source: string;
  target: string;
}

export interface MockDocument {
  name: string;
  size: string;
  type: string;
  url?: string;
  demoOnly?: boolean;
}

export interface Review {
  id: string;
  orderId?: string;
  author: string;
  rating: number;
  text: string;
  date: string;
}

export interface Translator {
  id: string;
  firstName: string;
  lastName: string;
  name: string;
  email: string;
  phone: string;
  type: TranslatorType;
  wilaya: string;
  city: string;
  avatar: string;
  languages: LanguagePair[];
  domains: string[];
  experience: number;
  rating: number;
  reviewCount: number;
  completedOrders: number;
  startingPrice: number;
  verification: VerificationStatus;
  verificationNote?: string;
  bio: string;
  pricePerPage: number;
  pricePerWord: number;
  fixedPrice: number;
  customQuote: boolean;
  availability: string;
  certificates: MockDocument[];
  accreditationNumber?: string;
  court?: string;
  qualifications?: MockDocument[];
  workSamples?: MockDocument[];
  services?: TranslatorService[];
  plan?: TranslatorPlan;
  payoutAccountType?: PayoutAccountType;
  payoutAccountNumber?: string;
  reviews: Review[];
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  wilaya: string;
  company: string;
  joinedAt: string;
}

export interface TimelineEvent {
  id: string;
  label: string;
  detail: string;
  date: string;
}

export interface Revision {
  id: string;
  documents: string[];
  reason: string;
  comments: string;
  date: string;
  status: "Open" | "Resolved";
}

export interface Order {
  id: string;
  clientId: string;
  translatorId: string;
  title: string;
  documents: MockDocument[];
  translatedDocuments: MockDocument[];
  review?: Review;
  sourceLanguage: string;
  targetLanguage: string;
  domain: string;
  instructions: string;
  deadline: string;
  createdAt: string;
  status: OrderStatus;
  price: number;
  paidAmount: number;
  paymentStatus: PaymentStatus;
  paymentMethod?: PaymentMethod;
  appealsUsed: number;
  revisions: Revision[];
  timeline: TimelineEvent[];
  disputeReason?: string;
}

export interface Transaction {
  id: string;
  orderId: string;
  clientId: string;
  translatorId: string;
  amount: number;
  method: PaymentMethod;
  status: "Completed" | "Pending" | "Failed" | "Refunded";
  date: string;
  type: "Payment" | "Refund" | "Payout";
}

export interface PayoutRequest {
  id: string;
  translatorId: string;
  amount: number;
  date: string;
  status: "Pending" | "Approved" | "Rejected";
  method: "Bank Transfer" | "CCP";
}

export interface Message {
  id: string;
  senderId: string;
  text: string;
  time: string;
  attachment?: MockDocument;
  readBy: string[];
}

export interface Conversation {
  id: string;
  orderId: string;
  clientId: string;
  translatorId: string;
  messages: Message[];
}

export interface NewOrderInput {
  translatorId: string;
  title: string;
  documents: MockDocument[];
  sourceLanguage: string;
  targetLanguage: string;
  domain: string;
  instructions: string;
  deadline: string;
}

export interface AppState {
  user: User | null;
  translators: Translator[];
  clients: Client[];
  orders: Order[];
  transactions: Transaction[];
  payouts: PayoutRequest[];
  conversations: Conversation[];
  commissionRate: number;
}
