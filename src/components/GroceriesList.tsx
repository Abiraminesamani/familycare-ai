import React, { useState } from 'react';
import { 
  ShoppingBag, 
  Plus, 
  Trash2, 
  Sparkles, 
  Apple, 
  AlertTriangle, 
  Check, 
  RefreshCw, 
  Info, 
  ShoppingCart,
  CheckCircle2,
  CalendarCheck2
} from 'lucide-react';
import { GroceryItem, MealPlanItem, Medication } from '../types';

interface GroceriesListProps {
  groceries: GroceryItem[];
  medications: Medication[];
  mealPlans: MealPlanItem[];
  onAddGrocery: (item: Omit<GroceryItem, 'id'>) => void;
  onDeleteGrocery: (id: string) => void;
  onToggleStockLevel: (id: string) => void; // Interactive stock upgrade for demo
  onAddFromSuggestions: (name: string, category: string) => void;
}

export default function GroceriesList({
  groceries,
  medications,
  mealPlans,
  onAddGrocery,
  onDeleteGrocery,
  onToggleStockLevel,
  onAddFromSuggestions
}: GroceriesListProps) {
  const [isAdding, setIsAdding] = useState(false);
  const [newGroc, setNewGroc] = useState({
    name: '',
    category: 'Produce' as any,
    quantity: '1 pouch',
    autoReorder: true,
    stockLevel: 'Medium' as any
  });

  const [nutritionAsk, setNutritionAsk] = useState('');
  const [nutritionReply, setNutritionReply] = useState('');
  const [loadingNutrition, setLoadingNutrition] = useState(false);

  // Auto detect which medications are running low for automatic refill suggestions
  const lowMeds = medications.filter(m => m.stock <= 5);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newGroc.name) return;
    onAddGrocery(newGroc);
    setIsAdding(false);
    setNewGroc({
      name: '',
      category: 'Produce',
      quantity: '1 unit',
      autoReorder: true,
      stockLevel: 'Medium'
    });
  };

  const handleAskNutritionist = async () => {
    if (!nutritionAsk) return;
    setLoadingNutrition(true);
    setNutritionReply('');
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          prompt: `As the dietary expert of FamilyCare AI, suggest glycemic-friendly and high-calcium recipe options based on: ${nutritionAsk}`
        })
      });
      const data = await response.json();
      setNutritionReply(data.content || "Consolidated meal guidelines check completed.");
    } catch {
      setNutritionReply("Dietary Agent suggestion: Prioritize whole grains, leafy green spinach, and salmon. Avoid processed sauces.");
    } finally {
      setLoadingNutrition(false);
    }
  };

  return (
    <div className="space-y-6 animate-slide-up">
      
      {/* Visual Header Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left 2 Columns: Shopping List & Pantry Tracker */}
        <div className="lg:col-span-2 space-y-6">
          
          <div className="bg-[#FCFBF8] border border-[#DFDCD0] rounded-xl p-5 shadow-sm space-y-4">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-[#DFDCD0] pb-3">
              <div>
                <h3 className="text-base font-bold font-display text-[#2D2D2D] flex items-center gap-2">
                  <ShoppingBag className="w-5 h-5 text-[#2F5D50]" /> Family Shopping Cart & Pantry Stock
                </h3>
                <p className="text-xs text-gray-550 mt-0.5 font-sans">Control weekly replenish items. Red elements are depleting.</p>
              </div>

              <button
                onClick={() => setIsAdding(!isAdding)}
                className="flex items-center gap-1.5 bg-gradient-to-r from-[#163A24] to-[#2F5D50] hover:from-[#1b472c] hover:to-[#2E7D5A] text-white text-xs font-bold px-4 py-2.5 rounded-xl cursor-pointer transition-all border border-[#163A24]/20 shadow-xs shrink-0"
              >
                <Plus className="w-4 h-4" /> Add Item
              </button>
            </div>

            {isAdding && (
              <form onSubmit={handleSubmit} className="bg-[#FCFBF8] border border-[#DFDCD0] rounded-xl p-4 space-y-3.5 animate-fade-in text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-gray-500 mb-1 font-medium">Item Name</label>
                    <input
                      type="text"
                      value={newGroc.name}
                      onChange={e => setNewGroc({...newGroc, name: e.target.value})}
                      placeholder="e.g., Unsweetened Soy Milk, Fresh Kale"
                      className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl font-sans focus:outline-none"
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-gray-500 mb-1 font-medium">Quantity/Format</label>
                    <input
                      type="text"
                      value={newGroc.quantity}
                      onChange={e => setNewGroc({...newGroc, quantity: e.target.value})}
                      placeholder="e.g., 2 cartons, 1 bunch"
                      className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl font-sans focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-gray-500 mb-1 font-medium">Category</label>
                    <select
                      value={newGroc.category}
                      onChange={e => setNewGroc({...newGroc, category: e.target.value as any})}
                      className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl font-sans focus:outline-none"
                    >
                      <option value="Produce">Produce</option>
                      <option value="Dairy & Eggs">Dairy & Eggs</option>
                      <option value="Pantry & Grains">Pantry & Grains</option>
                      <option value="Bakery">Bakery</option>
                      <option value="Pharmacy & Health">Pharmacy & Health</option>
                      <option value="Household">Household</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-gray-500 mb-1 font-medium">Stock Level Status</label>
                    <select
                      value={newGroc.stockLevel}
                      onChange={e => setNewGroc({...newGroc, stockLevel: e.target.value as any})}
                      className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl font-sans focus:outline-none"
                    >
                      <option value="Low">Low - Needs Buy</option>
                      <option value="Medium">Medium Stock</option>
                      <option value="Full">Full Stock</option>
                    </select>
                  </div>
                  <div className="flex items-center pt-5 pl-2">
                    <label className="flex items-center gap-2 cursor-pointer text-gray-650 select-none">
                      <input
                        type="checkbox"
                        checked={newGroc.autoReorder}
                        onChange={e => setNewGroc({...newGroc, autoReorder: e.target.checked})}
                        className="rounded border-[#DFDCD0] text-[#2E7D5A] focus:ring-[#2E7D5A] w-3.5 h-3.5"
                      />
                      <span className="text-xs">Auto-Reorder low stock</span>
                    </label>
                  </div>
                </div>

                <button type="submit" className="w-full bg-gradient-to-r from-[#163A24] to-[#2F5D50] hover:from-[#1b472c] hover:to-[#2E7D5A] text-white py-2.5 font-bold rounded-xl text-xs cursor-pointer transition-all border border-[#163A24]/20 shadow-xs">
                  Append to Inventory List
                </button>
              </form>
            )}

            {/* Shopping List Rows */}
            <div className="divide-y divide-[#DFDCD0] max-h-[380px] overflow-y-auto pr-1">
              {groceries.length === 0 ? (
                <p className="text-xs text-gray-400 italic py-4 font-sans">No pantry stock trackers currently set.</p>
              ) : (
                groceries.map(g => (
                  <div key={g.id} className="flex justify-between items-center py-3 text-xs group font-sans">
                    <div className="flex items-center gap-3">
                      
                      <button 
                        onClick={() => onToggleStockLevel(g.id)}
                        className={`p-1.5 rounded-xl cursor-pointer transition-colors ${
                          g.stockLevel === 'Low' 
                            ? 'bg-[#D96B27]/15 text-[#D96B27] border border-[#D96B27]/30' 
                            : g.stockLevel === 'Medium' 
                            ? 'bg-amber-500/10 text-amber-650 border border-amber-500/20' 
                            : 'bg-[#2E7D5A]/15 text-[#2E7D5A] border border-[#2E7D5A]/30'
                        }`}
                        title="Toggle Stock (Demo)"
                      >
                        <ShoppingCart className="w-4 h-4" />
                      </button>

                      <div>
                        <div className="font-semibold text-gray-850 flex items-center gap-2">
                          {g.name}
                          <span className="text-[10px] font-mono text-gray-450">[{g.category}]</span>
                        </div>
                        <div className="text-[11px] text-gray-500 mt-0.5">
                          Quantity: <span className="font-mono text-gray-700">{g.quantity}</span> | Stock: {''}
                          <span className={`font-semibold ${
                            g.stockLevel === 'Low' ? 'text-[#D96B27]' : g.stockLevel === 'Medium' ? 'text-amber-650' : 'text-[#2E7D5A]'
                          }`}>{g.stockLevel}</span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-4">
                      {g.autoReorder && (
                        <span className="text-[9px] bg-[#2E7D5A]/10 text-[#2E7D5A] border border-[#2E7D5A]/20 py-0.5 px-2 rounded-full font-mono uppercase font-bold">
                          Auto-Reorder
                        </span>
                      )}
                      
                      <button
                        onClick={() => onDeleteGrocery(g.id)}
                        className="text-gray-400 hover:text-[#9B1C1C] p-1 block md:opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* SUGGESTION CORNER (Automated Refills) */}
          {(lowMeds.length > 0) && (
            <div className="bg-[#F7F5F0] border border-[#DFDCD0] p-5 rounded-xl space-y-3.5 shadow-sm">
              <div className="flex items-center gap-2 text-[#D96B27]">
                <AlertTriangle className="w-5 h-5 animate-pulse" />
                <h4 className="text-sm font-bold font-display uppercase tracking-wide">Pantry Alert: Pharmacy Stock Refills Suggested</h4>
              </div>
              <p className="text-xs text-gray-650 leading-relaxed font-sans">
                The Medication Agent detects that the following active family prescriptions have hit near-depletion levels. Import them to your purchasing list:
              </p>

              <div className="flex flex-wrap gap-2.5 font-sans">
                {lowMeds.map(m => (
                  <button
                    key={m.id}
                    onClick={() => onAddFromSuggestions(`${m.name} [Refill for ${m.member}]`, 'Pharmacy & Health')}
                    className="bg-[#FCFBF8] hover:bg-[#F7F5F0] border border-[#DFDCD0] py-2 px-3 rounded-xl text-xs text-[#2D2D2D] flex items-center gap-2 cursor-pointer transition-all shadow-xs"
                  >
                    <Plus className="w-3.5 h-3.5 text-[#D96B27]" />
                    <span>{m.name} Refill ({m.member})</span>
                  </button>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Right 1 Column: Dietary Consultation agent */}
        <div className="space-y-6">
          <div className="bg-[#FCFBF8] border border-[#DFDCD0] rounded-xl p-5 shadow-sm space-y-4">
            <h3 className="text-base font-bold font-display text-[#2D2D2D] flex items-center gap-2">
              <Apple className="w-5 h-5 text-[#2F5D50]" /> Smart Nutrition Agent
            </h3>
            <p className="text-xs text-gray-500 leading-relaxed font-sans">
              Input specific medical concerns (e.g., "sugar balance", "elderly fiber support") and the Nutrition Agent will suggest tailored meals.
            </p>

            <div className="space-y-3.5 font-sans">
              <textarea
                value={nutritionAsk}
                onChange={e => setNutritionAsk(e.target.value)}
                placeholder="e.g. Grandma Eleanor has diabetes and high cholesterol. What heart-safe breakfast options can I easily cook?"
                rows={3}
                className="w-full bg-[#FAF9F6] text-[#2D2D2D] border border-[#DFDCD0] p-2.5 rounded-xl text-xs font-sans focus:outline-none"
              ></textarea>

              <button
                onClick={handleAskNutritionist}
                disabled={loadingNutrition || !nutritionAsk}
                className="w-full bg-gradient-to-r from-[#163A24] to-[#2F5D50] hover:from-[#1b472c] hover:to-[#2E7D5A] disabled:opacity-50 text-white font-bold py-2.5 rounded-xl text-xs flex items-center justify-center gap-1.5 transition-colors border border-[#163A24]/20 cursor-pointer shadow-xs"
              >
                {loadingNutrition ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" /> Querying Nutrition Agent...
                  </>
                ) : (
                  <>
                    Retrieve Recipes & Advices
                  </>
                )}
              </button>

              {nutritionReply && (
                <div className="bg-[#F7F5F0] border border-[#DFDCD0] p-3.5 rounded-xl text-xs text-gray-750 leading-relaxed font-sans">
                  <div className="flex items-center gap-1.5 text-[#D96B27] font-bold mb-1 font-display">
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#2E7D5A]" /> Dietary Advice:
                  </div>
                  <div className="max-h-[150px] overflow-y-auto whitespace-pre-wrap pr-1 font-sans">
                    {nutritionReply}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

      </div>

      {/* BOTTOM OUTLINE: 7-DAY DIETARY MEAL PLAN */}
      <div className="bg-[#FCFBF8] border border-[#DFDCD0] rounded-xl p-6 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 border-b border-[#DFDCD0] pb-3">
          <h3 className="text-base font-semibold font-display text-[#2D2D2D] flex items-center gap-2">
            <CalendarCheck2 className="w-5 h-5 text-[#2F5D50]" /> Senior & Diabetic-Friendly Weekly Meal Planner
          </h3>
          <span className="text-xs bg-[#2E7D5A]/10 text-[#2E7D5A] px-2.5 py-1 rounded-xl border border-[#2E7D5A]/20 font-medium font-sans">
            Clinical Guideline Compliant
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-7 gap-4">
          {mealPlans.map(item => (
            <div key={item.day} className="bg-[#F7F5F0] border border-[#DFDCD0] p-4 rounded-xl space-y-2.5 flex flex-col justify-between hover:border-[#2E7D5A] transition-colors shadow-xs">
              <div className="space-y-1.5">
                <div className="text-xs font-bold font-display text-[#2D2D2D] border-b border-[#DFDCD0] pb-1 flex justify-between items-center">
                  <span>{item.day}</span>
                </div>
                <div className="space-y-1 text-[11px] text-gray-600 font-sans">
                  <p><strong className="text-[#D96B27]">B:</strong> {item.breakfast}</p>
                  <p><strong className="text-[#2F5D50]">L:</strong> {item.lunch}</p>
                  <p><strong className="text-[#2F5D50]">D:</strong> {item.dinner}</p>
                </div>
              </div>
              
              <div className="pt-2 border-t border-[#DFDCD0] mt-1 font-sans">
                <div className="text-[10px] text-[#2F5D50] font-sans font-medium italic leading-tight">
                  Focus: {item.dietaryFocus}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

    </div>
  );
}
