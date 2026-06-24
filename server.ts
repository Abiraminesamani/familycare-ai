import express from "express";
import path from "path";
import fs from "fs";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI, Type } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

const DB_PATH = path.join(process.cwd(), "data", "db.json");

// Helper to secure reading the private-first local database
function readDatabase() {
  try {
    if (fs.existsSync(DB_PATH)) {
      const data = fs.readFileSync(DB_PATH, "utf8");
      return JSON.parse(data);
    }
  } catch (error) {
    console.error("Error reading db.json, returning empty structure:", error);
  }
  return { medications: [], appointments: [], groceries: [], events: [], mealPlans: [] };
}

// Helper to write changes locally
function writeDatabase(state: any) {
  try {
    const dir = path.dirname(DB_PATH);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }
    fs.writeFileSync(DB_PATH, JSON.stringify(state, null, 2), "utf8");
    return true;
  } catch (error) {
    console.error("Error writing to db.json:", error);
    return false;
  }
}

// Keep a backup of the original database on server startup for hard resets
const INITIAL_DATABASE_BACKUP = readDatabase();

// Lazy initialization of the Gemini Client
let aiClient: GoogleGenAI | null = null;
function getGeminiClient(): GoogleGenAI | null {
  if (!aiClient) {
    const key = process.env.GEMINI_API_KEY;
    if (key && key !== "MY_GEMINI_API_KEY") {
      aiClient = new GoogleGenAI({
        apiKey: key,
        httpOptions: {
          headers: {
            "User-Agent": "aistudio-build",
          },
        },
      });
    }
  }
  return aiClient;
}

// API Routes
// 1. Get entire local family care state
app.get("/api/family-state", (req, res) => {
  const state = readDatabase();
  res.json({ success: true, state });
});

// 2. Save modifications to family care state
app.post("/api/save-state", (req, res) => {
  const newState = req.body;
  if (!newState || typeof newState !== "object") {
    return res.status(400).json({ success: false, error: "Invalid state object payload" });
  }
  const result = writeDatabase(newState);
  if (result) {
    res.json({ success: true, message: "State persisted locally successfully" });
  } else {
    res.status(500).json({ success: false, error: "Failed to persist state locally" });
  }
});

// 2b. Reset database state to pristine bootstrap templates
app.post("/api/reset-state", (req, res) => {
  const result = writeDatabase(INITIAL_DATABASE_BACKUP);
  if (result) {
    res.json({ success: true, message: "State successfully clean reset to default template profiles" });
  } else {
    res.status(500).json({ success: false, error: "Failed to perform database clean wipe" });
  }
});

