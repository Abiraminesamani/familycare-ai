import React, { useState, useEffect } from 'react';
import {
  FileText,
  Brain,
  Sparkles,
  Clock,
  ShieldAlert,
  CheckCircle,
  Plus,
  Trash2,
  Printer,
  Copy,
  RefreshCw,
  Info
} from 'lucide-react';

interface FamilyBriefingProps {
  memories: string[];
  onAddMemory: (text: string) => void;
  onDeleteMemory: (index: number) => void;
}

export default function FamilyBriefing({ memories, onAddMemory, onDeleteMemory }: FamilyBriefingProps) {
  const [briefingContent, setBriefingContent] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [newMemory, setNewMemory] = useState<string>('');
  const [copied, setCopied] = useState<boolean>(false);

  // Fetch the initial briefing on mount
  const handleGenerateBriefing = async () => {
    setIsLoading(true);
    try {
      const res = await fetch('/api/generate-briefing', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        }
      });
      const data = await res.json();
      if (data.success) {
        setBriefingContent(data.content);
      } else {
        setBriefingContent(`Failed to synthesize briefing: ${data.error || 'Server error'}`);
      }
    } catch (err) {
      console.error(err);
      setBriefingContent("An error occurred while generating your family health briefing.");
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    handleGenerateBriefing();
  }, []);

  const handleCopyText = () => {
    navigator.clipboard.writeText(briefingContent);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handlePrint = () => {
    window.print();
  };

  const handleAddMemorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMemory.trim()) return;
    onAddMemory(newMemory);
    setNewMemory('');
    // Re-generate the briefing automatically so the new memory is immediately applied!
    setTimeout(() => {
      handleGenerateBriefing();
    }, 400);
  };

  return (
    <div id="family-briefing-view" className="space-y-6">
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#FCFBF8] p-6 rounded-2xl border border-[#DFDCD0] font-sans">
        <div>
          <div className="flex items-center gap-2 text-[#2F5D50] mb-1">
            <FileText className="w-5 h-5" />
            <span className="text-xs uppercase tracking-widest font-semibold">AI Synthesis Hub</span>
          </div>
          <h2 className="text-2xl font-bold font-display text-[#2D2D2D]">Weekly Family Briefing</h2>
          <p className="text-sm text-gray-550 font-sans">
            A privacy-first clinical summary combining medication compliance, doctor visits, stock re-orders, and stored contextual memories.
          </p>
        </div>
        <button
          onClick={handleGenerateBriefing}
          disabled={isLoading}
          className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-[#163A24] to-[#2F5D50] hover:from-[#1b472c] hover:to-[#2E7D5A] text-white text-xs font-semibold rounded-xl shadow-xs transition-all border border-[#163A24]/20 disabled:opacity-50 cursor-pointer self-start md:self-auto"
        >
          {isLoading ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Sparkles className="w-4 h-4" />
          )}
          {isLoading ? 'Synthesizing...' : 'Re-Generate Briefing'}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 font-sans">
        {/* Left 2 Columns: Main Briefing Document */}
        <div className="lg:col-span-2 space-y-4">
          <div className="bg-[#FCFBF8] rounded-2xl border border-[#DFDCD0] shadow-sm overflow-hidden flex flex-col">
            {/* Document Action Ribbon */}
            <div className="bg-[#F7F5F0] border-b border-[#DFDCD0] px-6 py-3 flex items-center justify-between text-xs text-gray-550">
              <div className="flex items-center gap-2">
                <span className="flex h-2 w-2 rounded-full bg-green-600 animate-pulse"></span>
                <span className="font-semibold tracking-wide font-mono">STATUS: COLLABORATION ACTIVE</span>
              </div>
              <div className="flex items-center gap-2.5">
                <button
                  onClick={handleCopyText}
                  className="flex items-center gap-1.5 hover:text-gray-800 transition-colors p-1 cursor-pointer"
                  title="Copy to clipboard"
                >
                  <Copy className="w-3.5 h-3.5" />
                  <span>{copied ? 'Copied!' : 'Copy'}</span>
                </button>
                <span className="text-[#DFDCD0]">|</span>
                <button
                  onClick={handlePrint}
                  className="flex items-center gap-1.5 hover:text-gray-800 transition-colors p-1 cursor-pointer"
                  title="Print document"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print</span>
                </button>
              </div>
            </div>

            {/* Document Content Workspace */}
            <div className="p-6 sm:p-8 flex-1 min-h-[420px]">
              {isLoading ? (
                <div className="h-[350px] flex flex-col justify-center items-center space-y-3 text-gray-400">
                  <RefreshCw className="w-8 h-8 animate-spin text-[#2F5D50]" />
                  <p className="text-xs tracking-wider animate-pulse font-mono">Consolidating active medication compliance, logistics, & allergy checklists...</p>
                </div>
              ) : (
                <div className="prose prose-[#2F5D50] max-w-none text-[#333333] tracking-wide leading-relaxed font-sans text-sm space-y-4">
                  {briefingContent ? (
                    briefingContent.split('\n').map((line, idx) => {
                      // Simple markdown processing for headers, bullet points, etc.
                      if (line.startsWith('## ')) {
                        return <h3 key={idx} className="text-lg font-bold font-display text-[#2D2D2D] border-b border-[#F7F5F0] pb-1.5 mt-4 pt-2">{line.slice(3)}</h3>;
                      }
                      if (line.startsWith('### ')) {
                        return <h4 key={idx} className="text-md font-bold font-display text-[#2F5D50] mt-3.5 mb-1.5">{line.slice(4)}</h4>;
                      }
                      if (line.startsWith('**') && line.endsWith('**')) {
                        return <p key={idx} className="font-bold text-[#2D2D2D] mb-1">{line.replace(/\*\*/g, '')}</p>;
                      }
                      if (line.startsWith('- ') || line.startsWith('* ')) {
                        const content = line.slice(2);
                        // Highlight low stock or warning text inline
                        const isWarning = content.includes('⚠️') || content.includes('🚨');
                        return (
                          <div key={idx} className="flex gap-2 mb-1.5 ml-2">
                            <span className="text-[#2F5D50] mt-1 shrink-0">•</span>
                            <span className={`flex-1 ${isWarning ? 'text-[#9B1C1C] font-semibold bg-[#9B1C1C]/10 px-1.5 py-0.5 rounded border border-[#9B1C1C]/20' : ''}`}>
                              {/* Simple highlight helper for some characters */}
                              {content.replace(/\*\*/g, '')}
                            </span>
                          </div>
                        );
                      }
                      if (line.trim() === '') {
                        return <div key={idx} className="h-2"></div>;
                      }
                      return <p key={idx} className="mb-2 text-gray-600 leading-relaxed font-sans">{line.replace(/\*\*/g, '')}</p>;
                    })
                  ) : (
                    <div className="text-center py-10 text-gray-400 font-mono">
                      <RefreshCw className="w-8 h-8 mx-auto animate-spin text-gray-300 mb-3" />
                      Awaiting AI synthesis payload...
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Right 1 Column: Gemini Contextual Memory Center */}
        <div className="space-y-4 font-sans">
          <div className="bg-[#FCFBF8] rounded-2xl border border-[#DFDCD0] p-5 shadow-sm">
            <div className="flex items-center gap-2 text-[#2F5D50] mb-2">
              <Brain className="w-4.5 h-4.5" />
              <span className="text-[11px] uppercase tracking-widest font-bold">Contextual AI Memory</span>
            </div>
            <h3 className="text-base font-bold font-display text-[#2D2D2D] mb-1">Stored Family Contexts</h3>
            <p className="text-xs text-gray-550 mb-4 leading-relaxed font-sans">
              These details are persistently stored in your private local database. The Gemini Concierge automatically parses them to prevent medical conflicts (e.g., penicillin severe allergies) and tailor schedules.
            </p>

            {/* Memory List Container */}
            <div className="space-y-2.5 max-h-[280px] overflow-y-auto mb-4 pr-1">
              {memories.map((mem, index) => (
                <div key={index} className="flex items-start justify-between gap-2.5 p-3 bg-[#F7F5F0] border border-[#DFDCD0] rounded-xl text-xs hover:border-[#2F5D50]/40 transition-colors">
                  <div className="flex-1 text-[#4A4A4A] leading-relaxed font-sans">
                    {mem}
                  </div>
                  <button
                    onClick={() => onDeleteMemory(index)}
                    className="p-1 text-gray-400 hover:text-[#9B1C1C] rounded-md transition-colors cursor-pointer shrink-0"
                    title="Remove memory"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}

              {memories.length === 0 && (
                <div className="p-6 text-center text-gray-400 border border-dashed border-[#DFDCD0] rounded-xl text-xs font-mono">
                  No family context facts stored.
                </div>
              )}
            </div>

            {/* Add Memory Form */}
            <form onSubmit={handleAddMemorySubmit} className="space-y-2 pt-2 border-t border-[#F7F5F0]">
              <div className="text-[10px] font-bold text-gray-500 uppercase tracking-wider">
                Store New Family Fact
              </div>
              <input
                type="text"
                placeholder="e.g. Mom has mild penicillin sensitivity..."
                value={newMemory}
                onChange={(e) => setNewMemory(e.target.value)}
                className="w-full text-xs px-3 py-2 bg-[#F7F5F0] border border-[#DFDCD0] rounded-xl text-[#2D2D2D] placeholder-gray-400 focus:outline-[#2F5D50] focus:bg-[#FCFBF8] focus:outline-none"
              />
              <button
                type="submit"
                className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-[#FCFBF8] hover:bg-[#F7F5F0] text-gray-700 hover:text-black border border-[#DFDCD0] rounded-xl text-[11px] font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Fact to Local Memory</span>
              </button>
            </form>
          </div>

          {/* Educational Clinical Safety Box */}
          <div className="bg-[#F7F5F0] rounded-2xl border border-[#DFDCD0] p-4 text-xs space-y-2 font-sans">
            <div className="flex items-center gap-1 text-[#2F5D50] font-bold">
              <Info className="w-4 h-4 shrink-0 text-[#2F5D50]" />
              <span>How Memory Influences AI</span>
            </div>
            <p className="text-gray-550 leading-relaxed select-none">
              The Medication Agent and Calendar Scheduling Agent refer directly to this fact safe-deposit when verifying actions. Add notes regarding pediatric conditions, elderly schedules, travel limits, or dietary guidelines.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
