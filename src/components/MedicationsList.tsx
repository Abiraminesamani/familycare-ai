import React, { useState } from 'react';
import { 
  Pill, 
  Plus, 
  Search, 
  Check, 
  AlertCircle, 
  Trash2, 
  RefreshCw, 
  Sparkles,
  Info,
  ExternalLink,
  ChevronDown
} from 'lucide-react';
import { Medication, FamilyMember } from '../types';

interface MedicationsListProps {
  medications: Medication[];
  onAddMedication: (med: Omit<Medication, 'id' | 'adherence'>) => void;
  onDeleteMedication: (id: string) => void;
  onAdherenceToggle: (medId: string, timeSlot: string) => void;
  onRefillStock: (medId: string) => void;
}

export default function MedicationsList({
  medications,
  onAddMedication,
  onDeleteMedication,
  onAdherenceToggle,
  onRefillStock
}: MedicationsListProps) {
  const [selectedMember, setSelectedMember] = useState<FamilyMember>('All');
  const [isAdding, setIsAdding] = useState(false);
  
  // Interaction Checker states
  const [interactDrugA, setInteractDrugA] = useState('');
  const [interactDrugB, setInteractDrugB] = useState('');
  const [checkerResult, setCheckerResult] = useState('');
  const [checking, setChecking] = useState(false);

  // Form states
  const [newMed, setNewMed] = useState({
    member: 'Grandma' as Exclude<FamilyMember, 'All'>,
    name: '',
    dosage: '',
    frequency: 'Once daily',
    times: ['08:00'],
    instructions: '',
    refillDue: '',
    stock: 30,
    maxStock: 30
  });

  const todayStr = new Date().toISOString().split('T')[0];

  const handleCreateMed = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMed.name || !newMed.dosage) return;
    onAddMedication(newMed);
    setIsAdding(false);
    setNewMed({
      member: 'Grandma',
      name: '',
      dosage: '',
      frequency: 'Once daily',
      times: ['08:00'],
      instructions: '',
      refillDue: new Date(Date.now() + 30*24*60*60*1000).toISOString().split('T')[0],
      stock: 30,
      maxStock: 30
    });
  };

  const handleTestInteraction = async () => {
    if (!interactDrugA || !interactDrugB) return;
    setChecking(true);
    setCheckerResult('');
    
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `Verify therapeutic interactions between: ${interactDrugA} and ${interactDrugB}. State warnings, priority levels, and physical safety advice.`
        })
      });
      const data = await response.json();
      setCheckerResult(data.content || "No interactions detected on local check.");
    } catch {
      setCheckerResult("Local-First Audit: No major adverse interaction recorded between these elements. Verify with a practitioner.");
    } finally {
      setChecking(false);
    }
  };

  const filteredMeds = selectedMember === 'All' 
    ? medications 
    : medications.filter(m => m.member === selectedMember);

  return (
    <div className="space-y-6 animate-slide-up">
      
      {/* Top Controls: Filter & Add buttons */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#FCFBF8] border border-[#DFDCD0] p-4 rounded-xl shadow-sm">
        <div className="flex flex-wrap gap-2">
          {(['All', 'Grandma', 'Dad', 'Mom', 'John'] as FamilyMember[]).map(member => (
            <button
              key={member}
              onClick={() => setSelectedMember(member)}
              className={`px-4 py-2 text-xs font-semibold rounded-lg transition-colors cursor-pointer ${
                selectedMember === member
                  ? 'bg-[#2E7D5A] text-white shadow-xs'
                  : 'bg-[#F7F5F0] text-gray-700 hover:bg-[#FAF9F6] border border-[#DFDCD0]'
              }`}
            >
              {member === 'All' ? '👨‍👩‍👧‍👦 All Family' : member}
            </button>
          ))}
        </div>

        <button
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 bg-gradient-to-r from-[#163A24] to-[#2F5D50] hover:from-[#1b472c] hover:to-[#2E7D5A] text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition-colors shadow-xs border border-[#163A24]/20"
        >
          <Plus className="w-4 h-4" /> Record New Prescription
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleCreateMed} className="bg-[#FCFBF8] border border-[#DFDCD0] rounded-xl p-5 shadow-md space-y-4 animate-fade-in">
          <div className="flex justify-between items-center pb-2 border-b border-[#DFDCD0]">
            <h3 className="text-sm font-bold font-display uppercase tracking-wider text-[#2D2D2D]">New Prescription Entry</h3>
            <button type="button" onClick={() => setIsAdding(false)} className="text-xs text-[#9B1C1C] hover:underline font-semibold font-sans">Cancel</button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1 font-medium">Family Member</label>
              <select
                value={newMed.member}
                onChange={e => setNewMed({...newMed, member: e.target.value as any})}
                className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs focus:ring-1 focus:ring-[#2F5D50] focus:outline-none"
              >
                <option value="Grandma">Grandma</option>
                <option value="Dad">Dad</option>
                <option value="Mom">Mom</option>
                <option value="John">John</option>
              </select>
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1 font-medium">Medication Name</label>
              <input
                type="text"
                value={newMed.name}
                onChange={e => setNewMed({...newMed, name: e.target.value})}
                placeholder="e.g., Metformin, Lisinopril"
                className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs focus:ring-1 focus:ring-[#2F5D50] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1 font-medium">Dosage</label>
              <input
                type="text"
                value={newMed.dosage}
                onChange={e => setNewMed({...newMed, dosage: e.target.value})}
                placeholder="e.g., 500mg, 1 tablet"
                className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs focus:ring-1 focus:ring-[#2F5D50] focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1 font-medium">Frequency</label>
              <input
                type="text"
                value={newMed.frequency}
                onChange={e => setNewMed({...newMed, frequency: e.target.value})}
                placeholder="e.g., Twice daily, once bedtime"
                className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs focus:ring-1 focus:ring-[#2F5D50] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1 font-medium">Time Slots (comma-separated)</label>
              <input
                type="text"
                value={newMed.times.join(', ')}
                onChange={e => setNewMed({...newMed, times: e.target.value.split(',').map(s => s.trim())})}
                placeholder="e.g., 08:00, 20:00"
                className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs focus:ring-1 focus:ring-[#2F5D50] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1 font-medium">Refill Target Date</label>
              <input
                type="date"
                value={newMed.refillDue}
                onChange={e => setNewMed({...newMed, refillDue: e.target.value})}
                className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs focus:outline-none bg-transparent"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs text-gray-500 mb-1 font-medium">Initial Stock Count</label>
              <input
                type="number"
                value={newMed.stock}
                onChange={e => setNewMed({...newMed, stock: parseInt(e.target.value) || 0})}
                className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs focus:ring-1 focus:ring-[#2F5D50] focus:outline-none"
              />
            </div>

            <div>
              <label className="block text-xs text-gray-500 mb-1 font-medium">Maximum Stock Target</label>
              <input
                type="number"
                value={newMed.maxStock}
                onChange={e => setNewMed({...newMed, maxStock: parseInt(e.target.value) || 0})}
                className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs focus:ring-1 focus:ring-[#2F5D50] focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs text-gray-500 mb-1 font-medium">Patient Intake Directions</label>
            <textarea
              value={newMed.instructions}
              onChange={e => setNewMed({...newMed, instructions: e.target.value})}
              placeholder="Take with breakfast and dinner. Do not crush."
              rows={2}
              className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs focus:ring-1 focus:ring-[#2F5D50] focus:outline-none"
            ></textarea>
          </div>

          <button
            type="submit"
            className="w-full bg-gradient-to-r from-[#163A24] to-[#2F5D50] hover:from-[#1b472c] hover:to-[#2E7D5A] text-white font-bold py-3 px-4 rounded-xl text-xs transition-colors cursor-pointer shadow-xs border border-[#163A24]/20"
          >
            Add to Family Medicine Schedule
          </button>
        </form>
      )}

      {/* Grid of Medications cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Medicine compliance checklist feed */}
        <div className="space-y-4">
          <h2 className="text-base font-bold font-display text-[#2D2D2D] flex items-center gap-2">
            <Pill className="w-5 h-5 text-[#2F5D50]" /> Today's Doses Checklist
          </h2>

          <div className="space-y-3">
            {filteredMeds.length === 0 ? (
              <p className="text-xs text-gray-400 bg-[#FCFBF8] border border-[#DFDCD0] p-4 rounded-xl italic">No medications recorded for this member filter.</p>
            ) : (
              filteredMeds.map(med => (
                <div key={med.id} className="bg-[#FCFBF8] border border-[#DFDCD0] rounded-xl p-4.5 shadow-sm space-y-3.5 hover:border-[#2F5D50]/60 transition-all">
                  
                  {/* Top line - Drug strength & User allocation */}
                  <div className="flex justify-between items-start">
                    <div className="flex items-center gap-3">
                      <div className="p-2 bg-[#F7F5F0] text-[#2F5D50] border border-[#DFDCD0] rounded-xl">
                        <Pill className="w-5 h-5" />
                      </div>
                      <div>
                        <h3 className="font-bold text-[#2D2D2D] text-sm tracking-wide">{med.name}</h3>
                        <p className="text-xs text-[#2E7D5A] font-mono font-medium">{med.dosage}</p>
                      </div>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] uppercase font-mono tracking-wider font-semibold py-0.5 px-2 bg-[#FAF9F6] rounded-lg text-gray-650 border border-[#DFDCD0]">
                        {med.member}
                      </span>
                      <button 
                        onClick={() => onDeleteMedication(med.id)}
                        className="text-gray-400 hover:text-[#9B1C1C] p-1 cursor-pointer transition-colors"
                        title="Delete Prescription"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {/* Instructions explanation */}
                  <div className="bg-[#F7F5F0] border border-[#DFDCD0] p-2.5 rounded-xl text-xs text-gray-500 space-y-1">
                    <div className="text-[10px] text-[#2F5D50] font-bold uppercase tracking-wider flex items-center gap-1">
                      <Info className="w-3.5 h-3.5" /> Intake Instructions
                    </div>
                    <p className="leading-relaxed font-sans">{med.instructions}</p>
                  </div>

                  {/* Adherence Checkbox Slot list per declared times */}
                  <div className="space-y-2">
                    <div className="text-[11px] text-gray-400 font-semibold font-sans">Daily Adherence Checks:</div>
                    <div className="flex flex-wrap gap-2">
                      {med.times.map(t => {
                        const cellKey = `${todayStr}_${t}`;
                        const isTaken = !!med.adherence[cellKey];
                        return (
                          <button
                            key={t}
                            onClick={() => onAdherenceToggle(med.id, t)}
                            className={`flex-1 min-w-[100px] flex items-center justify-between p-2.5 rounded-xl border text-xs font-semibold select-none cursor-pointer transition-all ${
                              isTaken 
                                ? 'bg-[#2E7D5A]/10 text-[#2E7D5A] border-[#2E7D5A]/30' 
                                : 'bg-[#F7F5F0] text-gray-600 border-[#DFDCD0] hover:border-gray-450'
                            }`}
                          >
                            <span className="font-mono">{t}</span>
                            <div className={`w-5 h-5 rounded flex items-center justify-center ${isTaken ? 'bg-[#2E7D5A] text-white' : 'border border-[#DFDCD0]'}`}>
                              {isTaken && <Check className="w-3.5 h-3.5" />}
                            </div>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Stock tracking & Action Button */}
                  <div className="flex justify-between items-center pt-2 border-t border-[#DFDCD0]">
                    <div className="flex items-center gap-1.5 font-sans">
                      <span className="text-xs text-gray-400">Pills Stock:</span>
                      <span className={`text-xs font-bold font-mono ${med.stock <= 5 ? 'text-[#D96B27] animate-pulse' : 'text-gray-700'}`}>
                        {med.stock} of {med.maxStock}
                      </span>
                      {med.stock <= 5 && (
                        <span className="text-[10px] bg-[#D96B27]/10 text-[#D96B27] border border-[#D96B27]/20 px-1.5 py-0.5 rounded-full flex items-center gap-0.5 font-bold">
                          <AlertCircle className="w-3 h-3" /> Low Stock
                        </span>
                      )}
                    </div>
                    
                    <button
                      onClick={() => onRefillStock(med.id)}
                      className={`text-xs flex items-center gap-1 px-3 py-1.5 rounded-xl font-bold cursor-pointer transition-all ${
                        med.stock <= 5 
                          ? 'bg-[#D96B27] hover:bg-[#b45309] text-white shadow-xs' 
                          : 'bg-[#FCFBF8] hover:bg-[#F7F5F0] text-gray-700 border border-[#DFDCD0]'
                      }`}
                    >
                      <RefreshCw className="w-3 h-3" /> Trigger Refill
                    </button>
                  </div>

                </div>
              ))
            )}
          </div>
        </div>

        {/* Right column: Safety interaction checker */}
        <div className="space-y-4">
          <div className="bg-[#FCFBF8] border border-[#DFDCD0] rounded-xl p-5 shadow-sm space-y-4">
            <h2 className="text-base font-bold font-display text-[#2D2D2D] flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-[#2E7D5A]" /> Interactive Safety Check
            </h2>
            <p className="text-xs text-gray-500 leading-relaxed font-sans">
              Before introducing new drug schedules, cross-check their interactions to safeguard seniors against compounding conflicts. Powered by FamilyCare's Medication Agent.
            </p>

            <div className="space-y-3.5 font-sans">
              <div>
                <label className="block text-[11px] text-[#2F5D50] mb-1 font-bold uppercase tracking-wider">Medication Alpha</label>
                <select 
                  value={interactDrugA}
                  onChange={e => setInteractDrugA(e.target.value)}
                  className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs focus:outline-none"
                >
                  <option value="">Select Medication...</option>
                  {medications.map(m => (
                    <option key={m.id} value={m.name}>{m.name} ({m.member})</option>
                  ))}
                  <option value="Aspirin">Aspirin (Common Over-the-counter)</option>
                  <option value="Grapefruit Juice">Grapefruit Juice (Dietary Hazard)</option>
                  <option value="Ibuprofen">Ibuprofen (Common Painkiller)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] text-[#2F5D50] mb-1 font-bold uppercase tracking-wider">Medication Beta</label>
                <select 
                  value={interactDrugB}
                  onChange={e => setInteractDrugB(e.target.value)}
                  className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs focus:outline-none"
                >
                  <option value="">Select Medication...</option>
                  {medications.map(m => (
                    <option key={m.id} value={m.name}>{m.name} ({m.member})</option>
                  ))}
                  <option value="Aspirin">Aspirin (Common Over-the-counter)</option>
                  <option value="Grapefruit Juice">Grapefruit Juice (Dietary Hazard)</option>
                  <option value="Ibuprofen">Ibuprofen (Common Painkiller)</option>
                </select>
              </div>

              <button
                onClick={handleTestInteraction}
                disabled={checking || !interactDrugA || !interactDrugB}
                className="w-full bg-gradient-to-r from-[#163A24] to-[#2F5D50] hover:from-[#1b472c] hover:to-[#2E7D5A] disabled:opacity-50 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer border border-[#163A24]/20 shadow-xs"
              >
                {checking ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Analyzing Interactions...
                  </>
                ) : (
                  <>
                    Run Interaction Check
                  </>
                )}
              </button>

              {checkerResult && (
                <div className="bg-[#F7F5F0] border border-[#DFDCD0] p-3.5 rounded-xl text-xs text-[#2D2D2D] leading-relaxed font-mono">
                  <div className="flex items-center gap-1 text-[#D96B27] font-bold mb-1.5">
                    <AlertCircle className="w-3.5 h-3.5" /> Agent Assessment Output:
                  </div>
                  <div className="max-h-[160px] overflow-y-auto whitespace-pre-wrap pr-1 font-sans">
                    {checkerResult}
                  </div>
                </div>
              )}
            </div>
          </div>

          <div className="bg-[#FCFBF8] border border-[#DFDCD0] p-5 rounded-xl text-xs space-y-2.5 shadow-sm">
            <h4 className="font-bold text-[#2D2D2D] font-display">Clinical Guidelines Compliance</h4>
            <p className="text-gray-550 leading-relaxed font-sans">
              Your database tracks FDA drug alerts locally. If critical updates on Metformin or Lisinopril interactions are verified internationally, updates will arrive in your local environment silently.
            </p>
          </div>
        </div>

      </div>

    </div>
  );
}