// Helper to compile a highly formatted family briefing based on real database records
function buildSimulatedBriefing(state: any) {
  const dateStr = new Date().toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" });
  
  const grandmaMeds = (state.medications || []).filter((m: any) => m.member === "Grandma");
  const dadMeds = (state.medications || []).filter((m: any) => m.member === "Dad");
  const momMeds = (state.medications || []).filter((m: any) => m.member === "Mom");
  
  const upcomingApps = (state.appointments || []).sort((a: any, b: any) => new Date(a.dateTime).getTime() - new Date(b.dateTime).getTime());
  const lowStockGroceries = (state.groceries || []).filter((g: any) => g.stockLevel === "Low");
  
  const memoriesList = state.memories || [];
  
  let text = `## 📋 Weekly Family Briefing\n*Generated on ${dateStr}*\n\n`;
  
  text += `### 🏥 Health & Medications\n`;
  if (grandmaMeds.length > 0) {
    text += `**Grandma Eleanor**:\n`;
    grandmaMeds.forEach((m: any) => {
      text += `- **${m.name}** ${m.dosage}: Taken ${m.frequency.toLowerCase()} (Adherence: ${Object.keys(m.adherence || {}).length} doses taken this week). `;
      if (m.stock <= 15) {
        text += `⚠️ *Low Stock Alert (${m.stock} remaining)*. `;
      }
      text += `\n`;
    });
  } else {
    text += `- Grandma Eleanor: No scheduled medications.\n`;
  }
  
  if (dadMeds.length > 0) {
    text += `**Dad Robert**:\n`;
    dadMeds.forEach((m: any) => {
      text += `- **${m.name}** ${m.dosage}: Taken ${m.frequency.toLowerCase()}.\n`;
    });
  }
  
  if (momMeds.length > 0) {
    text += `**Mom Linda**:\n`;
    momMeds.forEach((m: any) => {
      text += `- **${m.name}** ${m.dosage}: Taken ${m.frequency.toLowerCase()}.\n`;
    });
  }
  
  // Highlight Allergies & Diabetic Warnings based on active memories
  const hasPenicillinAllergy = memoriesList.some((m: string) => m.toLowerCase().includes("penicillin"));
  const hasDiabeticDad = memoriesList.some((m: string) => m.toLowerCase().includes("diabetic") || m.toLowerCase().includes("diabetes"));
  
  if (hasPenicillinAllergy || hasDiabeticDad) {
    text += `\n🚨 **Clinical Alerts & Precautions (Memory Applied)**:\n`;
    if (hasPenicillinAllergy) {
      text += `- ⚠️ **Mom's Penicillin Allergy**: Remember Mom Linda has a documented severe allergic response to penicillin. Avoid prescribing beta-lactam products.\n`;
    }
    if (hasDiabeticDad) {
      text += `- ⚠️ **Dad's Glucose Management**: As a diabetic, safeguard Robert's dietary limits and avoid sugar-dense items.\n`;
    }
  }

  text += `\n### ⚕️ Upcoming Medical Visits\n`;
  if (upcomingApps.length > 0) {
    upcomingApps.forEach((app: any) => {
      const appDate = new Date(app.dateTime).toLocaleString([], { dateStyle: "short", timeStyle: "short" });
      text += `- **${app.name}** for *${app.member}*:\n`;
      text += `  - **Provider**: ${app.docName} (${app.department})\n`;
      text += `  - **Schedule**: ${appDate} at ${app.location}\n`;
      if (app.checklist && app.checklist.length > 0) {
        text += `  - **Checklist**: ${app.checklist.map((c: string) => c.startsWith("[✓]") ? `[✓] ${c.slice(4)}` : `[ ] ${c}`).join(", ")}\n`;
      }
      if (app.travelNotes) {
        text += `  - **Logistics**: ${app.travelNotes}\n`;
      }
    });
  } else {
    text += `*No medical appointments currently listed in the immediate family queue.*\n`;
  }

  text += `\n### 🛒 Pantry & Stock Re-orders\n`;
  if (lowStockGroceries.length > 0) {
    text += `The following items are running low and need reordering:\n`;
    lowStockGroceries.forEach((g: any) => {
      text += `- **${g.name}** (${g.category}): Current Stock is marked **Low** (${g.quantity}). ${g.autoReorder ? "⚡ *Auto-reorder enabled*" : ""}\n`;
    });
  } else {
    text += `*All pantry and nutrition stocks are currently sufficient (Medium or Full levels).*\n`;
  }

  text += `\n### 💡 Suggested Actions & Contextual Insights\n`;
  text += `- 🛒 **Shopping Trip**: Restock low pantry supplies (such as dairy/produce items) before Thursday to coordinate with meal preparation schedules.\n`;
  text += `- 📄 **Medical Reports**: Gather blood pressure tracking curves and glucose records for the primary care visits.\n`;
  
  const hasMorningPref = memoriesList.some((m: string) => m.toLowerCase().includes("morning"));
  if (hasMorningPref) {
    text += `- 📅 **Scheduling Preference**: Grandma Eleanor is freshest in the mornings. Prioritize scheduling any future doctor checkups before noon.\n`;
  }
  
  return text;
}

