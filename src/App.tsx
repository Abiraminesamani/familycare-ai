import React, { useState, useEffect } from 'react';
import { 
  FamilyState, 
  Medication, 
  Appointment, 
  GroceryItem, 
  CalendarEvent, 
  MealPlanItem, 
  ChatMessage, 
  FamilyMember 
} from './types';
import Dashboard from './components/Dashboard';
import MedicationsList from './components/MedicationsList';
import AppointmentsList from './components/AppointmentsList';
import GroceriesList from './components/GroceriesList';
import FamilyCalendar from './components/FamilyCalendar';
import DocumentIntelligence from './components/DocumentIntelligence';
import AgentConsole from './components/AgentConsole';
import PrivacySettings from './components/PrivacySettings';
import FamilyBriefing from './components/FamilyBriefing';
import { 
  LayoutDashboard, 
  Pill, 
  Calendar, 
  ShoppingBag, 
  Sparkles, 
  Bot, 
  ShieldCheck, 
  Database,
  Lock,
  Menu,
  X,
  Heart,
  RefreshCw,
  FileText
} from 'lucide-react';

const INITIAL_CHAT_MESSAGE: ChatMessage = {
  id: 'init-msg',
  role: 'assistant',
  content: "Hello Robert! I am your FamilyCare multi-agent AI concierge. I'm currently monitoring Grandma Eleanor's Metformin dosages and Dad's cholesterol depletion limits locally. How can I help support your family schedules today?",
  senderName: 'Health Briefing Agent',
  timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
  agentLogs: [
    {
      agentName: "Health Briefing Agent",
      message: "Core database mounted successfully. Initialized 5 host agents.",
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      type: "info"
    }
  ]
};

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [state, setState] = useState<FamilyState>({
    medications: [],
    appointments: [],
    groceries: [],
    events: [],
    mealPlans: [],
    memories: []
  });
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([INITIAL_CHAT_MESSAGE]);
  const [isSending, setIsSending] = useState(false);
  const [loading, setLoading] = useState(true);

  // 1. Fetch initial family state populated by the local persistent database
  useEffect(() => {
    async function loadState() {
      try {
        const res = await fetch('/api/family-state');
        const data = await res.json();
        if (data.success && data.state) {
          setState(data.state);
        }
      } catch (err) {
        console.error("Error loading family state", err);
      } finally {
        setLoading(false);
      }
    }
    loadState();
  }, []);

  // 2. Synchronization helper
  const syncWithServer = async (newState: FamilyState) => {
    try {
      await fetch('/api/save-state', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(newState)
      });
    } catch (err) {
      console.error("Failed to sync backend state:", err);
    }
  };

  // 3. Medication Operations
  const handleAddMedication = (newMed: Omit<Medication, 'id' | 'adherence'>) => {
    const med: Medication = {
      ...newMed,
      id: 'med-' + Date.now(),
      adherence: {}
    };
    const updated = {
      ...state,
      medications: [...state.medications, med]
    };
    setState(updated);
    syncWithServer(updated);
  };

  const handleDeleteMedication = (id: string) => {
    const updated = {
      ...state,
      medications: state.medications.filter(m => m.id !== id)
    };
    setState(updated);
    syncWithServer(updated);
  };

  const handleAdherenceToggle = (medId: string, timeSlot: string) => {
    const todayStr = new Date().toISOString().split('T')[0];
    const key = `${todayStr}_${timeSlot}`;

    const updatedMeds = state.medications.map(m => {
      if (m.id === medId) {
        const currentAdherence = { ...m.adherence };
        const isCurrentlyTaken = !!currentAdherence[key];
        
        if (isCurrentlyTaken) {
          delete currentAdherence[key];
        } else {
          currentAdherence[key] = true;
        }

        // Adjust medicine pill stock level upon marking medication as taken (decrements if taken, increments if untaken)
        const currentStock = isCurrentlyTaken ? m.stock + 1 : Math.max(0, m.stock - 1);

        return {
          ...m,
          adherence: currentAdherence,
          stock: currentStock
        };
      }
      return m;
    });

    const updated = { ...state, medications: updatedMeds };
    setState(updated);
    syncWithServer(updated);
  };

  const handleRefillStock = (medId: string) => {
    const updatedMeds = state.medications.map(m => {
      if (m.id === medId) {
        return {
          ...m,
          stock: m.maxStock,
          refillDue: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0]
        };
      }
      return m;
    });

    const updated = { ...state, medications: updatedMeds };
    setState(updated);
    syncWithServer(updated);
  };

  // 4. Appointment Operations
  const handleAddAppointment = (newApp: Omit<Appointment, 'id'>) => {
    const app: Appointment = {
      ...newApp,
      id: 'app-' + Date.now()
    };
    const updated = {
      ...state,
      appointments: [...state.appointments, app]
    };
    setState(updated);
    syncWithServer(updated);
  };

  const handleDeleteAppointment = (id: string) => {
    const updated = {
      ...state,
      appointments: state.appointments.filter(a => a.id !== id)
    };
    setState(updated);
    syncWithServer(updated);
  };

  const handleToggleChecklistItem = (appId: string, itemIdx: number) => {
    const updatedApps = state.appointments.map(app => {
      if (app.id === appId) {
        const updatedChecklist = [...app.checklist];
        const currentVal = updatedChecklist[itemIdx];
        if (currentVal.startsWith("[✓] ")) {
          updatedChecklist[itemIdx] = currentVal.slice(4);
        } else {
          updatedChecklist[itemIdx] = `[✓] ${currentVal}`;
        }
        return {
          ...app,
          checklist: updatedChecklist
        };
      }
      return app;
    });

    const updated = { ...state, appointments: updatedApps };
    setState(updated);
    syncWithServer(updated);
  };

  // 5. Grocery Operations
  const handleAddGrocery = (item: Omit<GroceryItem, 'id'>) => {
    const groc: GroceryItem = {
      ...item,
      id: 'groc-' + Date.now()
    };
    const updated = {
      ...state,
      groceries: [...state.groceries, groc]
    };
    setState(updated);
    syncWithServer(updated);
  };

  const handleDeleteGrocery = (id: string) => {
    const updated = {
      ...state,
      groceries: state.groceries.filter(g => g.id !== id)
    };
    setState(updated);
    syncWithServer(updated);
  };

  const handleToggleStockLevel = (id: string) => {
    const updatedGroc = state.groceries.map(g => {
      if (g.id === id) {
        const nextStock: Record<string, 'Low' | 'Medium' | 'Full'> = {
          'Low': 'Medium',
          'Medium': 'Full',
          'Full': 'Low'
        };
        return {
          ...g,
          stockLevel: nextStock[g.stockLevel]
        };
      }
      return g;
    });
    const updated = { ...state, groceries: updatedGroc };
    setState(updated);
    syncWithServer(updated);
  };

  const handleAddFromSuggestions = (name: string, category: string) => {
    const exists = state.groceries.some(g => g.name.toLowerCase() === name.toLowerCase());
    if (exists) return;

    handleAddGrocery({
      name,
      category: category as any,
      quantity: "1 Pack / Refill limit",
      autoReorder: true,
      stockLevel: "Low"
    });
  };

  // 6. Calendar Events operations
  const handleAddEvent = (newEvt: Omit<CalendarEvent, 'id'>) => {
    const evt: CalendarEvent = {
      ...newEvt,
      id: 'evt-' + Date.now()
    };
    const updated = {
      ...state,
      events: [...state.events, evt]
    };
    setState(updated);
    syncWithServer(updated);
  };

  const handleDeleteEvent = (id: string) => {
    const updated = {
      ...state,
      events: state.events.filter(e => e.id !== id)
    };
    setState(updated);
    syncWithServer(updated);
  };

  // 6b. Contextual Memory Operations (Add/Delete memory snippets)
  const handleAddMemory = (memoryText: string) => {
    if (!memoryText.trim()) return;
    const updatedMemories = [...(state.memories || []), memoryText.trim()];
    const updated = {
      ...state,
      memories: updatedMemories
    };
    setState(updated);
    syncWithServer(updated);
  };

  const handleDeleteMemory = (index: number) => {
    const updatedMemories = (state.memories || []).filter((_, idx) => idx !== index);
    const updated = {
      ...state,
      memories: updatedMemories
    };
    setState(updated);
    syncWithServer(updated);
  };

  // 7. Medical Document Intelligence: Merger Engine (WOW CLINICAL IMPORTER)
  const handleImportExtracted = (extractedMeds: any[], extractedApps: any[]) => {
    let updatedMeds = [...state.medications];
    let updatedApps = [...state.appointments];

    extractedMeds.forEach(m => {
      updatedMeds.push({
        id: 'med-' + Math.random().toString(36).substring(2, 9),
        member: 'Grandma', // Default allocation
        name: m.name,
        dosage: m.dosage,
        frequency: m.frequency,
        times: m.times || ["08:00"],
        instructions: m.instructions || 'Parsed via Clinical OCR Scan',
        refillDue: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0],
        stock: m.daysSupply || 30,
        maxStock: m.daysSupply || 30,
        adherence: {}
      });
    });

    extractedApps.forEach(a => {
      updatedApps.push({
        id: 'app-' + Math.random().toString(36).substring(2, 9),
        member: 'Grandma',
        name: a.name,
        docName: a.docName,
        department: 'Primary Guidance',
        dateTime: a.dateTime || new Date(Date.now() + 2*24*60*60*1000).toISOString().slice(0, 16),
        location: a.location || 'St. Jude Medical Clinic',
        checklist: [
          'Bring medicine container',
          'Arrive 15 mins early'
        ],
        travelNotes: 'Taxicab requested',
        notes: a.notes || 'Integrated Followup check'
      });
    });

    const updated = {
      ...state,
      medications: updatedMeds,
      appointments: updatedApps
    };

    setState(updated);
    syncWithServer(updated);
  };

  // 8. Multi-Agent Chat Console Dispatcher
  const handleSendMessage = async (text: string) => {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const userMsg: ChatMessage = {
      id: 'user-' + Date.now(),
      role: 'user',
      content: text,
      timestamp
    };

    setChatHistory(prev => [...prev, userMsg]);
    setIsSending(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ prompt: text })
      });
      const data = await response.json();

      if (data.success) {
        const assistantMsg: ChatMessage = {
          id: 'assistant-' + Date.now(),
          role: 'assistant',
          content: data.content,
          senderName: 'Health Briefing Agent',
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
          agentLogs: data.agentLogs || []
        };
        // If Suggestions are available they will be appended to custom nodes so user can Approve in UI
        if (data.updateSuggestions) {
          (assistantMsg as any).updateSuggestions = data.updateSuggestions;
        }

        setChatHistory(prev => [...prev, assistantMsg]);
      }
    } catch (err) {
      console.error("Chat dispatch error", err);
    } finally {
      setIsSending(false);
    }
  };

  const handleApplyUpdateSuggestion = (suggestions: any) => {
    let updated = { ...state };
    
    if (suggestions.groceries && suggestions.groceries.length > 0) {
      const updatedGroc = [...state.groceries];
      suggestions.groceries.forEach((item: any) => {
        updatedGroc.push({
          id: 'groc-' + Math.random().toString(36).substring(2, 9),
          name: item.name,
          category: item.category || 'Pharmacy & Health',
          quantity: item.quantity || '1 unit',
          autoReorder: true,
          stockLevel: 'Low'
        });
      });
      updated.groceries = updatedGroc;
    }

    if (suggestions.medications && suggestions.medications.length > 0) {
      const updatedMeds = [...state.medications];
      suggestions.medications.forEach((item: any) => {
        updatedMeds.push({
          id: 'med-' + Math.random().toString(36).substring(2, 9),
          member: item.member || 'Grandma',
          name: item.name,
          dosage: item.dosage || '1 tablet',
          frequency: item.frequency || 'Once daily',
          times: item.times || ['08:00'],
          instructions: item.instructions || 'Parsed suggestion',
          refillDue: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0],
          stock: item.stock || 30,
          maxStock: item.maxStock || 30,
          adherence: {}
        });
      });
      updated.medications = updatedMeds;
    }

    setState(updated);
    syncWithServer(updated);
  };

  const handleClearChat = () => {
    setChatHistory([INITIAL_CHAT_MESSAGE]);
  };

  // 9. Hard state wipe (Purges database state and restores clinical defaults)
  const handleHardReset = async () => {
    try {
      await fetch('/api/reset-state', { method: 'POST' });
    } catch (err) {
      console.error("Failed to reset database:", err);
    }
    window.location.reload();
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'medications', label: 'Pill Schedules', icon: Pill },
    { id: 'appointments', label: 'Doctor Visits', icon: Calendar },
    { id: 'groceries', label: 'Pantry/Nutrition', icon: ShoppingBag },
    { id: 'calendar', label: 'Calendar Dates', icon: Calendar },
    { id: 'document-agent', label: 'Clinical OCR', icon: Sparkles, badge: 'WOW' },
    { id: 'briefing', label: 'Weekly Briefing', icon: FileText, badge: 'AI' },
    { id: 'chat', label: 'Ask FamilyCare AI', icon: Bot },
    { id: 'privacy', label: 'Privacy & Security', icon: Lock }
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#F7F5F0] flex flex-col justify-center items-center text-[#2F5D50] space-y-4">
        <RefreshCw className="w-10 h-10 text-[#2F5D50] animate-spin" />
        <div className="space-y-2 text-center animate-pulse">
          <h4 className="font-bold text-[#2D2D2D] tracking-wider font-display text-base">FAMILYCARE AI</h4>
          <p className="text-xs text-gray-400">Mounting private sandbox storage...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F7F5F0] text-[#2D2D2D] flex flex-col">
      
      {/* Top Navigation Header bar */}
      <header className="bg-[#FCFBF8] border-b border-[#DFDCD0] sticky top-0 z-50 px-6 py-3.5 shadow-sm flex items-center justify-between">
        <div className="flex items-center gap-2.5">
          <button 
            onClick={() => setSidebarOpen(!sidebarOpen)} 
            className="md:hidden text-gray-500 hover:text-gray-800 p-1"
          >
            <Menu className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#F7F5F0] text-[#163A24] border border-[#DFDCD0] rounded-xl">
              <Heart className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-bold font-display text-xl tracking-wide text-[#2D2D2D] leading-tight">FamilyCare AI</h1>
              <span className="text-[10px] text-[#2F5D50] block font-medium uppercase tracking-widest font-sans">PRIVACY-FIRST CONCIERGE</span>
            </div>
          </div>
        </div>

        {/* System safety badges */}
        <div className="hidden md:flex items-center gap-4 text-xs font-sans">
          <div className="flex items-center gap-1.5 text-[#2F5D50] bg-[#2F5D50]/10 px-3 py-1 rounded-full border border-[#2F5D50]/20">
            <ShieldCheck className="w-4 h-4 text-[#2F5D50]" />
            <span className="font-semibold text-[10px] uppercase tracking-wider">HIPAA SECURE</span>
          </div>
          <div className="flex items-center gap-1.5 text-[#D96B27] bg-[#D96B27]/10 px-3 py-1 rounded-full border border-[#D96B27]/20">
            <Database className="w-4 h-4 text-[#D96B27]" />
            <span className="font-semibold text-[10px] uppercase tracking-wider">SANDBOX PROTECTED</span>
          </div>
        </div>
      </header>

      {/* Main Container Layout */}
      <div className="flex-1 flex relative">
        
        {/* Sidebar Nav rail */}
        <aside className={`
          fixed md:sticky top-[53px] bottom-0 left-0 z-40 
          w-64 bg-[#FCFBF8] border-r border-[#DFDCD0] p-5 space-y-2
          transform transition-transform duration-200 md:transform-none
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full md:translate-x-0'}
        `}>
          <div className="text-[10px] uppercase font-bold tracking-widest font-sans text-gray-400 mb-4 pl-2 shrink-0">
            Navigation Rail
          </div>

          <nav className="space-y-1.5 flex-1">
            {menuItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setSidebarOpen(false);
                  }}
                  className={`
                    w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold tracking-wide transition-all cursor-pointer select-none
                    ${isActive 
                      ? 'bg-[#2E7D5A] text-white font-bold shadow-sm' 
                      : 'text-gray-500 hover:text-[#2D2D2D] hover:bg-[#F0EDE5]/60'
                    }
                  `}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4.5 h-4.5 shrink-0 ${isActive ? 'text-white' : 'text-gray-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span className="text-[9px] bg-[#D96B27] text-white px-1.5 py-0.5 rounded font-sans font-bold animate-pulse">
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Sidebar backdrop dismiss triggers */}
        {sidebarOpen && (
          <div 
            onClick={() => setSidebarOpen(false)} 
            className="fixed inset-0 bg-black/40 backdrop-blur-xs z-30 md:hidden"
          ></div>
        )}

        {/* Central Router Workspace Frame */}
        <main className="flex-1 p-4 sm:p-6 overflow-x-hidden">
          {activeTab === 'dashboard' && (
            <Dashboard 
              medications={state.medications}
              appointments={state.appointments}
              groceries={state.groceries}
              events={state.events}
              onNavigate={setActiveTab}
              onAdherenceToggle={handleAdherenceToggle}
            />
          )}

          {activeTab === 'medications' && (
            <MedicationsList 
              medications={state.medications}
              onAddMedication={handleAddMedication}
              onDeleteMedication={handleDeleteMedication}
              onAdherenceToggle={handleAdherenceToggle}
              onRefillStock={handleRefillStock}
            />
          )}

          {activeTab === 'appointments' && (
            <AppointmentsList 
              appointments={state.appointments}
              onAddAppointment={handleAddAppointment}
              onDeleteAppointment={handleDeleteAppointment}
              onToggleChecklistItem={handleToggleChecklistItem}
            />
          )}

          {activeTab === 'groceries' && (
            <GroceriesList 
              groceries={state.groceries}
              medications={state.medications}
              mealPlans={state.mealPlans}
              onAddGrocery={handleAddGrocery}
              onDeleteGrocery={handleDeleteGrocery}
              onToggleStockLevel={handleToggleStockLevel}
              onAddFromSuggestions={handleAddFromSuggestions}
            />
          )}

          {activeTab === 'calendar' && (
            <FamilyCalendar 
              events={state.events}
              appointments={state.appointments}
              onAddEvent={handleAddEvent}
              onDeleteEvent={handleDeleteEvent}
            />
          )}

          {activeTab === 'document-agent' && (
            <DocumentIntelligence 
              onImportExtracted={handleImportExtracted}
              onNavigate={setActiveTab}
            />
          )}

          {activeTab === 'briefing' && (
            <FamilyBriefing 
              memories={state.memories || []}
              onAddMemory={handleAddMemory}
              onDeleteMemory={handleDeleteMemory}
            />
          )}

          {activeTab === 'chat' && (
            <AgentConsole 
              chatHistory={chatHistory}
              onSendMessage={handleSendMessage}
              onClearChat={handleClearChat}
              onApplyUpdateSuggestion={handleApplyUpdateSuggestion}
              isSending={isSending}
            />
          )}

          {activeTab === 'privacy' && (
            <PrivacySettings 
              onHardReset={handleHardReset}
              medications={state.medications}
              appointments={state.appointments}
            />
          )}
        </main>

      </div>

    </div>
  );
}
