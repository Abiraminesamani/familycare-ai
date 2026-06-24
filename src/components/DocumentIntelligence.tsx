import React, { useState } from 'react';
import { 
  FileText, 
  Sparkles, 
  RefreshCw, 
  CheckCircle, 
  ChevronRight, 
  AlertTriangle,
  Heart,
  Calendar,
  Pill,
  Check,
  Zap,
  Info
} from 'lucide-react';

interface ExtractedMed {
  name: string;
  dosage: string;
  frequency: string;
  times: string[];
  instructions: string;
  daysSupply: number;
}

interface ExtractedApp {
  name: string;
  docName: string;
  dateTime: string;
  location: string;
  notes: string;
}

interface ExtractionResult {
  documentType: string;
  summary: string;
  medicationsFound: ExtractedMed[];
  appointmentsFound: ExtractedApp[];
  keyTakeaways: string[];
  healthWarnings: string[];
}

interface DocumentIntelligenceProps {
  onImportExtracted: (meds: ExtractedMed[], apps: ExtractedApp[]) => void;
  onNavigate: (tab: string) => void;
}

const SAMPLE_DOCS = [
  {
    title: "🏥 Grandma's Metformin Prescription",
    text: `ST. JUDE MEDICAL CLINIC
Patient: Eleanor Vance (Grandma)
Date: June 23, 2026
Diagnosis: Type II Diabetes Mellitus

Rx:
Metformin ER (Extended Release) 1000mg
Intake: Take 1 tablet once daily with the evening meal (recommended around 7:30 PM). Do not crush, chew, or break the tablet. Drink with a full glass of water.
Dispense: 30 days supply with 2 refills.

Follow-up:
Schedule blood drawing test for HbA1c in 4 weeks. Next follow-up check with Dr. Ronald Aris (Endocrinology Dept) at St. Jude Clinic Room 304 on July 25th, 2026 at 09:00 AM. Fasting required for 8 hours before appointment.`
  },
  {
    title: "📋 Mom's Heart & Fasting Lipids Lab Report",
    text: `COMMUNITY HEALTH LABORATORIES - LAB WORK RESULT
Patient: Sarah Vance (Mom)
Referred by: Dr. Sarah Lin (Cardiology)
Date of Collection: June 22, 2026

TEST FINDINGS:
- Fasting Serum Glucose: 98 mg/dL (Normal: 70-100)
- Total Cholesterol: 245 mg/dL (Elevated, Target < 200)
- LDL Cholesterol (Calculated): 158 mg/dL (High, Target < 100)
- HDL Cholesterol: 48 mg/dL (Normal > 40)
- Triglycerides: 195 mg/dL (Borderline High)

Clinical Notes:
Primary hyperlipidemia noted. Adjust lifestyle and continue taking Atorvastatin 20mg at bedtime (approx 9:30 PM). Avoid all grapefruit intake.
Follow up lipid checkup booked with Dr. Lin at Community Cardiology Center, Block B, on July 10, 2026, at 02:30 PM. Drink plenty of water.`
  },
  {
    title: "🦷 Dad's Dental Health Follow-up Notes",
    text: `PEARL DENTAL CARE
Patient: Robert Vance (Dad)
Orthodontist: Dr. Beverly

Procedure: Bi-annual checkup completed. Left molar tooth sensitivity analyzed.
Prescribed:
Amoxicillin 500mg
Intake: 1 capsule three times daily for 5 days to counter mild gingival swelling. Take at 08:00 AM, 02:00 PM, and 08:00 PM.
Special instruction: Finish the entire 5-day course. Take with plenty of food.

Appointment Scheduled:
Detailed dental hygiene cleanup is booked with Dr. Beverly on June 30, 2026, at 02:00 PM at Pearl Dental Care office. Bring family dental insurance coverage cards.`
  }
];