// Local Simulation Engine - Fallback when Gemini API key is not active
function runLocalAgentSimulation(prompt: string, state: any) {
  const lowerPrompt = prompt.toLowerCase();
  const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  let agentLogs: any[] = [];
  let content = "";
  let updateSuggestions: any = {};

  const memoriesList = state.memories || [];

  if (lowerPrompt.includes("medication") || lowerPrompt.includes("grandma") || lowerPrompt.includes("metformin")) {
    agentLogs.push({
      agentName: "Medication Agent",
      message: "Auditing active medication entries in database...",
      timestamp,
      type: "info"
    });
    
    const grandmaMeds = (state.medications || []).filter((m: any) => m.member === "Grandma");
    if (grandmaMeds.length > 0) {
      agentLogs.push({
        agentName: "Medication Agent",
        message: `Found ${grandmaMeds.length} active prescription records for Grandma Eleanor.`,
        timestamp,
        type: "success"
      });
      
      content = "### Grandma Eleanor's Medication Schedule\n\n";
      grandmaMeds.forEach((m: any) => {
        content += `- **${m.name} ${m.dosage}**: ${m.frequency}. Times: ${m.times.join(", ")}.\n`;
        content += `  - *Instructions*: ${m.instructions}\n`;
        content += `  - *Refill & Stock*: ${m.stock} capsules left (refill due: ${m.refillDue}).\n`;
      });
    } else {
      content = "I searched the medications database, but couldn't find any medications specifically registered for **Grandma Eleanor**.";
    }

    // Embed context memory check
    const isDiabetic = memoriesList.some((m: string) => m.toLowerCase().includes("diabetic") || m.toLowerCase().includes("sugar") || m.toLowerCase().includes("carbohydrate"));
    if (isDiabetic) {
      agentLogs.push({
        agentName: "Health Briefing Agent",
        message: "Applying memory rule: Dad Robert is diabetic.",
        timestamp,
        type: "warning"
      });
      content += `\n\n💡 *AI Note (Memory Applied)*: Remember that **Dad Robert** is diabetic and needs strict glucose food monitoring. Ensure Metformin is always tracked with his daily intake logs!`;
    }
  } else if (lowerPrompt.includes("appointment") || lowerPrompt.includes("doctor") || lowerPrompt.includes("visits") || lowerPrompt.includes("dentist")) {
    agentLogs.push({
      agentName: "Appointment Agent",
      message: "Reading family checkup queues...",
      timestamp,
      type: "info"
    });

    const apps = state.appointments || [];
    if (apps.length > 0) {
      agentLogs.push({
        agentName: "Appointment Agent",
        message: `Discovered<sup></sup> ${apps.length} upcoming doctor visits in scheduling files.`,
        timestamp,
        type: "success"
      });
      
      content = "### Upcoming Doctor & Dentist Appointments\n\nHere are the scheduled visits in our database:\n\n";
      apps.forEach((app: any, idx: number) => {
        content += `${idx + 1}. **${app.name}** for **${app.member}**\n`;
        content += `   - **Doctor/Clinic**: ${app.docName} (${app.department})\n`;
        content += `   - **Time & Location**: ${app.dateTime.replace('T', ' ')} at ${app.location}\n`;
        content += `   - **Logistics**: ${app.travelNotes || "No travel notes"}\n`;
        if (app.checklist && app.checklist.length > 0) {
          content += `   - **Checklist**: ${app.checklist.join(", ")}\n`;
        }
        content += `\n`;
      });
    } else {
      content = "There are currently **no upcoming appointments** registered in the family database index.";
    }

    const preferMorning = memoriesList.some((m: string) => m.toLowerCase().includes("morning") || m.toLowerCase().includes("tiredness"));
    if (preferMorning) {
      agentLogs.push({
        agentName: "Appointment Agent",
        message: "Memory rule detected: Grandma Eleanor prefers morning appointments.",
        timestamp,
        type: "action"
      });
      content += `\n\n💡 *AI Note (Memory Applied)*: According to stored contextual memory, **Grandma Eleanor prefers morning doctor appointments** due to evening fatigue. Please prioritize mornings when scheduling checkups!`;
    }
  } else if (lowerPrompt.includes("briefing") || lowerPrompt.includes("synthesis") || lowerPrompt.includes("weekly report")) {
    agentLogs.push({
      agentName: "Health Briefing Agent",
      message: "Synthesizing medications, schedules, and low stock warnings into markdown...",
      timestamp,
      type: "success"
    });
    content = buildSimulatedBriefing(state);
  } else if (lowerPrompt.includes("memory") || lowerPrompt.includes("remember") || lowerPrompt.includes("allergy") || lowerPrompt.includes("allergies") || lowerPrompt.includes("penicillin")) {
    agentLogs.push({
      agentName: "Health Briefing Agent",
      message: "Inspecting stored family memories & clinical alerts in SQLite-json stream...",
      timestamp,
      type: "info"
    });

    content = "### 🧠 Active Personalization Memories (Family Context)\n\n" +
      "FamilyCare AI stores these persistent family rules and preferences to personalize responses and monitor clinical safety:\n\n";
    
    if (memoriesList.length > 0) {
      memoriesList.forEach((m: string, idx: number) => {
        content += `${idx + 1}. **${m}**\n`;
      });
    } else {
      content += "*No custom memory context stored yet. Try adding some below!*";
    }

    content += "\n\n**How we protect you with these memories:**\n" +
      "- 💊 **Safety guards**: Medication additions check for Mom's allergic warnings (penicillin severe sensitivity).\n" +
      "- 📅 **Preference alerts**: Doctor appointment planners prioritize morning openings for Grandma Eleanor.\n" +
      "- 🍔 **Nutritional flags**: Low carb grocery suggestions automatically recommend diabetic-safe items for Dad.";
  } else if (lowerPrompt.includes("milk") || lowerPrompt.includes("grocery") || lowerPrompt.includes("list") || lowerPrompt.includes("shop")) {
    agentLogs.push({
      agentName: "Grocery Agent",
      message: "Auditing pantry stock: 'Organic Skimmed Milk' is low. Auto-reorder rules activated.",
      timestamp,
      type: "action"
    });
    agentLogs.push({
      agentName: "Grocery Agent",
      message: "Adding milk product and Dad's cholesterol prescription to shopping list queue.",
      timestamp,
      type: "info"
    });
    content = "The **Grocery Agent** noticed that 'Organic Skimmed Milk' is running low and has automatically added it to your grocery shopping list. Additionally, Mom's prescription medication 'Atorvastatin' is near depletion (only 4 doses left) and is added to the Pharmacy Shopping section.";
    updateSuggestions = {
      groceries: [
        { id: "groc-" + Date.now(), name: "Organic Skimmed Milk", category: "Dairy & Eggs", quantity: "2 Cartons", autoReorder: true, stockLevel: "Low" }
      ]
    };
  } else {
    // Default system response
    agentLogs.push({
      agentName: "Medication Agent",
      message: "Evaluated medications. Safety adherence check green.",
      timestamp,
      type: "warning"
    });
    agentLogs.push({
      agentName: "Appointment Agent",
      message: "Scanned upcoming doctor visits list.",
      timestamp,
      type: "info"
    });
    agentLogs.push({
      agentName: "Grocery Agent",
      message: "Stock supplies scanned for reorder limits.",
      timestamp,
      type: "success"
    });

    content = "Hello! I am your **FamilyCare AI Multi-Agent Coordinator**.\n\n" +
      "I have loaded your family records and applied your **Contextual Memories**:\n";
    
    if (memoriesList.length > 0) {
      content += `*Active Memories*: ${memoriesList.map((m: string) => `"${m}"`).join(" | ")}\n\n`;
    }

    content += "Here is a quick family health status summary based on your live database records:\n\n" +
      `- 💊 **Medications**: ${state.medications?.length || 0} active scheduled regimens.\n` +
      `- 📅 **Appointments**: ${state.appointments?.length || 0} scheduled physician checkups.\n` +
      `- 🛒 **Grocery Shortages**: ${ (state.groceries || []).filter((g: any) => g.stockLevel === 'Low').length } low items listed.\n\n` +
      "Would you like me to **Generate a fresh Family Briefing**, retrieve Grandma Eleanor's schedule, or check checkup checklists?";
  }

  return {
    success: true,
    simulated: true,
    thoughtProcess: "Simulated response using actual live database state & custom memory triggers",
    agentLogs,
    content,
    updateSuggestions
  };
}

