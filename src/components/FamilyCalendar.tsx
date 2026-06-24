import React, { useState } from 'react';
import { 
  Calendar, 
  Clock, 
  Trash2, 
  Plus, 
  AlertTriangle, 
  CheckCircle, 
  Gift, 
  Sparkles,
  ShieldCheck
} from 'lucide-react';
import { CalendarEvent, Appointment, FamilyMember } from '../types';

interface FamilyCalendarProps {
  events: CalendarEvent[];
  appointments: Appointment[];
  onAddEvent: (evt: Omit<CalendarEvent, 'id'>) => void;
  onDeleteEvent: (id: string) => void;
}

export default function FamilyCalendar({
  events,
  appointments,
  onAddEvent,
  onDeleteEvent
}: FamilyCalendarProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newEvent, setNewEvent] = useState({
    member: 'Grandma' as FamilyMember,
    name: '',
    date: '',
    time: '12:00',
    type: 'birthday' as any,
    notes: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEvent.name || !newEvent.date) return;
    
    onAddEvent({
      member: newEvent.member,
      name: newEvent.name,
      date: newEvent.date,
      time: newEvent.time,
      type: newEvent.type,
      notes: newEvent.notes
    });

    setIsAdding(false);
    setNewEvent({
      member: 'Grandma',
      name: '',
      date: '',
      time: '12:00',
      type: 'birthday',
      notes: ''
    });
  };

  // Check for conflicts between events and appointments (e.g., within 24 hours of each other)
  const conflicts: string[] = [];
  events.forEach(evt => {
    appointments.forEach(app => {
      const appDate = app.dateTime.split('T')[0];
      if (appDate === evt.date) {
        conflicts.push(`Scheduling Alert: ${evt.member}'s "${evt.name}" event occurs on the SAME DAY as clinical appointment "${app.name}" (${appDate}). Adjust timings to protect seniors from over-exhaustion.`);
      }
    });
  });

  const sortedEvents = [...events].sort((a,b) => a.date.localeCompare(b.date));

  return (
    <div className="space-y-6 animate-slide-up">
      
      {/* Title block with adding triggers */}
      <div className="flex justify-between items-center bg-[#FCFBF8] border border-[#DFDCD0] p-4.5 rounded-xl shadow-sm">
        <div>
          <h2 className="text-base font-bold font-display text-[#2D2D2D] flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#2F5D50]" /> Family Lifecycles & Milestones Coordinator
          </h2>
          <p className="text-xs text-gray-555 mt-0.5 font-sans">Synthesize family birthdays, vaccines boosting routines, and logistics timelines.</p>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 bg-gradient-to-r from-[#163A24] to-[#2F5D50] hover:from-[#1b472c] hover:to-[#2E7D5A] text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition-all border border-[#163A24]/20 shadow-xs shrink-0"
        >
          <Plus className="w-4 h-4" /> Declare Milestone/Event
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} className="bg-[#FCFBF8] border border-[#DFDCD0] rounded-xl p-5 shadow-md space-y-4 animate-fade-in">
          <div className="flex justify-between items-center pb-2 border-b border-[#DFDCD0]">
            <h3 className="text-sm font-bold font-display uppercase tracking-wider text-[#2D2D2D]">New Family Event Entry</h3>
            <button type="button" onClick={() => setIsAdding(false)} className="text-xs text-gray-405 hover:text-gray-700 font-semibold font-sans">Cancel</button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1 font-medium font-sans">Family Member</label>
              <select
                value={newEvent.member}
                onChange={e => setNewEvent({...newEvent, member: e.target.value as any})}
                className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs focus:outline-none focus:border-[#2F5D50]"
              >
                <option value="Grandma">Grandma</option>
                <option value="Dad">Dad</option>
                <option value="Mom">Mom</option>
                <option value="John">John</option>
                <option value="All">All Family</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1 font-medium font-sans">Event/Milestone Name</label>
              <input
                type="text"
                value={newEvent.name}
                onChange={e => setNewEvent({...newEvent, name: e.target.value})}
                placeholder="e.g., Dad's 54th Birthday, Flu Booster"
                className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs focus:outline-none focus:border-[#2F5D50]"
                required
              />
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1 font-medium font-sans">Event Category</label>
              <select
                value={newEvent.type}
                onChange={e => setNewEvent({...newEvent, type: e.target.value as any})}
                className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs focus:outline-none focus:border-[#2F5D50]"
              >
                <option value="birthday">Birthday Celebration</option>
                <option value="anniversary">Anniversary</option>
                <option value="vaccination">Vaccination Booster</option>
                <option value="checkup">Special Checkup</option>
                <option value="family">General Family Event</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1 font-medium font-sans">Target Date</label>
              <input
                type="date"
                value={newEvent.date}
                onChange={e => setNewEvent({...newEvent, date: e.target.value})}
                className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1 font-medium font-sans">Time Slot</label>
              <input
                type="time"
                value={newEvent.time}
                onChange={e => setNewEvent({...newEvent, time: e.target.value})}
                className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-gray-500 mb-1 font-medium font-sans">Additional Preparations & To-do Lists</label>
            <textarea
              value={newEvent.notes}
              onChange={e => setNewEvent({...newEvent, notes: e.target.value})}
              placeholder="e.g. Order blood-pressure compatible cake from bakery."
              rows={2}
              className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs focus:outline-none focus:border-[#2F5D50]"
            ></textarea>
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-[#163A24] to-[#2F5D50] hover:from-[#1b472c] hover:to-[#2E7D5A] text-white font-bold py-3 px-4 rounded-xl text-xs transition-colors cursor-pointer border border-[#163A24]/20 shadow-xs"
          >
            Create New Milestone
          </button>
        </form>
      )}

      {/* Conflicts and overlap checking widgets */}
      <div className="space-y-4">
        {conflicts.length > 0 ? (
          <div className="bg-[#D96B27]/10 border border-[#D96B27]/30 rounded-xl p-4 space-y-3.5 shadow-xs">
            <div className="flex items-center gap-2 text-[#D96B27] font-bold text-sm font-sans">
              <AlertTriangle className="w-5 h-5 animate-pulse" />
              <span>Coordinating Conflict Alert Detected!</span>
            </div>
            <div className="space-y-2 text-xs text-gray-850 font-sans">
              {conflicts.map((conflict, idx) => (
                <div key={idx} className="bg-[#FCFBF8] p-3 rounded-xl border border-[#D96B27]/20 font-medium leading-relaxed shadow-sm">
                  {conflict}
                </div>
              ))}
            </div>
          </div>
        ) : (
          <div className="bg-[#FCFBF8] border border-[#DFDCD0] p-4.5 rounded-xl flex items-center justify-between text-xs text-gray-500 shadow-sm font-sans">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4.5 h-4.5 text-[#2E7D5A] animate-pulse" />
              <span>Smart scheduling check: <strong className="text-[#2E7D5A]">Zero conflicts</strong> detected between healthcare checkups and milestones.</span>
            </div>
            <span className="text-[10px] uppercase font-mono tracking-wider font-semibold text-gray-405">Auto Guard active</span>
          </div>
        )}
      </div>

      {/* Grid of registered milestones */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 font-sans">
        {sortedEvents.length === 0 ? (
          <p className="text-xs text-gray-450 italic font-sans pl-2">No family events scheduled.</p>
        ) : (
          sortedEvents.map(evt => (
            <div key={evt.id} className="bg-[#FCFBF8] border border-[#DFDCD0] rounded-xl p-4.5 space-y-3.5 relative overflow-hidden group hover:border-[#2F5D50] transition-colors shadow-sm">
              
              <div className="flex justify-between items-start">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-xl ${
                    evt.type === 'birthday' 
                      ? 'bg-[#D96B27]/10 text-[#D96B27] border border-[#D96B27]/25' 
                      : evt.type === 'vaccination' 
                      ? 'bg-[#2E7D5A]/10 text-[#2E7D5A] border border-[#2E7D5A]/25'
                      : 'bg-[#F7F5F0] text-[#2F5D50] border border-[#DFDCD0]'
                  }`}>
                    {evt.type === 'birthday' ? <Gift className="w-5 h-5" /> : <Calendar className="w-5 h-5" />}
                  </div>
                  <div>
                    <h4 className="font-bold text-[#2D2D2D] text-sm tracking-wide font-display">{evt.name}</h4>
                    <span className="text-[10px] text-gray-450 font-mono font-medium block mt-0.5">Allocation: {evt.member}</span>
                  </div>
                </div>

                <button
                  onClick={() => onDeleteEvent(evt.id)}
                  className="text-gray-450 hover:text-[#9B1C1C] p-1 block md:opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer animate-fade-in"
                  title="Remove Event"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-[#F7F5F0] p-2.5 rounded-xl text-xs text-gray-655 leading-relaxed font-sans border border-[#DFDCD0]">
                {evt.notes || "No preparations guidelines added."}
              </div>

              <div className="flex justify-between items-center text-xs pt-1">
                <div className="flex items-center gap-1.5 text-gray-500">
                  <Clock className="w-3.5 h-3.5 text-[#2F5D50]" />
                  <span className="font-mono text-gray-700">{evt.date}</span> at <span>{evt.time}</span>
                </div>
                <span className="text-[10px] bg-[#F7F5F0] border border-[#DFDCD0] py-0.5 px-2.5 rounded-xl font-mono text-gray-500 capitalize">
                  {evt.type}
                </span>
              </div>

            </div>
          ))
        )}
      </div>

    </div>
  );
}
