export type FamilyMember = 'Grandma' | 'Dad' | 'Mom' | 'John' | 'All';

export interface Medication {
  id: string;
  member: Exclude<FamilyMember, 'All'>;
  name: string;
  dosage: string;
  frequency: string;
  times: string[]; // e.g., ["08:00", "20:00"]
  instructions: string;
  refillDue: string; // e.g., "2026-07-15"
  stock: number;
  maxStock: number;
  adherence: Record<string, boolean>; // e.g., { "2026-06-23_08:00": true }
  interactions?: string[];
}

export interface Appointment {
  id: string;
  member: Exclude<FamilyMember, 'All'>;
  name: string;
  docName: string;
  department: string;
  dateTime: string; // ISO string or YYYY-MM-DDTHH:MM
  location: string;
  checklist: string[];
  travelNotes: string;
  notes: string;
}

export interface GroceryItem {
  id: string;
  name: string;
  category: 'Produce' | 'Dairy & Eggs' | 'Pantry & Grains' | 'Bakery' | 'Pharmacy & Health' | 'Household';
  quantity: string;
  autoReorder: boolean;
  stockLevel: 'Low' | 'Medium' | 'Full';
}

export interface CalendarEvent {
  id: string;
  member: FamilyMember;
  name: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  type: 'birthday' | 'anniversary' | 'vaccination' | 'checkup' | 'family';
  notes: string;
}

export interface MealPlanItem {
  day: string;
  breakfast: string;
  lunch: string;
  dinner: string;
  snacks: string;
  dietaryFocus: string; // e.g., "Low-Sodium & Diabetic Friendly"
}

export interface AgentLog {
  agentName: 'System' | 'Medication Agent' | 'Appointment Agent' | 'Grocery Agent' | 'Family Calendar Agent' | 'Health Briefing Agent' | 'Doc Intelligence Agent';
  message: string;
  timestamp: string;
  type: 'info' | 'warning' | 'success' | 'action';
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'agent-thought';
  content: string;
  senderName?: string;
  timestamp: string;
  agentLogs?: AgentLog[]; // Details of how agents collaborated to build the answer
}

export interface FamilyState {
  medications: Medication[];
  appointments: Appointment[];
  groceries: GroceryItem[];
  events: CalendarEvent[];
  mealPlans: MealPlanItem[];
  memories?: string[];
}