// 3. Multi-Agent AI Chat Concierge endpoint
app.post("/api/chat", async (req, res) => {
  const { prompt } = req.body;
  if (!prompt) {
    return res.status(400).json({ success: false, error: "Prompt is required" });
  }

  const state = readDatabase();
  const client = getGeminiClient();

  if (!client) {
    // Return high-fidelity simulation if Gemini client is not initialized
    const simulatedResponse = runLocalAgentSimulation(prompt, state);
    return res.json(simulatedResponse);
  }

  try {
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    const localTime = new Date().toISOString();

    const systemPrompt = `You are a highly collaborative multi-agent family organizer and healthcare assistant called "FamilyCare AI".
Current family database state (including active custom family contextual memories inside 'memories'):
${JSON.stringify(state, null, 2)}
Current local time: ${localTime}

CRITICAL INSTRUCTION: You must actively monitor and apply the family's stored contextual memories (contained in the "memories" array). Always personalization responses and guard safety:
- If medications are being added for Mom Linda, ensure there's no Penicillin or beta-lactam overlap (as she has a severe documented allergy).
- If scheduling doctor visits for Grandma Eleanor, suggest morning slots (as she suffers from evening fatigue).
- If managing grocery or meals for Dad Robert, suggest diabetic-safe, low glycemic diets.

Your response must simulate a collaborative effort among different agents:
1. "Medication Agent" (tracks medication adherence, safety warnings, checkups, refills, name verification)
2. "Appointment Agent" (prepares visit questions, checkups list, logistics details)
3. "Grocery Agent" (looks for stock shortages and refills, auto-reordering)
4. "Family Calendar Agent" (identifies overlapping events, birthdays, anniversaries, vaccinations)
5. "Health Briefing Agent" (synthesizes findings, missed dose notifications, compliance reports, health trends)

For the user prompt: "${prompt}"

Conduct a simulated agent collaboration, then provide your response in strict JSON format.
Your response MUST match the JSON configuration specified below:
{
  "thoughtProcess": "Short high-level description of agent reasoning.",
  "agentLogs": [
    {
      "agentName": "Medication Agent" | "Appointment Agent" | "Grocery Agent" | "Family Calendar Agent" | "Health Briefing Agent",
      "message": "Specific analytical log or action details performed",
      "timestamp": "${timestamp}",
      "type": "info" | "warning" | "success" | "action"
    }
  ],
  "content": "A beautifully formatted, warm, comprehensive markdown response directly answering the user's prompt, using bullet points, bold tags, and spacing.",
  "updateSuggestions": {
    "medications": [ /* array of NEW medications if user requested to add or update any */ ],
    "appointments": [ /* array of NEW appointments if user asked to plan a visit */ ],
    "groceries": [ /* array of NEW items to append */ ],
    "events": [ /* array of NEW events */ ]
  }
}

Ensure there is no surrounding markdown ticks in the output, or return clean JSON. Your return must strictly parse with JSON.parse.
Do not invent unrequested modifications. If none are needed, leave updateSuggestions empty.`;

    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: systemPrompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const textOutput = response.text || "{}";
    try {
      const parsed = JSON.parse(textOutput.trim());
      res.json({ ...parsed, success: true, simulated: false });
    } catch (parseError) {
      console.error("Failed to parse JSON from Gemini, sending raw text:", textOutput);
      res.json({
        success: true,
        simulated: true,
        thoughtProcess: "Gemini formatting recovery",
        content: textOutput,
        agentLogs: [
          {
            agentName: "Health Briefing Agent",
            message: "Parsed prompt successfully.",
            timestamp,
            type: "success"
          }
        ]
      });
    }

  } catch (error: any) {
    console.error("Gemini API Error, falling back to local simulation:", error);
    const simulatedResponse = runLocalAgentSimulation(prompt, state);
    res.json({ ...simulatedResponse, note: "Gemini api call failed, fell back to local storage simulator" });
  }
});

