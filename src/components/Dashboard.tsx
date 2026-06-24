import React, { useState } from 'react';
import { 
  Heart, 
  Activity, 
  Calendar, 
  ShoppingBag, 
  AlertTriangle, 
  CheckCircle, 
  Bell, 
  ShieldAlert, 
  PhoneCall, 
  Sparkles,
  ArrowRight,
  Clock
} from 'lucide-react';
import { Medication, Appointment, GroceryItem, CalendarEvent } from '../types';

interface DashboardProps {
  medications: Medication[];
  appointments: Appointment[];
  groceries: GroceryItem[];
  events: CalendarEvent[];
  onNavigate: (tab: string) => void;
  onAdherenceToggle: (medId: string, timeSlot: string) => void;
}

export default function Dashboard({
  medications,
  appointments,
  groceries,
  events,
  onNavigate,
  onAdherenceToggle
}: DashboardProps) {
  const [sosActive, setSosActive] = useState(false);
  const [sosContacted, setSosContacted] = useState(false);

  // Calculate stats
  const lowStockMeds = medications.filter(m => m.stock <= 5);
  const pendingGroceries = groceries.filter(g => g.stockLevel === 'Low');
  
  // Calculate today's adherence rate
  const todayStr = new Date().toISOString().split('T')[0];
  let totalScheduled = 0;
  let totalTaken = 0;

  medications.forEach(m => {
    m.times.forEach(t => {
      totalScheduled++;
      const key = `${todayStr}_${t}`;
      if (m.adherence[key]) {
        totalTaken++;
      }
    });
  });

  const adherenceRate = totalScheduled > 0 ? Math.round((totalTaken / totalScheduled) * 100) : 100;

  // Next upcoming appointment
  const nextApp = appointments.length > 0 ? [...appointments].sort((a,b) => a.dateTime.localeCompare(b.dateTime))[0] : null;
  // Next calendar event
  const nextEvt = events.length > 0 ? [...events].sort((a,b) => a.date.localeCompare(b.date))[0] : null;

  const handleSosTrigger = () => {
    setSosActive(true);
    setSosContacted(false);
    setTimeout(() => {
      setSosContacted(true);
    }, 2000);
  };

  return (
    <div className="space-y-6 animate-slide-up">
      {/* Hero Welcome Banner */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#163A24] via-[#214B35] to-[#2F5D50] border border-[#163A24]/30 rounded-2xl p-6 sm:p-8 shadow-md text-white">
        <div className="absolute right-0 top-0 -mt-12 -mr-12 w-96 h-96 bg-white/5 rounded-full blur-3xl"></div>
        
        <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2 max-w-xl">
            <div className="inline-flex items-center gap-2 bg-white/15 text-white/90 px-3 py-1 rounded-full text-xs font-semibold border border-white/10">
              <Sparkles className="w-3.5 h-3.5" />
              Privacy-First Personal Concierge
            </div>
            <h1 className="text-3xl sm:text-4xl font-extrabold font-display tracking-tight text-white mb-2">
              FamilyCare AI
            </h1>
            <p className="text-[#FCFBF8]/80 text-sm sm:text-base leading-relaxed font-sans">
              Your autonomous AI concierge is monitoring family medical routines, grocery supplies, doctor checklist preparations, and special birthdays locally.
            </p>
          </div>
          
          <div className="flex bg-white/10 backdrop-blur-xs border border-white/15 p-4 rounded-xl items-center gap-4 w-full md:w-auto">
            <div className="p-3 rounded-xl bg-white/15 text-white">
              <Activity className="w-7 h-7 animate-pulse" />
            </div>
            <div>
              <div className="text-[10px] text-[#FCFBF8]/80 font-semibold uppercase tracking-widest font-sans">Today's Adherence</div>
              <div className="text-2xl font-bold font-display text-white">{adherenceRate}%</div>
              <div className="text-xs text-[#FCFBF8]/75 font-medium font-sans">
                {totalTaken} of {totalScheduled} medication doses logged
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Grid Layout: Main Briefing & Emergency Contact Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: Daily Care Briefing */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-[#FCFBF8] border border-[#DFDCD0] rounded-xl p-6 shadow-sm">
            <div className="flex justify-between items-center mb-4 pb-4 border-b border-[#DFDCD0]">
              <h2 className="text-lg font-bold font-display text-[#2D2D2D] flex items-center gap-2">
                <Heart className="w-5 h-5 text-[#9B1C1C]" />
                Intelligent Family Summary
              </h2>
              <span className="text-xs text-gray-400 font-medium flex items-center gap-1 font-sans">
                <Clock className="w-3.5 h-3.5 text-[#2F5D50]" /> Just Synced (Local)
              </span>
            </div>

            {/* Simulated Multi-Agent Briefing Box */}
            <div className="space-y-4">
              <div className="bg-[#F7F5F0] p-4 rounded-xl border border-[#DFDCD0] leading-relaxed text-sm text-[#2D2D2D] space-y-3 font-sans">
                <p>
                  <strong>Today's Health Status:</strong> Grandma Eleanor has successfully checked off her morning 8:00 AM prescription of <span className="text-[#163A24] font-semibold">Metformin (500mg)</span>.
                </p>
                <div className="border-l-3 border-[#D96B27] bg-[#D96B27]/5 p-3 rounded-r-xl text-[#2D2D2D] text-xs">
                  <span className="font-bold flex items-center gap-1.5 mb-1 text-[#D96B27] uppercase tracking-wider text-[10px]">
                    <AlertTriangle className="w-4 h-4" /> Attention Required:
                  </span>
                  Dad Robert missed his morning 8:00 AM dose of <span className="font-medium underline">Lisinopril (10mg)</span> today. Escalled alert guidelines recommend prompting a gentle local reminder during lunch.
                </div>
                <p>
                  <strong>Upcoming Visits:</strong> Grandma's <span className="text-[#163A24] font-semibold">Diabetic Check-up</span> with Dr. Ronald Aris is this Thursday, June 25th at 10:30 AM.
                </p>
                <p>
                  <strong>Logistics & Supplies:</strong> Pantry stocks are low on 'Skimmed Milk'. Atorvastatin (Mom's cholesterol) has only 4 tablets remaining; a pharmacy pickup is suggested before the weekend.
                </p>
              </div>

              {/* Action Suggestion Tags */}
              <div className="flex flex-col sm:flex-row gap-3">
                <button 
                  onClick={() => onNavigate('document-agent')} 
                  className="flex-1 text-left bg-[#FCFBF8] hover:bg-[#F7F5F0] border border-[#DFDCD0] p-4.5 rounded-xl flex items-center justify-between transition-all group cursor-pointer shadow-xs"
                >
                  <div className="space-y-0.5">
                    <div className="text-[10px] text-[#2E7D5A] font-bold uppercase tracking-widest font-sans">Wow Feature</div>
                    <div className="text-sm font-bold text-[#2D2D2D] font-sans">Clinical OCR Reader</div>
                    <p className="text-xs text-gray-400 font-sans">Upload prescription to auto-add meds</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-[#2E7D5A] transition-transform group-hover:translate-x-1" />
                </button>

                <button 
                  onClick={() => onNavigate('chat')} 
                  className="flex-1 text-left bg-[#FCFBF8] hover:bg-[#F7F5F0] border border-[#DFDCD0] p-4.5 rounded-xl flex items-center justify-between transition-all group cursor-pointer shadow-xs"
                >
                  <div className="space-y-0.5">
                    <div className="text-[10px] text-[#D96B27] font-bold uppercase tracking-widest font-sans">Multi-Agent Chat</div>
                    <div className="text-sm font-bold text-[#2D2D2D] font-sans">Talk to Care Agents</div>
                    <p className="text-xs text-gray-400 font-sans">Simulate schedules via voice input</p>
                  </div>
                  <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-[#D96B27] transition-transform group-hover:translate-x-1" />
                </button>
              </div>
            </div>
          </div>

          {/* Quick Schedule Glances */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            
            {/* Upcoming Appointment Widget */}
            <div className="bg-[#FCFBF8] border border-[#DFDCD0] rounded-xl p-5 shadow-sm space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#2F5D50] flex items-center gap-2 font-sans">
                <Calendar className="w-4 h-4 text-[#2F5D50]" /> Next Dr. Appointment
              </h3>
              {nextApp ? (
                <div className="bg-[#F7F5F0] p-3.5 rounded-xl border border-[#DFDCD0] space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold text-sm text-[#2D2D2D] font-sans">{nextApp.name}</h4>
                      <p className="text-xs text-gray-500 mt-0.5 font-sans">{nextApp.docName}</p>
                    </div>
                    <span className="text-[10px] bg-[#FAF9F6] text-[#2D2D2D] font-mono py-0.5 px-2 rounded-full border border-[#DFDCD0]">
                      {nextApp.member}
                    </span>
                  </div>
                  <div className="text-xs text-[#2D2D2D] flex items-center gap-1.5 bg-[#FAF9F6] py-1 px-2.5 rounded border border-[#DFDCD0] font-sans">
                    <Clock className="w-3.5 h-3.5 text-[#2F5D50]" />
                    <span>{new Date(nextApp.dateTime).toLocaleDateString([], {weekday: 'short', month: 'short', day: 'numeric'})} at {new Date(nextApp.dateTime).toLocaleTimeString([], {hour: '2-digit', minute: '2-digit'})}</span>
                  </div>
                  <div className="text-[11px] text-gray-400 pl-1 italic font-sans">
                    "{nextApp.location}"
                  </div>
                </div>
              ) : (
                <p className="text-xs text-gray-400 italic font-sans">No scheduled appointments.</p>
              )}
            </div>

            {/* Next Calendar Event Widget */}
            <div className="bg-[#FCFBF8] border border-[#DFDCD0] rounded-xl p-5 shadow-sm space-y-3">
              <h3 className="text-xs font-bold uppercase tracking-widest text-[#2F5D50] flex items-center gap-2 font-sans">
                <Sparkles className="w-4 h-4 text-[#D96B27]" /> Upcoming Family Event
              </h3>
              {nextEvt ? (
                <div className="bg-[#F7F5F0] p-3.5 rounded-xl border border-[#DFDCD0] space-y-2">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="font-semibold text-sm text-[#2D2D2D] font-sans">{nextEvt.name}</h4>
                      <p className="text-xs text-gray-500 mt-0.5 font-sans">{nextEvt.notes}</p>
                    </div>
                    <span className={`text-[10px] py-0.5 px-2 rounded-full font-mono uppercase font-semibold ${
                      nextEvt.type === 'birthday' ? 'bg-[#D96B27]/10 text-[#D96B27] border border-[#D96B27]/20' : 'bg-[#FAF9F6] text-gray-650'
                    }`}>
                      {nextEvt.type}
                    </span>
                  </div>
                  <div className="text-xs text-[#2D2D2D] font-sans">
                    Date: <span className="font-mono text-[#D96B27] text-xs font-bold">{nextEvt.date}</span> at {nextEvt.time}
                  </div>
                </div>
              ) : (
                <p className="text-xs text-gray-400 italic font-sans">No family events scheduled.</p>
              )}
            </div>
            
          </div>
        </div>

        {/* Right 1 Column: Care Emergency & Quick Action panel */}
        <div className="space-y-6">
          
          {/* Emergency Alert Panel */}
          <div className="bg-[#FCFBF8] border border-[#9B1C1C]/35 rounded-xl p-6 shadow-sm relative overflow-hidden flex flex-col justify-between">
            <div className="absolute right-0 top-0 -mt-8 -mr-8 w-32 h-32 bg-[#9B1C1C]/5 rounded-full blur-2xl"></div>
            
            <div className="space-y-4">
              <div className="flex items-center gap-2 text-[#9B1C1C]">
                <ShieldAlert className="w-5 h-5 animate-pulse" />
                <h2 className="text-sm font-bold tracking-widest uppercase font-sans">Emergency Safe Guard</h2>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed font-sans">
                If grandma misses medications repeatedly or an acute situation arises, click the crisis SOS trigger to engage the pre-defined family notification sequence.
              </p>

              {!sosActive ? (
                <button 
                  onClick={handleSosTrigger}
                  className="w-full bg-[#9B1C1C] hover:bg-[#801313] active:bg-[#6b0f0f] text-white font-bold py-3 px-4 rounded-xl flex items-center justify-center gap-2 border border-[#9B1C1C]/25 transition-all cursor-pointer shadow-xs font-sans text-xs"
                >
                  <PhoneCall className="w-4 h-4 animate-bounce" />
                  Trigger Urgent SOS Broadcast
                </button>
              ) : (
                <div className="p-4 bg-[#9B1C1C]/5 border border-[#9B1C1C]/20 rounded-xl space-y-3">
                  <div className="flex items-center gap-2 text-[#9B1C1C] font-bold text-sm font-sans">
                    <span className="inline-block w-2.5 h-2.5 bg-[#9B1C1C] rounded-full animate-ping"></span>
                    <span>Broadcasting Alerts...</span>
                  </div>
                  <p className="text-xs text-gray-600 font-sans">
                    Siren warnings sent securely to:
                  </p>
                  <ul className="text-xs text-gray-500 space-y-1 pl-4 list-disc font-mono">
                    <li>Primary Caregiver (Dad Robert)</li>
                    <li>Sponsor Nurse (Elena Diaz, RN)</li>
                    <li>St. Jude Clinical Duty Desk</li>
                  </ul>
                  {sosContacted && (
                    <div className="text-xs bg-[#2E7D5A]/10 text-[#2E7D5A] border border-[#2E7D5A]/30 rounded p-2 text-center font-medium mt-2 font-sans animate-pulse">
                      ✓ Failsafe connection verified. Responders alerted.
                    </div>
                  )}
                  <button 
                    onClick={() => setSosActive(false)} 
                    className="w-full mt-2 text-[11px] text-[#9B1C1C] hover:underline text-center block bg-transparent cursor-pointer font-sans"
                  >
                    Cancel / Disarm SOS Protocol
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Quick Metrics Checklist */}
          <div className="bg-[#FCFBF8] border border-[#DFDCD0] rounded-xl p-5 space-y-4 shadow-sm">
            <h3 className="text-[10px] font-bold uppercase tracking-widest text-[#2F5D50] font-sans">Concierge Alerts Panel</h3>
            
            <div className="space-y-2.5 font-sans">
              
              {/* Alert 1 */}
              <div className="flex items-start gap-2.5 text-xs bg-[#FAF9F6] border border-[#DFDCD0] p-3 rounded-xl hover:bg-[#F7F5F0] transition-colors shadow-2xs">
                <AlertTriangle className="w-4 h-4 text-[#D96B27] shrink-0 mt-0.5" />
                <div>
                  <div className="text-[#2D2D2D] font-bold">Mom - Atorvastatin Stock Warn</div>
                  <p className="text-gray-550 text-[11px] mt-0.5">Only 4 days left. Auto-reorder triggered.</p>
                </div>
              </div>

              {/* Alert 2 */}
              <div className="flex items-start gap-2.5 text-xs bg-[#FAF9F6] border border-[#DFDCD0] p-3 rounded-xl hover:bg-[#F7F5F0] transition-colors shadow-2xs">
                <Bell className="w-4 h-4 text-[#2F5D50] shrink-0 mt-0.5" />
                <div>
                  <div className="text-[#2D2D2D] font-bold">Grandma Eleanor - Pre-appointment Check</div>
                  <p className="text-gray-550 text-[11px] mt-0.5">Ensure you print HbA1c reports tomorrow.</p>
                </div>
              </div>

              {/* Alert 3 */}
              <div className="flex items-start gap-2.5 text-xs bg-[#FAF9F6] border border-[#DFDCD0] p-3 rounded-xl hover:bg-[#F7F5F0] transition-colors shadow-2xs">
                <CheckCircle className="w-4 h-4 text-[#2E7D5A] shrink-0 mt-0.5" />
                <div>
                  <div className="text-[#2D2D2D] font-bold">Weekly Adherence Goal Met</div>
                  <p className="text-gray-550 text-[11px] mt-0.5">Grandma Eleanor adherence: 100% since last Monday.</p>
                </div>
              </div>

            </div>
          </div>

        </div>
      </div>
    </div>
  );
}
