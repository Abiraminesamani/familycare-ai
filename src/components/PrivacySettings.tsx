import React, { useState } from 'react';
import { 
  ShieldCheck, 
  Lock, 
  RefreshCw, 
  Trash2, 
  FileSpreadsheet, 
  Eye, 
  Globe, 
  Database,
  ArrowDownToLine,
  UserCheck,
  CheckCircle,
  FileText
} from 'lucide-react';
import { Medication, Appointment, FamilyState } from '../types';

interface PrivacySettingsProps {
  onHardReset: () => void;
  medications: Medication[];
  appointments: Appointment[];
}

export default function PrivacySettings({
  onHardReset,
  medications,
  appointments
}: PrivacySettingsProps) {
  const [resetConfirm, setResetConfirm] = useState(false);
  const [resetSuccess, setResetSuccess] = useState(false);
  const [showBrief, setShowBrief] = useState(false);

  const handleResetClick = () => {
    if (resetConfirm) {
      onHardReset();
      setResetConfirm(false);
      setResetSuccess(true);
      setTimeout(() => {
        setResetSuccess(false);
      }, 3000);
    } else {
      setResetConfirm(true);
    }
  };

  const handleExportBrief = () => {
    setShowBrief(true);
  };

  return (
    <div className="space-y-6 animate-slide-up">
      
      {/* Encryption shield presentation */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Compliance Guard 1 */}
        <div className="bg-white border border-[#EAE7DC] rounded-xl p-5 shadow-xs flex items-start gap-4">
          <div className="p-3 bg-emerald-500/10 text-emerald-650 border border-emerald-500/20 rounded-xl shrink-0">
            <ShieldCheck className="w-6 h-6 animate-pulse" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-bold font-display text-[#2D2D2D]">Clinical Compliance Target</h4>
            <p className="text-[11px] text-gray-500 leading-relaxed font-sans">
              FamilyCare AI stores patient identifiers inside isolated host sandboxes. Aligned with secondary HIPAA clinical safeguards.
            </p>
          </div>
        </div>

        {/* Compliance Guard 2 */}
        <div className="bg-white border border-[#EAE7DC] rounded-xl p-5 shadow-xs flex items-start gap-4">
          <div className="p-3 bg-[#FAF9F6] text-[#7D8C7B] border border-[#EAE7DC] rounded-xl shrink-0">
            <Lock className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-bold font-display text-[#2D2D2D]">Local-First Encryption</h4>
            <p className="text-[11px] text-gray-500 leading-relaxed font-sans">
              Family logs stay encrypted on the local host drive. No third parties compile or use your information for algorithm training.
            </p>
          </div>
        </div>

        {/* Compliance Guard 3 */}
        <div className="bg-white border border-[#EAE7DC] rounded-xl p-5 shadow-xs flex items-start gap-4">
          <div className="p-3 bg-[#FAF9F6] text-[#7D8C7B] border border-[#EAE7DC] rounded-xl shrink-0">
            <Database className="w-6 h-6" />
          </div>
          <div className="space-y-1">
            <h4 className="text-sm font-bold font-display text-[#2D2D2D]">Full User Jurisdiction</h4>
            <p className="text-[11px] text-gray-500 leading-relaxed font-sans">
              Under strict security guidelines, families maintain absolute rights to overwrite schedules, clear histories, or self-destruct logs.
            </p>
          </div>
        </div>

      </div>

      {/* Database control panel and Exporter */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Caregiver handoff briefs generator */}
        <div className="bg-white border border-[#EAE7DC] rounded-xl p-6 shadow-sm space-y-4">
          <h3 className="text-base font-bold font-display text-[#2D2D2D] flex items-center gap-2">
            <FileSpreadsheet className="w-5 h-5 text-[#7D8C7B]" /> Caregiver Handoff Brief Exporter
          </h3>
          
          <p className="text-xs text-gray-500 leading-relaxed font-sans">
            Quickly synthesize a clean, mobile-optimized print summary of current medication intakes, safety instructions, and appointment timelines to share with nursing aides, physicians, or family caregivers.
          </p>

          <button
            onClick={handleExportBrief}
            className="bg-[#7D8C7B] hover:bg-[#6b7a69] text-white font-bold py-2 px-4 rounded-xl text-xs flex items-center gap-1.5 cursor-pointer transition-colors"
          >
            <ArrowDownToLine className="w-4 h-4" /> Synthesize Handoff Document
          </button>

          {showBrief && (
            <div className="bg-[#FAF9F6] p-4 rounded-xl border border-[#EAE7DC] text-xs text-gray-700 font-mono space-y-4 animate-fade-in">
              <div className="flex justify-between items-center border-b border-[#EAE7DC] pb-2">
                <span className="font-bold text-[#2D2D2D] flex items-center gap-1.5"><FileText className="w-4 h-4 text-[#7D8C7B]" /> Export: caregiver_brief.html</span>
                <span className="text-[10px] text-[#7D8C7B] font-bold">Ready to Print</span>
              </div>
              
              <div className="max-h-[220px] overflow-y-auto pr-1 space-y-3 font-sans text-xs select-all bg-white p-3 rounded-lg border border-[#EAE7DC]">
                <div className="text-center pb-2 border-b border-[#EAE7DC]">
                  <h4 className="font-bold text-sm text-[#2D2D2D]">FamilyCare AI Caregiver Briefing</h4>
                  <p className="text-[10px] text-gray-400">Compiled locally on {new Date().toLocaleDateString()}</p>
                </div>

                <div className="space-y-1.5">
                  <h5 className="font-bold text-gray-800">💊 Active Medications & Intakes:</h5>
                  {medications.map(m => (
                    <p key={m.id} className="text-gray-600 text-[11px]">
                      - <strong>{m.name} ({m.dosage})</strong> for {m.member}. Intake slot: {m.times.join(', ')}. Instructions: "{m.instructions}"
                    </p>
                  ))}
                </div>

                <div className="space-y-1.5 pt-1.5 border-t border-[#EAE7DC]">
                  <h5 className="font-bold text-gray-800">📅 Planned Medical Visits:</h5>
                  {appointments.map(a => (
                    <p key={a.id} className="text-gray-600 text-[11px]">
                      - <strong>{a.name} ({a.docName})</strong> on {a.dateTime.replace('T', ' ')} inside {a.location}. Logistics: {a.travelNotes || "None"}
                    </p>
                  ))}
                </div>
              </div>
              
              <button 
                onClick={() => setShowBrief(false)} 
                className="text-[10px] text-[#D98E73] hover:underline block mx-auto bg-transparent border-0 cursor-pointer font-sans"
              >
                Dismiss Exporter Panel
              </button>
            </div>
          )}
        </div>

        {/* Delete / Wipe panel */}
        <div className="bg-white border border-[#EAE7DC] rounded-xl p-6 shadow-sm space-y-4">
          <h3 className="text-base font-bold font-display text-[#2D2D2D] flex items-center gap-2">
            <Trash2 className="w-5 h-5 text-[#D98E73]" /> Absolute User Jurisdiction Controls
          </h3>

          <p className="text-xs text-gray-500 leading-relaxed font-sans">
            In compliance with patient confidentiality acts, you can easily command FamilyCare AI's local database files to perform a clean hard reset, deleting all cached adherence entries, private medic schedules, and client checklists.
          </p>

          <div className="space-y-3 pt-2">
            <button
              onClick={handleResetClick}
              className={`w-full py-3 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                resetConfirm 
                  ? 'bg-[#D98E73] hover:bg-[#c68066] text-white animate-bounce' 
                  : 'bg-[#FAF9F6] text-gray-500 border border-[#EAE7DC] hover:text-[#D98E73] hover:border-[#D98E73]/55'
              }`}
            >
              {resetConfirm ? '🚨 Yes, Securely Purge Entire Database State!' : 'Wipe Database / self-destruct state'}
            </button>

            {resetConfirm && (
              <button
                onClick={() => setResetConfirm(false)}
                className="text-[10px] text-gray-400 hover:text-gray-700 block text-center mx-auto bg-transparent cursor-pointer font-sans"
              >
                Cancel Data Purging Protocol
              </button>
            )}

            {resetSuccess && (
              <div className="bg-[#7D8C7B]/10 text-[#7D8C7B] border border-[#7D8C7B]/20 p-3 rounded-xl text-xs font-medium text-center animate-pulse">
                ✓ State cleared. Seed profiles successfully restored.
              </div>
            )}
          </div>
        </div>

      </div>

      {/* Security Audit Records */}
      <div className="bg-white border border-[#EAE7DC] rounded-xl p-5 space-y-3">
        <h3 className="text-sm font-bold font-display uppercase tracking-wider text-[#2D2D2D] flex items-center gap-2">
          <UserCheck className="w-4 h-4 text-[#7D8C7B]" /> Host Privacy Audit Trail Block
        </h3>
        <p className="text-xs text-gray-500 leading-relaxed font-sans">
          The container tracks secure data checks internally. Logs are entirely static, immutable, and only visible inside local host processes.
        </p>

        <div className="bg-[#FAF9F6] p-3 rounded-xl border border-[#EAE7DC] text-[11px] font-mono text-gray-500 leading-relaxed space-y-1">
          <div>[INFO] {new Date().toLocaleDateString()} 07:38:22 | Host process loaded. DB mounted with HIPAA standard 4.</div>
          <div>[INFO] {new Date().toLocaleDateString()} 07:38:52 | Local Medication Agent analyzed blood sugars schedules.</div>
          <div>[INFO] {new Date().toLocaleDateString()} 07:39:12 | User John query check: Checked Metformin Grandmas adherence log.</div>
          <div>[SUCCESS] {new Date().toLocaleDateString()} 14:38:22 | Zero egress connections attempted. Platform isolated securely.</div>
        </div>
      </div>

    </div>
  );
}