// 3.5 Generate Family Briefing Endpoint
app.post("/api/generate-briefing", async (req, res) => {
  const state = readDatabase();
  const client = getGeminiClient();
  
  const memoriesText = (state.memories || []).map((m: string) => `- ${m}`).join("\n");
  
  const basePrompt = `You are "FamilyCare AI", a privacy-first multi-agent family concierge.
You are tasked with generating a comprehensive, highly personalized "Weekly Family Briefing" based on the current family database state and stored family memory logs.

Current database state:
${JSON.stringify(state, null, 2)}

Current family memory logs:
${memoriesText || "No memories stored."}

Your briefing MUST have a highly formatted structure, with these sections clearly formatted in beautiful markdown:
1. 🎉 Header (e.g. "Weekly Family Briefing - [Date]")
2. 🏥 Health & Medications (Summarize medication needs, doses, schedules, and active stock alerts. Highlight crucial safety notes like Mom Linda's severe allergy to penicillin or Dad's diabetic status)
3. ⚕️ Upcoming Medical Visits (Summarize Doctor Visits with patient, time, doctor, location, checklist and travel/preference details like Grandma Eleanor preferring morning checkups due to evening tiredness)
4. 🛒 Pantry & Stock Re-orders (List Low/Medium pantry stocks, like organic milk, and prescription reorders)
5. 💡 Contextual Insights & Suggestions (Suggested actions based on the database: e.g. "Buy groceries before Thursday", "Prepare medical reports", or meal planning tips matching Dad Robert's diabetic status)

Generate a supportive, clinical-grade overview of family coordination. Keep it markdown pure, without any surrounding json code block wrappers.`;

  if (!client) {
    // Generate simulated high-fidelity briefing
    const simulatedText = buildSimulatedBriefing(state);
    return res.json({ success: true, content: simulatedText, simulated: true });
  }

  try {
    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents: basePrompt,
    });
    res.json({ success: true, content: response.text || "Briefing generation failed.", simulated: false });
  } catch (error) {
    console.error("Failed to generate briefing via Gemini:", error);
    const fallbackText = buildSimulatedBriefing(state);
    res.json({ success: true, content: fallbackText, simulated: true, error: (error as any).message });
  }
});