export default function DocumentIntelligence({
  onImportExtracted,
  onNavigate
}: DocumentIntelligenceProps) {
  const [customText, setCustomText] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<ExtractionResult | null>(null);
  const [imported, setImported] = useState(false);
  
  const handleSelectSample = (text: string) => {
    setCustomText(text);
    setResult(null);
    setImported(false);
  };

  const handleAnalyze = async () => {
    if (!customText.trim()) return;
    setLoading(true);
    setResult(null);
    setImported(false);

    try {
      const response = await fetch('/api/doc-intelligence', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          textContent: customText,
          docName: "Selected Clinical Note"
        })
      });
      const data = await response.json();
      if (data.success) {
        setResult(data);
      }
    } catch (error) {
      console.error("OCR Extraction failed", error);
    } finally {
      setLoading(false);
    }
  };

  const handleImport = () => {
    if (!result) return;
    onImportExtracted(result.medicationsFound, result.appointmentsFound);
    setImported(true);
    
    // Auto navigate back to medications to show the change after 1.5 seconds
    setTimeout(() => {
      onNavigate('medications');
    }, 2000);
  };

  return (
    <div className="space-y-6 animate-slide-up font-sans">
      
      {/* Intro Box */}
      <div className="bg-[#FCFBF8] border border-[#DFDCD0] rounded-xl p-5 shadow-sm space-y-2">
        <div className="flex items-center gap-2 text-[#2F5D50]">
          <Sparkles className="w-5 h-5 text-[#2F5D50] animate-pulse" />
          <h2 className="text-base font-bold font-display uppercase tracking-wider text-[#2D2D2D]">AI Medical Document Intelligence (Clinical OCR Reader)</h2>
        </div>
        <p className="text-xs text-gray-550 leading-relaxed max-w-4xl font-sans">
          Instantly transform complex clinical prescriptions, doctor consult letters, or diagnostic health lab PDFs into structured family calendars. FamilyCare AI's specialized intelligence reads physical dosages, follow-up dates, and clinic details to prevent manual scheduling inaccuracies.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        
        {/* Left Hand side: Input form and pre-loaded document models */}
        <div className="space-y-5">
          <div className="bg-[#FCFBF8] border border-[#DFDCD0] rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="text-sm font-bold font-display uppercase tracking-wider text-[#2D2D2D]">1. Select Patient Document or Paste Notes</h3>
            
            <div className="space-y-2">
              <span className="text-[10px] uppercase font-bold text-gray-450 font-sans tracking-wider">Presenters: Click to pre-fill clinical document samples</span>
              <div className="flex flex-col gap-2">
                {SAMPLE_DOCS.map((doc, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={() => handleSelectSample(doc.text)}
                    className="text-left bg-[#F7F5F0] hover:bg-[#FAF9F6] p-2.5 rounded-xl border border-[#DFDCD0] text-xs text-gray-700 cursor-pointer transition-colors flex items-center justify-between"
                  >
                    <span className="font-medium font-sans">{doc.title}</span>
                    <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <label className="block text-[11px] font-bold text-gray-400 font-sans uppercase">Consultation Note Text / Prescription OCR Buffer</label>
                <button 
                  onClick={() => setCustomText('')} 
                  className="text-[10px] text-[#D96B27] hover:underline inline-block pointer cursor-pointer font-sans font-semibold"
                >
                  Clear Notes
                </button>
              </div>
              <textarea
                value={customText}
                onChange={e => setCustomText(e.target.value)}
                placeholder="Paste physical medical report transcript, or type medication instructions here..."
                rows={8}
                className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-3 rounded-xl text-xs leading-relaxed font-mono focus:outline-none focus:border-[#2F5D50]"
              ></textarea>
            </div>

            <button
              onClick={handleAnalyze}
              disabled={loading || !customText.trim()}
              className="w-full bg-gradient-to-r from-[#163A24] to-[#2F5D50] hover:from-[#1b472c] hover:to-[#2E7D5A] disabled:opacity-50 text-white font-bold py-3.5 rounded-xl text-xs flex items-center justify-center gap-2 transition-all cursor-pointer border border-[#163A24]/20 shadow-sm"
            >
              {loading ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" /> Scanning OCR & Classifying Schemas...
                </>
              ) : (
                <>
                  <Zap className="w-4.5 h-4.5 text-[#D96B27]" /> Run AI Clinical Document Analysis
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Hand Side: OCR Result Schema with automatic schedules update buttons */}
        <div className="space-y-5">
          {loading && (
            <div className="bg-[#FCFBF8] border border-[#DFDCD0] rounded-xl p-8 text-center space-y-4 animate-pulse min-h-[400px] flex flex-col justify-center items-center">
              <RefreshCw className="w-10 h-10 text-[#2F5D50] animate-spin" />
              <div className="space-y-1">
                <h4 className="font-semibold text-gray-800 text-sm font-display tracking-wider">AUTONOMOUS CLINIC PARSER RUNNING</h4>
                <p className="text-xs text-gray-550">Medication Agent extracting dosage times...</p>
                <p className="text-[10px] text-gray-400 font-mono">Running gemini-2.5-flash structural extraction...</p>
              </div>
            </div>
          )}

          {!loading && !result && (
            <div className="bg-[#FCFBF8] border border-[#DFDCD0] rounded-xl p-8 text-center min-h-[400px] flex flex-col justify-center items-center space-y-3.5 text-gray-400 italic text-xs leading-relaxed shadow-sm">
              <FileText className="w-12 h-12 text-gray-300" />
              <div className="max-w-xs space-y-1">
                <p className="text-gray-700 font-semibold not-italic">Clinical Parser Empty</p>
                <p className="font-sans text-gray-400">Provide doctor consult notes on the left panel, and click "Run AI Clinical Document Analysis" to inspect the structural findings.</p>
              </div>
            </div>
          )}

          {result && (
            <div className="bg-[#FCFBF8] border border-[#DFDCD0] rounded-xl p-5 shadow-sm space-y-4 animate-fade-in">
              <div className="flex justify-between items-center border-b border-[#DFDCD0] pb-2.5">
                <div>
                   <span className="text-[10px] bg-[#F7F5F0] text-[#2D2D2D] border border-[#DFDCD0] px-2.5 py-0.5 rounded-full font-mono uppercase font-bold tracking-wider">
                    {result.documentType || "Consultation Note"}
                  </span>
                  <h4 className="text-sm font-bold font-display text-[#2D2D2D] tracking-wide mt-1.5">Extracted Clinical Information</h4>
                </div>
                
                <span className="text-xs text-[#2F5D50] font-mono font-medium flex items-center gap-1">
                  <CheckCircle className="w-4 h-4 text-[#2F5D50]" /> Parse success
                </span>
              </div>

              {/* Document Summary paragraph */}
              <div className="bg-[#F7F5F0] p-3.5 rounded-xl border border-[#DFDCD0]/60 text-xs text-gray-700 leading-relaxed font-sans">
                <strong>Clinical Summary:</strong> {result.summary}
              </div>

              {/* List of Detected Medications */}
              {result.medicationsFound && result.medicationsFound.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-gray-400 font-sans uppercase flex items-center gap-1.5 tracking-wider">
                    <Pill className="w-4.5 h-4.5 text-[#2F5D50]" /> Discovered Prescription Medicines
                  </div>

                  <div className="space-y-2">
                    {result.medicationsFound.map((med, idx) => (
                      <div key={idx} className="bg-[#F7F5F0] p-3.5 rounded-xl border border-[#DFDCD0] flex flex-col justify-between text-xs space-y-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <span className="font-bold text-[#2D2D2D] block leading-tight">{med.name}</span>
                            <span className="text-[11px] text-[#2F5D50] font-mono font-semibold">Dose: {med.dosage} | Frequency: {med.frequency}</span>
                          </div>
                          <span className="text-[10px] bg-[#FCFBF8] border border-[#DFDCD0] text-gray-500 px-2 py-0.5 rounded-xl font-mono">
                            {med.daysSupply ? `${med.daysSupply} Days Supply` : 'Rx Refill'}
                          </span>
                        </div>

                        <div className="text-gray-650 border-t border-[#DFDCD0] pt-1.5 flex items-start gap-1 font-sans">
                          <Info className="w-3.5 h-3.5 text-[#2F5D50] shrink-0 mt-0.5" />
                          <span>{med.instructions}</span>
                        </div>
                        <div className="text-[10px] text-[#D96B27] font-mono flex items-center gap-1 font-sans font-semibold">
                          Scheduled daily slots: {med.times.join(', ')}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Discovered appointments */}
              {result.appointmentsFound && result.appointmentsFound.length > 0 && (
                <div className="space-y-2">
                  <div className="text-[11px] font-bold text-gray-400 font-sans uppercase flex items-center gap-1.5 tracking-wider">
                    <Calendar className="w-4.5 h-4.5 text-[#2F5D50]" /> Identified Follow-Up Checkups
                  </div>

                  <div className="space-y-2">
                    {result.appointmentsFound.map((app, idx) => (
                      <div key={idx} className="bg-[#F7F5F0] p-3.5 rounded-xl border border-[#DFDCD0] text-xs space-y-2">
                        <div className="flex justify-between items-start">
                          <div>
                            <strong className="text-[#2D2D2D] block font-display leading-tight">{app.name}</strong>
                            <span className="text-[11px] text-gray-650 block mt-0.5 mb-1.5">Doctor: {app.docName}</span>
                            <span className="text-[10px] bg-[#FCFBF8] border border-[#DFDCD0] text-[#2F5D50] px-2 py-0.5 rounded-xl font-mono">
                              Date: {app.dateTime.replace('T', ' ')}
                            </span>
                          </div>
                        </div>
                        
                        <p className="text-gray-650 border-t border-[#DFDCD0] pt-1.5 italic font-sans">"Venue: {app.location}"</p>
                        {app.notes && (
                          <div className="text-[10px] text-gray-450 font-sans">
                            Prep notes: {app.notes}
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Health safety warning tags */}
              {result.healthWarnings && result.healthWarnings.length > 0 && (
                <div className="bg-[#D96B27]/10 border border-[#D96B27]/30 rounded-xl p-3.5 space-y-1 text-xs">
                  <div className="text-[#D96B27] font-bold flex items-center gap-1">
                    <AlertTriangle className="w-4 h-4 text-[#D96B27]" /> Adverse interaction warnings evaluated:
                  </div>
                  <ul className="list-disc pl-4 space-y-0.5 text-gray-700 font-sans">
                    {result.healthWarnings.map((warn, wIdx) => (
                      <li key={wIdx}>{warn}</li>
                    ))}
                  </ul>
                </div>
              )}

              {/* ACTION: Merge details directly into state */}
              {!imported ? (
                <button
                  onClick={handleImport}
                  className="w-full bg-gradient-to-r from-[#163A24] to-[#2F5D50] hover:from-[#1b472c] hover:to-[#2E7D5A] text-white font-bold py-3.5 px-4 rounded-xl text-xs flex items-center justify-center gap-2 transition-all border border-[#163A24]/20 cursor-pointer shadow-sm"
                >
                  <Check className="w-4 h-4" /> Approve & Integrate into Family Schedule
                </button>
              ) : (
                <div className="bg-[#2E7D5A]/10 text-[#2E7D5A] border border-[#2E7D5A]/20 p-4 rounded-xl text-center font-bold text-xs animate-pulse flex items-center justify-center gap-2">
                  <CheckCircle className="w-5 h-5 text-[#2E7D5A]" />
                  <span>Integrated successfully! Reviewing Medications timeline...</span>
                </div>
              )}

            </div>
          )}
        </div>

      </div>

    </div>
  );
}
