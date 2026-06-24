import React, { useState } from 'react';
import { 
  Calendar, 
  MapPin, 
  Clock, 
  User, 
  FileText, 
  CheckSquare, 
  Square, 
  Plus, 
  Trash2,
  AlertCircle
} from 'lucide-react';
import { Appointment, FamilyMember } from '../types';

interface AppointmentsListProps {
  appointments: Appointment[];
  onAddAppointment: (app: Omit<Appointment, 'id'>) => void;
  onDeleteAppointment: (id: string) => void;
  onToggleChecklistItem: (appId: string, itemIdx: number) => void;
}

export default function AppointmentsList({
  appointments,
  onAddAppointment,
  onDeleteAppointment,
  onToggleChecklistItem
}: AppointmentsListProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newApp, setNewApp] = useState({
    member: 'Grandma' as Exclude<FamilyMember, 'All'>,
    name: '',
    docName: '',
    department: '',
    dateTime: '',
    location: '',
    checklistText: '', // Will split by lines
    travelNotes: '',
    notes: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newApp.name || !newApp.docName || !newApp.dateTime) return;
    
    const checklist = newApp.checklistText
      .split('\n')
      .map(line => line.trim())
      .filter(line => line.length > 0);

    onAddAppointment({
      member: newApp.member,
      name: newApp.name,
      docName: newApp.docName,
      department: newApp.department,
      dateTime: newApp.dateTime,
      location: newApp.location,
      checklist,
      travelNotes: newApp.travelNotes,
      notes: newApp.notes
    });

    setIsAdding(false);
    setNewApp({
      member: 'Grandma',
      name: '',
      docName: '',
      department: '',
      dateTime: '',
      location: '',
      checklistText: '',
      travelNotes: '',
      notes: ''
    });
  };

  const sortedAppointments = [...appointments].sort((a, b) => a.dateTime.localeCompare(b.dateTime));

  return (
    <div className="space-y-6 animate-slide-up">
      
      {/* Title Header with Add button */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#FCFBF8] border border-[#DFDCD0] p-5 rounded-xl shadow-sm">
        <div>
          <h2 className="text-base font-bold font-display text-[#2D2D2D] flex items-center gap-2">
            <Calendar className="w-5 h-5 text-[#2F5D50]" /> Planned Doctor & Clinic Visits
          </h2>
          <p className="text-xs text-gray-550 mt-0.5 font-sans">Prepare questions, checklist sheets, and transport logs beforehand.</p>
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 bg-gradient-to-r from-[#163A24] to-[#2F5D50] hover:from-[#1b472c] hover:to-[#2E7D5A] text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition-all border border-[#163A24]/20 shadow-xs shrink-0"
        >
          <Plus className="w-4 h-4" /> Schedule Doctor Appointment
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleSubmit} className="bg-[#FCFBF8] border border-[#DFDCD0] rounded-xl p-5 shadow-md space-y-4 animate-fade-in">
          <div className="flex justify-between items-center pb-2 border-b border-[#DFDCD0]">
            <h3 className="text-sm font-bold font-display uppercase tracking-wider text-[#2D2D2D]">Schedule Medical Appointment</h3>
            <button type="button" onClick={() => setIsAdding(false)} className="text-xs text-[#9B1C1C] hover:underline font-semibold font-sans">Cancel</button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1 font-medium">Family Member</label>
              <select
                value={newApp.member}
                onChange={e => setNewApp({...newApp, member: e.target.value as any})}
                className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs font-sans focus:outline-none"
              >
                <option value="Grandma">Grandma</option>
                <option value="Dad">Dad</option>
                <option value="Mom">Mom</option>
                <option value="John">John</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1 font-medium">Appointment Title / Purpose</label>
              <input
                type="text"
                value={newApp.name}
                onChange={e => setNewApp({...newApp, name: e.target.value})}
                placeholder="e.g., Diabetic checkup, Dental hygiene"
                className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs font-sans focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1 font-medium">Doctor Name</label>
              <input
                type="text"
                value={newApp.docName}
                onChange={e => setNewApp({...newApp, docName: e.target.value})}
                placeholder="e.g., Dr. Ronald Aris (Endocrinology)"
                className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs font-sans focus:outline-none"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1 font-medium">Medical Department</label>
              <input
                type="text"
                value={newApp.department}
                onChange={e => setNewApp({...newApp, department: e.target.value})}
                placeholder="e.g., Cardiology, Endocrinology"
                className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs font-sans focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1 font-medium">Date & Time</label>
              <input
                type="datetime-local"
                value={newApp.dateTime}
                onChange={e => setNewApp({...newApp, dateTime: e.target.value})}
                className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs bg-transparent focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1 font-medium">Location Address</label>
              <input
                type="text"
                value={newApp.location}
                onChange={e => setNewApp({...newApp, location: e.target.value})}
                placeholder="e.g., St. Jude Clinic, Room 304"
                className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs font-sans focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1 font-medium">Travel & Transport Logs</label>
              <input
                type="text"
                value={newApp.travelNotes}
                onChange={e => setNewApp({...newApp, travelNotes: e.target.value})}
                placeholder="e.g., Medicare cab booked for 09:50 AM."
                className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs font-sans focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1 font-medium">Consultation Notes</label>
              <input
                type="text"
                value={newApp.notes}
                onChange={e => setNewApp({...newApp, notes: e.target.value})}
                placeholder="e.g., Bring home BP logs. Loose clothing."
                className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs font-sans focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-gray-500 mb-1 font-medium">Preparation Checklist items (one per line)</label>
            <textarea
              value={newApp.checklistText}
              onChange={e => setNewApp({...newApp, checklistText: e.target.value})}
              placeholder="Bring sugar logs logbook&#10;Bring recent laboratory results&#10;Inquire about dose adjustments"
              rows={3}
              className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs font-mono focus:outline-none"
            ></textarea>
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-[#163A24] to-[#2F5D50] hover:from-[#1b472c] hover:to-[#2E7D5A] text-white font-bold py-3 px-4 rounded-xl text-xs transition-colors cursor-pointer border border-[#163A24]/20 shadow-xs"
          >
            Create Clinic Schedulings
          </button>
        </form>
      )}

      {/* Appointment Timeline List */}
      <div className="space-y-4 font-sans">
        {sortedAppointments.length === 0 ? (
          <div className="bg-[#FCFBF8] border border-[#DFDCD0] p-6 rounded-xl text-center italic text-gray-400 shadow-sm">
            No upcoming clinic checkups scheduled. Click 'Schedule Doctor Appointment' above to plan one.
          </div>
        ) : (
          sortedAppointments.map(app => {
            const formattedDate = new Date(app.dateTime).toLocaleDateString([], {
              weekday: 'short',
              month: 'short',
              day: 'numeric',
              year: 'numeric'
            });
            const formattedTime = new Date(app.dateTime).toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit'
            });

            return (
              <div key={app.id} className="bg-[#FCFBF8] border border-[#DFDCD0] rounded-xl p-5 shadow-sm space-y-4 hover:border-[#2F5D50]/60 transition-colors">
                
                {/* Header Row */}
                <div className="flex flex-col sm:flex-row justify-between items-start gap-2 border-b border-[#DFDCD0] pb-3">
                  <div className="space-y-1">
                    <span className="text-[10px] bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] px-2.5 py-0.5 rounded-full font-mono uppercase font-bold">
                      {app.member}
                    </span>
                    <h3 className="text-base font-bold font-display text-[#2D2D2D] tracking-wide">{app.name}</h3>
                    <div className="text-xs text-gray-600 font-medium flex items-center gap-1.5 font-sans">
                      <User className="w-3.5 h-3.5 text-[#2F5D50]" />
                      <span>{app.docName}</span>
                      {app.department && <span className="text-gray-400">({app.department})</span>}
                    </div>
                  </div>

                  <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
                    <div className="text-right">
                      <div className="text-xs font-semibold text-[#2D2D2D] uppercase tracking-widest font-mono flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5 text-[#2F5D50]" /> {formattedDate}
                      </div>
                      <div className="text-[11px] text-[#D96B27] font-mono mt-0.5">{formattedTime}</div>
                    </div>
                    <button
                      onClick={() => onDeleteAppointment(app.id)}
                      className="text-gray-450 hover:text-[#9B1C1C] p-1 cursor-pointer transition-colors"
                      title="De-register Appointment"
                    >
                      <Trash2 className="w-4.5 h-4.5" />
                    </button>
                  </div>
                </div>

                {/* Info Block Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                  
                  {/* Left block - Venue and Travel Logistics */}
                  <div className="space-y-2.5 bg-[#F7F5F0] p-3.5 rounded-xl border border-[#DFDCD0]">
                    <div className="flex items-start gap-2.5">
                      <MapPin className="w-4 h-4 text-[#D96B27] shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Clinic Location</span>
                        <span className="text-gray-700 font-medium leading-relaxed">{app.location}</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2.5 pt-2 border-t border-[#DFDCD0]/50">
                      <Clock className="w-4 h-4 text-[#2F5D50] shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Transportation & Travel Plans</span>
                        <span className="text-gray-700 leading-relaxed">{app.travelNotes || "No specific transport booked."}</span>
                      </div>
                    </div>
                  </div>

                  {/* Right block - Clinicial description */}
                  <div className="space-y-2 bg-[#F7F5F0] p-3.5 rounded-xl border border-[#DFDCD0]">
                    <div className="flex items-start gap-2">
                      <FileText className="w-4 h-4 text-[#2F5D50] shrink-0 mt-0.5" />
                      <div>
                        <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider block">Clinical Notes</span>
                        <p className="text-gray-700 leading-relaxed mt-0.5 pr-1">{app.notes || "Standard clinical check-up schedules."}</p>
                      </div>
                    </div>
                  </div>

                </div>

                {/* Pre-visit checklist card section */}
                {app.checklist && app.checklist.length > 0 && (
                  <div className="bg-[#F7F5F0] p-4 rounded-xl border border-[#DFDCD0] space-y-2.5">
                    <div className="text-[10px] uppercase font-bold text-[#2F5D50] tracking-widest font-sans flex items-center gap-1">
                      <CheckSquare className="w-4 h-4 text-[#2F5D50] animate-pulse" /> Pre-Consultation Gathering Checklist
                    </div>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                      {app.checklist.map((item, idx) => {
                        const isDone = item.startsWith("[✓] ");
                        const cleanItem = isDone ? item.slice(4) : item;

                        return (
                          <button
                            key={idx}
                            onClick={() => onToggleChecklistItem(app.id, idx)}
                            className={`flex items-start gap-2.5 text-left p-2.5 rounded-xl border cursor-pointer select-none transition-all ${
                              isDone 
                                ? 'bg-[#2E7D5A]/10 text-[#2E7D5A] border-[#2E7D5A]/20' 
                                : 'bg-[#FCFBF8] text-gray-655 border-[#DFDCD0] hover:border-gray-400'
                            }`}
                          >
                            <div className="shrink-0 mt-0.5">
                              {isDone ? (
                                <CheckSquare className="w-4 h-4 text-[#2E7D5A]" />
                              ) : (
                                <Square className="w-4 h-4 text-gray-400" />
                              )}
                            </div>
                            <span className="leading-relaxed text-[11px] font-sans">{cleanItem}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

              </div>
            );
          })
        )}
      </div>

    </div>
  );
}
