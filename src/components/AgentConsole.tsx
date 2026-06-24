import React, { useState } from 'react';
import { 
  Send, 
  Sparkles, 
  Mic, 
  User, 
  Bot, 
  Check, 
  RefreshCw, 
  Activity, 
  Pill, 
  Calendar, 
  ShoppingBag,
  Bell,
  MessageSquareOff,
  Zap
} from 'lucide-react';
import { ChatMessage, AgentLog } from '../types';

interface AgentConsoleProps {
  chatHistory: ChatMessage[];
  onSendMessage: (text: string) => void;
  onClearChat: () => void;
  onApplyUpdateSuggestion: (suggestions: any) => void;
  isSending: boolean;
}

const PRESET_MESSAGES = [
  "👵 What medications does Grandma Eleanor need today?",
  "📅 What medical appointments are coming up?",
  "📋 Generate this week's family briefing.",
  "🧠 Check stored family memories & allergies"
];

export default function AgentConsole({
  chatHistory,
  onSendMessage,
  onClearChat,
  onApplyUpdateSuggestion,
  isSending
}: AgentConsoleProps) {
  const [inputText, setInputText] = useState('');
  const [voiceSimulating, setVoiceSimulating] = useState(false);

  // --- VOICE INTERACTION STATE ---
  const [isListening, setIsListening] = useState(false);
  const [language, setLanguage] = useState('en-US'); // Defaults to English (en-US). Can be switched to Tamil (ta-IN).
  const [autoSend, setAutoSend] = useState(false); // If true, automatically sends the message after speech recognition.
  const [voiceOutputEnabled, setVoiceOutputEnabled] = useState(false); // If true, reads AI responses aloud.
  const [speechError, setSpeechError] = useState<string | null>(null); // Displays any microphone or speech errors.

  const recognitionRef = React.useRef<any>(null);
  const lastSpokenMessageIdRef = React.useRef<string | null>(null);

  // --- VOICE RESPONSE FLOW ---
  // Reads assistant responses aloud using SpeechSynthesis API when voice responses are enabled.
  const speakText = (text: string) => {
    if (!('speechSynthesis' in window)) {
      console.warn("SpeechSynthesis is not supported in this browser.");
      return;
    }

    // Cancel any current speaking to avoid overlapping audio outputs
    window.speechSynthesis.cancel();

    // Sanitize text before reading: strip markdown characters (*, #, `, _, ~) and emojis for smoother narration
    const cleanText = text
      .replace(/[#*`_~]/g, '')
      .replace(/👵/g, '')
      .replace(/📅/g, '')
      .replace(/\[✓\]/g, 'completed')
      .trim();

    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang = language;

    // Optional: Match voices of the synthesis API to the chosen language prefix
    const voices = window.speechSynthesis.getVoices();
    const matchedVoice = voices.find(voice => 
      voice.lang.toLowerCase().startsWith(language.split('-')[0].toLowerCase())
    );
    if (matchedVoice) {
      utterance.voice = matchedVoice;
    }

    window.speechSynthesis.speak(utterance);
  };

  // Watch for incoming assistant messages to trigger SpeechSynthesis
  React.useEffect(() => {
    if (chatHistory.length === 0) return;
    const lastMessage = chatHistory[chatHistory.length - 1];

    if (lastMessage.role === 'assistant' && lastMessage.id !== lastSpokenMessageIdRef.current) {
      lastSpokenMessageIdRef.current = lastMessage.id;
      if (voiceOutputEnabled) {
        speakText(lastMessage.content);
      }
    }
  }, [chatHistory, voiceOutputEnabled, language]);

  // Handle immediate cleanup if voice synthesis is toggled OFF while reading
  React.useEffect(() => {
    if (!voiceOutputEnabled && 'speechSynthesis' in window) {
      window.speechSynthesis.cancel();
    }
  }, [voiceOutputEnabled]);

  // Clean up any ongoing speech synthesis when component unmounts
  React.useEffect(() => {
    return () => {
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // --- SPEECH RECOGNITION FLOW ---
  // Starts Web Speech API to convert voice input into text and auto-populate the input box.
  const handleToggleListening = () => {
    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
    } else {
      setSpeechError(null);
      const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;

      if (!SpeechRecognition) {
        setSpeechError("Speech recognition is not supported in this browser. Please try Chrome or Safari.");
        return;
      }

      try {
        const recognition = new SpeechRecognition();
        recognitionRef.current = recognition;

        recognition.continuous = false;
        recognition.interimResults = false;
        recognition.lang = language;

        recognition.onstart = () => {
          setIsListening(true);
        };

        recognition.onresult = (event: any) => {
          if (event.results && event.results[0] && event.results[0][0]) {
            const transcript = event.results[0][0].transcript;
            setInputText(transcript);

            // Automatically send the message if auto-send mode is active
            if (autoSend) {
              onSendMessage(transcript);
              setInputText('');
            }
          }
        };

        recognition.onerror = (event: any) => {
          console.error("SpeechRecognition error:", event);
          if (event.error === 'not-allowed') {
            setSpeechError("Microphone permission denied. Please allow microphone access in settings.");
          } else if (event.error === 'no-speech') {
            setSpeechError("No speech detected. Please speak clearly into the microphone.");
          } else {
            setSpeechError(`Speech recognition error: ${event.error}`);
          }
          setIsListening(false);
        };

        recognition.onend = () => {
          setIsListening(false);
        };

        recognition.start();
      } catch (err: any) {
        console.error("Error starting speech recognition:", err);
        setSpeechError("Failed to access your microphone or start recognition.");
        setIsListening(false);
      }
    }
  };

  const handleSend = () => {
    if (!inputText.trim()) return;
    onSendMessage(inputText.trim());
    setInputText('');
  };

  const handlePresetClick = (preset: string) => {
    const cleanPreset = preset.replace(/^\p{Emoji}\s*/u, ''); // clean decorations
    onSendMessage(cleanPreset);
  };

  // Get active agent logs from the very last assistant message to display in the Agent workspace panel!
  const lastAssistantMessage = [...chatHistory].reverse().find(m => m.role === 'assistant');
  const activeAgentLogs = lastAssistantMessage?.agentLogs || [];

  return (
    <div className="space-y-6 animate-slide-up">
      
      {/* Intro Hero banner */}
      <div className="bg-white border border-[#EAE7DC] rounded-xl p-5 shadow-sm space-y-2">
        <div className="flex items-center gap-2 text-[#7D8C7B]">
          <Bot className="w-5 h-5 text-[#7D8C7B] animate-pulse" />
          <h2 className="text-base font-bold font-display uppercase tracking-wider text-[#2D2D2D]">Multi-Agent AI Concierge Console</h2>
        </div>
        <p className="text-xs text-gray-500 leading-relaxed max-w-4xl font-sans">
          Coordinate medications, appointments, groceries, and milestones through a single intelligent interface. As you speak or type custom instructions, five clinical family agents collaborate in parallel to evaluate interactions, auto-reorder supplies, schedule alarms, and check timing conflicts.
        </p>
      </div>

      {/* Main chat + layout split */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: Chat Feed */}
        <div className="lg:col-span-2 flex flex-col bg-white border border-[#EAE7DC] rounded-xl h-[560px] overflow-hidden shadow-sm">
          
          {/* Header */}
          <div className="flex justify-between items-center bg-[#FAF9F6] px-4 py-3 border-b border-[#EAE7DC]">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 bg-[#7D8C7B] rounded-full animate-ping"></span>
              <span className="text-xs text-[#2D2D2D] font-bold font-mono uppercase tracking-wider">AI Concierge Channel</span>
            </div>
            {chatHistory.length > 0 && (
              <button 
                onClick={onClearChat} 
                className="text-[10px] text-[#D98E73] hover:underline transition-colors cursor-pointer font-sans font-medium"
              >
                Reset Conversation
              </button>
            )}
          </div>

          {/* Message Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 scroll-smooth bg-white">
            {chatHistory.length === 0 ? (
              <div className="h-full flex flex-col justify-center items-center text-center p-6 space-y-4 bg-transparent">
                <Bot className="w-12 h-12 text-gray-300 animate-pulse" />
                <div className="max-w-md space-y-1 bg-transparent">
                  <h4 className="font-semibold text-gray-700 text-xs font-sans uppercase tracking-widest">Awaiting Command Input</h4>
                  <p className="text-xs text-gray-400 leading-relaxed">
                    Speak using the simulator microphone button, select preloaded instructions below, or type custom notes to execute multi-agent workflows.
                  </p>
                </div>
                
                {/* Micro-Buttons for quick starting */}
                <div className="flex flex-wrap justify-center gap-1.5 max-w-lg pt-2 bg-transparent">
                  {PRESET_MESSAGES.map((preset, idx) => (
                    <button
                      key={idx}
                      onClick={() => handlePresetClick(preset)}
                      className="text-[10px] bg-[#FAF9F6] hover:bg-[#FAF9F6]/80 text-[#2D2D2D] border border-[#EAE7DC] px-2.5 py-1.5 rounded-xl transition-colors cursor-pointer text-left font-sans"
                    >
                      {preset}
                    </button>
                  ))}
                </div>
              </div>
            ) : (
              chatHistory.map(msg => (
                <div 
                  key={msg.id} 
                  className={`flex gap-3 max-w-[85%] ${msg.role === 'user' ? 'ml-auto flex-row-reverse' : 'mr-auto'}`}
                >
                  <div className={`p-2.5 rounded-xl shrink-0 ${
                    msg.role === 'user' ? 'bg-[#7D8C7B] text-white' : 'bg-[#FAF9F6] text-[#7D8C7B] border border-[#EAE7DC]'
                  }`}>
                    {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="text-[10px] font-bold text-gray-400 font-mono">
                        {msg.role === 'user' ? 'Me John' : msg.senderName || 'Concierge'}
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono">{msg.timestamp}</span>
                    </div>

                    <div className={`text-xs p-3.5 rounded-xl shadow-xs leading-relaxed ${
                      msg.role === 'user' 
                        ? 'bg-[#7D8C7B]/10 text-gray-800 border border-[#7D8C7B]/20 rounded-tr-none' 
                        : 'bg-[#FAF9F6] text-gray-800 border border-[#EAE7DC] rounded-tl-none font-sans whitespace-pre-wrap'
                    }`}>
                      {msg.content}
                    </div>

                    {/* Automation merge panel (WOW update action suggest) */}
                    {msg.role === 'assistant' && (msg as any).updateSuggestions && Object.keys((msg as any).updateSuggestions).some(key => (msg as any).updateSuggestions[key]?.length > 0) && (
                      <div className="bg-[#FAF9F6] border border-[#7D8C7B]/30 rounded-xl p-3.5 text-xs mt-2.5 space-y-2">
                        <div className="flex items-center gap-1.5 text-[#2D2D2D] font-bold font-display">
                          <Zap className="w-4.5 h-4.5 text-[#D98E73]" /> Multi-Agent Suggested Upgrades
                        </div>
                        <p className="text-gray-600 font-sans leading-relaxed">
                          Concierge agents proposed creating schedules. Review & apply details:
                        </p>
                        
                        <div className="space-y-1 text-gray-500 font-mono text-[10px] pl-3 list-disc">
                          {Object.keys((msg as any).updateSuggestions).map(category => (
                            (msg as any).updateSuggestions[category]?.map((item: any, iIdx: number) => (
                              <div key={`${category}_${iIdx}`} className="leading-tight">
                                • Create {category}: <strong className="text-[#7D8C7B]">{item.name}</strong> 
                                {item.member ? ` (for ${item.member})` : ''} 
                                {item.dateTime ? ` on ${item.dateTime.replace('T', ' ')}` : ''}
                              </div>
                            ))
                          ))}
                        </div>

                        <button
                          onClick={() => {
                            onApplyUpdateSuggestion((msg as any).updateSuggestions);
                            // Set suggestions empty on this node to trigger completion
                            delete (msg as any).updateSuggestions;
                          }}
                          className="w-full bg-[#7D8C7B] hover:bg-[#6b7a69] text-white font-semibold py-2 px-3 rounded-xl text-[11px] cursor-pointer mt-1.5 transition-colors"
                        >
                          Approve and Deploy Upgrades
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Voice Controls Row */}
          <div className="bg-[#FAF9F6] px-4 py-2 border-t border-[#EAE7DC] flex flex-wrap items-center justify-between gap-3 text-[11px] font-sans text-gray-500">
            <div className="flex items-center gap-4 flex-wrap">
              {/* Language Selector Dropdown */}
              <div className="flex items-center gap-1.5 font-sans">
                <span className="text-[10px] font-bold text-gray-405 uppercase tracking-wider">Speech Language:</span>
                <select
                  value={language}
                  onChange={(e) => setLanguage(e.target.value)}
                  className="bg-white border border-[#EAE7DC] rounded-lg px-2 py-1 text-[11px] focus:outline-none focus:border-[#7D8C7B] text-gray-700 font-medium cursor-pointer"
                >
                  <option value="en-US">English (en-US)</option>
                  <option value="ta-IN">Tamil (ta-IN)</option>
                </select>
              </div>

              {/* Auto-Send Toggle Checkbox */}
              <label className="flex items-center gap-1.5 cursor-pointer select-none font-medium text-gray-650">
                <input
                  type="checkbox"
                  checked={autoSend}
                  onChange={(e) => setAutoSend(e.target.checked)}
                  className="rounded text-[#7D8C7B] focus:ring-[#7D8C7B] w-3.5 h-3.5 border-gray-300 cursor-pointer"
                />
                <span>Auto-Send Speech</span>
              </label>
            </div>

            {/* Voice Responses Toggle Button */}
            <button
              onClick={() => setVoiceOutputEnabled(!voiceOutputEnabled)}
              className={`flex items-center gap-1.5 px-3 py-1 rounded-lg border transition-all cursor-pointer text-[11px] font-bold ${
                voiceOutputEnabled
                  ? 'bg-[#7D8C7B]/10 text-[#7D8C7B] border-[#7D8C7B]/20 shadow-2xs'
                  : 'bg-white text-gray-400 border-[#EAE7DC] hover:text-gray-600'
              }`}
            >
              <span>🔊 Voice Responses: {voiceOutputEnabled ? 'ON' : 'OFF'}</span>
            </button>
          </div>

          {/* Active Listening Indicator */}
          {isListening && (
            <div className="px-4 py-2 bg-red-50 text-red-650 border-t border-[#EAE7DC] text-[11.5px] font-mono flex items-center gap-2 animate-pulse">
              <span className="w-2 h-2 bg-red-650 rounded-full animate-ping"></span>
              <span>🎤 Listening... Speak now</span>
            </div>
          )}

          {/* Speech Error Banner */}
          {speechError && (
            <div className="px-4 py-2 bg-red-50 text-red-600 border-t border-red-200 text-[11px] font-sans flex items-center justify-between gap-2">
              <span>⚠️ {speechError}</span>
              <button
                onClick={() => setSpeechError(null)}
                className="text-[10px] text-gray-400 hover:text-red-700 font-bold hover:underline cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          )}

          {/* Action Input Bar */}
          <div className="bg-[#FAF9F6] p-3 border-t border-[#EAE7DC] flex items-center gap-2">
            <button
              onClick={handleToggleListening}
              disabled={isSending}
              className={`p-2.5 rounded-xl border transition-all cursor-pointer text-sm leading-none flex items-center justify-center ${
                isListening
                  ? 'bg-red-50 text-red-600 border-red-300 animate-pulse ring-2 ring-red-200'
                  : 'bg-white text-gray-500 border-[#EAE7DC] hover:text-[#2D2D2D]'
              }`}
              title={isListening ? "Stop listening" : "Start speaking request"}
            >
              🎤
            </button>

            <input
              type="text"
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && handleSend()}
              placeholder={isListening ? "🎤 Listening..." : "Type custom request... e.g. Grandma took metformin morning dose"}
              disabled={isSending}
              className="flex-1 bg-white text-gray-850 border border-[#EAE7DC] p-2.5 rounded-xl text-xs placeholder-gray-400 focus:outline-none focus:border-[#7D8C7B]"
            />

            <button
              onClick={handleSend}
              disabled={isSending || !inputText.trim()}
              className="bg-[#7D8C7B] hover:bg-[#6b7a69] disabled:opacity-50 text-white p-2.5 rounded-xl cursor-pointer transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>

        </div>

        {/* Right 1 Column: Agent Workspace Logs Panel */}
        <div className="space-y-6">
          <div className="bg-white border border-[#EAE7DC] rounded-xl p-5 h-[560px] flex flex-col justify-between shadow-sm">
            
            <div className="space-y-4 overflow-y-auto pr-1">
              <div className="flex justify-between items-center border-b border-[#EAE7DC] pb-2.5">
                <h3 className="text-xs font-bold font-display uppercase tracking-wider text-[#2D2D2D]">Agent Collaboration Feed</h3>
                <span className="text-[10px] bg-[#7D8C7B]/10 text-[#7D8C7B] border border-[#7D8C7B]/20 px-2 py-0.5 rounded-full font-mono font-bold">
                  Active
                </span>
              </div>
              
              <p className="text-[11px] text-gray-500 leading-relaxed font-sans">
                Below shows real-time thought processing as different specialized agents query, secure, cross-check, and plan updates in the background.
              </p>

              {/* Logs Stream */}
              <div className="space-y-2.5">
                {activeAgentLogs.length === 0 ? (
                  <div className="text-center py-10 space-y-2 bg-transparent">
                    <Activity className="w-8 h-8 text-gray-300 mx-auto animate-pulse" />
                    <p className="text-[11px] text-gray-400 italic max-w-[180px] mx-auto">
                      Initiate a query to read live logs during agent decision-making.
                    </p>
                  </div>
                ) : (
                  activeAgentLogs.map((log, idx) => (
                    <div key={idx} className="bg-[#FAF9F6] border border-[#EAE7DC] p-2.5 rounded-xl text-xs leading-normal font-mono relative overflow-hidden pl-3.5">
                      {/* Left border tag based on agent */}
                      <div className={`absolute left-0 top-0 bottom-0 w-1 ${
                        log.agentName.includes('Medication') ? 'bg-[#7D8C7B]' :
                        log.agentName.includes('Appointment') ? 'bg-amber-400' :
                        log.agentName.includes('Grocery') ? 'bg-[#7D8C7B]' :
                        log.agentName.includes('Calendar') ? 'bg-[#D98E73]' : 'bg-gray-400'
                      }`}></div>

                      <div className="flex justify-between items-center text-[10px] text-gray-400 mb-1 pl-1">
                        <span className="font-semibold text-gray-700">{log.agentName}</span>
                        <span>{log.timestamp}</span>
                      </div>

                      <p className="text-gray-600 text-[11px] pl-1 break-words leading-relaxed font-sans">{log.message}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="pt-2 border-t border-[#EAE7DC] space-y-1.5 font-sans">
              <div className="text-[10px] text-gray-500 flex items-center justify-between">
                <span>Privacy Standard:</span> 
                <span className="text-[#7D8C7B] font-semibold">HIPAA Protected</span>
              </div>
              <div className="text-[10px] text-gray-500 flex items-center justify-between">
                <span>API Channeling:</span>
                <span className="text-gray-400">models/gemini-2.5-flash</span>
              </div>
            </div>

          </div>
        </div>

      </div>

    </div>
  );
}