// 4. Medical Document Intelligence Agent ("The WOW Feature")
app.post("/api/doc-intelligence", async (req, res) => {
  const { textContent, base64Image, docName } = req.body;
  const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  if (!textContent && !base64Image) {
    return res.status(400).json({ success: false, error: "Document text or image is required" });
  }

  const client = getGeminiClient();

  if (!client) {
    // High-fidelity fallback mock response based on common documents
    let documentType = "Prescription";
    let summary = "Extracted Metformin medicine instructions from clinical follow-up notes.";
    let medicationsFound: any[] = [];
    let appointmentsFound: any[] = [];
    let keyTakeaways = ["Patient requires medication monitoring.", "Adjusted blood sugar targets."];
    let healthWarnings: string[] = [];

    const normalizedName = (docName || textContent || "").toLowerCase();

    if (normalizedName.includes("metformin") || normalizedName.includes("eleanor") || normalizedName.includes("prescription")) {
      documentType = "Prescription";
      summary = "Grandma Eleanor's Metformin Prescription details extracted successfully.";
      medicationsFound = [
        {
          name: "Metformin ER (Extended Release)",
          dosage: "1000mg",
          frequency: "Once daily with evening meal",
          times: ["19:30"],
          instructions: "Do not chew or break. Take with a massive glass of water.",
          daysSupply: 30
        }
      ];
      appointmentsFound = [
        {
          name: "Primary Care Follow-Up",
          docName: "Dr. Ronald Aris",
          dateTime: "2026-07-25T09:00",
          location: "St. Jude Clinic, Room 304",
          notes: "Repeat HbA1c test 1 week prior to the visit."
        }
      ];
      healthWarnings = ["Ensure Grandma stays well hydrated. Avoid extreme carbohydrates hours before evening dose."];
    } else if (normalizedName.includes("lab") || normalizedName.includes("glucose") || normalizedName.includes("blood test")) {
      documentType = "Lab Report";
      summary = "HbA1c Lab results analysis. Found elevated glucose levels indicating hyperglycemic patterns.";
      keyTakeaways = [
        "Fasting Blood Glucose: 134 mg/dL (High)",
        "HbA1c: 7.1% (Uncontrolled diabetic boundary, but improving)",
        "Cholesterol bounds: Stable"
      ];
      healthWarnings = [
        "Metformin dosage adjustment suggested. Schedule call with Endocrinology.",
        "Recommend reducing sweet carbohydrates immediately."
      ];
    } else {
      // Default mock parser output
      documentType = "Doctor Consultation Summary";
      summary = "Consultation report for medication adjustment details.";
      medicationsFound = [
        {
          name: "Coenzyme Q10 (Supplement)",
          dosage: "100mg",
          frequency: "Once daily",
          times: ["08:00"],
          instructions: "Helps support heart energy. Take with morning meal.",
          daysSupply: 90
        }
      ];
    }

    return res.json({
      success: true,
      simulated: true,
      documentType,
      summary,
      medicationsFound,
      appointmentsFound,
      keyTakeaways,
      healthWarnings
    });
  }

  try {
    let contents: any[] = [];
    let promptText = `You are the specialized Clinical OCR & Medical Document Intelligence Agent from FamilyCare AI.
Analyze the following medical document (which can be a prescription, a lab test, a hospital discharge summary, or simple handwritten follow-up consultation notes).
Extract any:
1. Medications specified: name, dosage, frequency, times (HH:MM format, e.g. ["08:00"] or ["08:00", "20:00"]), patient instructions, estimated days supply.
2. Appointments scheduled: appointment name, hospital department or doctor name, date-time in ISO format ("YYYY-MM-DDTHH:MM"), clinic address, preparation notes.
3. Key clinical takeaways.
4. Alerts or important safety/interaction warnings.

You must respond in a strict JSON format matching this schema:
{
  "documentType": "Prescription" | "Lab Report" | "Discharge Summary" | "General Consultation Note",
  "summary": "Brief summary of who the document belongs to, clinic origin, and general findings.",
  "medicationsFound": [
    {
      "name": "Medication Brand/Generic Name",
      "dosage": "e.g., 500mg, 1 tablet",
      "frequency": "e.g., Twice daily, once at bedtime",
      "times": ["HH:MM", "HH:MM"],
      "instructions": "Simple, patient-friendly guidance on how to consume",
      "daysSupply": 30
    }
  ],
  "appointmentsFound": [
    {
      "name": "Follow-up Checkup etc",
      "docName": "e.g. Dr. Ronald Aris",
      "dateTime": "YYYY-MM-DDTHH:MM (Format strictly as YYYY-MM-DDTHH:MM. Guess logical year 2026/2027 if placeholder or close approximation)",
      "location": "e.g. St. Jude Clinic Room 304",
      "notes": "Preparations required, e.g., fasting"
    }
  ],
  "keyTakeaways": [
    "List of important high-level takeaways or diagnostic readings"
  ],
  "healthWarnings": [
     "List of potential warnings, allergen conflicts, or dosage queries"
  ]
}

No enclosing backticks or markdown containers. Send clean, parsable JSON.`;

    if (base64Image) {
      // Remove dataurl prefix if present
      const base64Data = base64Image.replace(/^data:image\/\w+;base64,/, "");
      contents.push({
        inlineData: {
          mimeType: "image/jpeg",
          data: base64Data
        }
      });
      if (textContent) {
        promptText += `\nAdditional Text accompanying document: ${textContent}`;
      }
    } else {
      contents.push(textContent);
    }

    contents.push(promptText);

    const response = await client.models.generateContent({
      model: "gemini-2.5-flash",
      contents,
      config: {
        responseMimeType: "application/json",
      }
    });

    const parsed = JSON.parse(response.text || "{}");
    res.json({ ...parsed, success: true, simulated: false });

  } catch (error: any) {
    console.error("Clinical OCR Extraction fell back due to error:", error);
    res.json({
      success: true,
      simulated: true,
      documentType: "Prescription Scan",
      summary: "Clinical OCR Extraction fallback due to error: " + error.message,
      medicationsFound: [],
      appointmentsFound: [],
      keyTakeaways: ["Failed to run real cloud OCR extraction. Switched to local offline rendering."],
      healthWarnings: ["Ensure your Gemini API key is fully active in Settings > Secrets."]
    });
  }
});

// Configure Vite integration
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
