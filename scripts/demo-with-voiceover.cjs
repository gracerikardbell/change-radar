const puppeteer = require("puppeteer");
const { execSync, spawn } = require("child_process");
const path = require("path");

const VOICEOVER_DIR = path.join(__dirname, "voiceover");

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Play audio file using PowerShell
function playAudio(filename) {
  const filepath = path.join(VOICEOVER_DIR, filename);
  // Use PowerShell to play audio in background
  spawn("powershell", ["-c", `(New-Object Media.SoundPlayer '${filepath}').PlaySync()`], {
    detached: true,
    stdio: "ignore"
  });
}

// Play audio and wait for approximate duration
async function speak(filename, extraWaitMs = 500) {
  const filepath = path.join(VOICEOVER_DIR, filename);
  
  // Start playing audio
  const player = spawn("powershell", ["-c", `(New-Object Media.SoundPlayer '${filepath}').PlaySync()`], {
    stdio: "ignore"
  });
  
  // Wait for audio to finish (estimate based on file or use fixed timing)
  // We'll wait a bit and let it play
  return new Promise((resolve) => {
    player.on("close", () => {
      setTimeout(resolve, extraWaitMs);
    });
  });
}

// Add annotation overlay to page - using TEAL
async function showAnnotation(page, text, position = "center", duration = 3000) {
  await page.evaluate((text, position) => {
    const existing = document.getElementById("demo-annotation");
    if (existing) existing.remove();

    const overlay = document.createElement("div");
    overlay.id = "demo-annotation";
    overlay.style.cssText = `
      position: fixed;
      ${position === "top" ? "top: 80px;" : position === "bottom" ? "bottom: 80px;" : "top: 50%; transform: translateY(-50%);"}
      left: 50%;
      transform: translateX(-50%) ${position === "center" ? "translateY(-50%)" : ""};
      background: linear-gradient(135deg, #0d9488, #0f766e);
      color: white;
      padding: 24px 48px;
      border-radius: 16px;
      font-size: 26px;
      font-weight: 600;
      z-index: 99999;
      text-align: center;
      box-shadow: 0 12px 40px rgba(13, 148, 136, 0.4);
      animation: fadeIn 0.4s ease-out;
      line-height: 1.5;
      max-width: 80%;
    `;
    overlay.innerHTML = text;

    if (!document.getElementById("demo-styles")) {
      const style = document.createElement("style");
      style.id = "demo-styles";
      style.textContent = `
        @keyframes fadeIn { from { opacity: 0; transform: translateX(-50%) translateY(-30px); } to { opacity: 1; transform: translateX(-50%) translateY(-50%); } }
        @keyframes pulse { 0%, 100% { box-shadow: 0 0 0 0 rgba(13, 148, 136, 0.7); } 50% { box-shadow: 0 0 0 20px rgba(13, 148, 136, 0); } }
        .demo-highlight { animation: pulse 1.2s infinite !important; outline: 4px solid #0d9488 !important; outline-offset: 6px !important; border-radius: 8px !important; }
      `;
      document.head.appendChild(style);
    }

    document.body.appendChild(overlay);
  }, text, position);

  await sleep(duration);
  
  await page.evaluate(() => {
    const overlay = document.getElementById("demo-annotation");
    if (overlay) overlay.remove();
  });
}

async function highlightElement(page, selector, duration = 2000) {
  await page.evaluate((selector) => {
    const el = document.querySelector(selector);
    if (el) {
      el.classList.add("demo-highlight");
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    }
  }, selector);
  
  await sleep(duration);
  
  await page.evaluate((selector) => {
    const el = document.querySelector(selector);
    if (el) el.classList.remove("demo-highlight");
  }, selector);
}

async function pointToElement(page, selector, label, direction = "left") {
  await page.evaluate((selector, label, direction) => {
    const el = document.querySelector(selector);
    if (!el) return;
    
    const rect = el.getBoundingClientRect();
    
    const pointer = document.createElement("div");
    pointer.id = "demo-pointer";
    pointer.style.cssText = `
      position: fixed;
      ${direction === "left" ? `left: ${rect.right + 20}px;` : `right: ${window.innerWidth - rect.left + 20}px;`}
      top: ${rect.top + rect.height/2 - 25}px;
      background: linear-gradient(135deg, #0d9488, #0f766e);
      color: white;
      padding: 14px 24px;
      border-radius: 12px;
      font-size: 20px;
      font-weight: 600;
      z-index: 99999;
      display: flex;
      align-items: center;
      gap: 12px;
      box-shadow: 0 8px 24px rgba(13, 148, 136, 0.35);
    `;
    pointer.innerHTML = `${direction === "left" ? "👈" : "👉"} ${label}`;
    
    el.classList.add("demo-highlight");
    document.body.appendChild(pointer);
  }, selector, label, direction);
}

async function clearPointer(page, selector) {
  await page.evaluate((selector) => {
    const pointer = document.getElementById("demo-pointer");
    if (pointer) pointer.remove();
    const el = document.querySelector(selector);
    if (el) el.classList.remove("demo-highlight");
  }, selector);
}

async function runDemo() {
  console.log("🎬 Starting demo with voice-over...");
  
  const browser = await puppeteer.launch({
    headless: false,
    defaultViewport: null,
    args: ["--start-maximized", "--window-size=1920,1080"]
  });

  const page = await browser.newPage();
  await page.goto("http://localhost:3000", { waitUntil: "networkidle2" });
  await sleep(1000);

  // ===== SCENE 1: Title =====
  await showAnnotation(page, "🎯 Change Radar<br><small style='font-size: 0.7em; opacity: 0.9;'>AI-Powered Change Orchestration Engine</small>", "center", 1000);
  await speak("01-intro.mp3", 500);

  // ===== SCENE 2: Problem =====
  await showAnnotation(page, "❓ The Problem: Organisations struggle to coordinate<br>multiple change initiatives happening simultaneously", "center", 1000);
  await speak("02-problem.mp3", 500);

  // ===== SCENE 3: Heatmap =====
  await showAnnotation(page, "📊 The Heatmap shows <strong>Change Load per Team</strong><br><small style='font-size: 0.75em;'>Each cell = number of in-flight change initiatives at any time</small>", "top", 1000);
  await speak("03-heatmap.mp3", 300);
  
  await pointToElement(page, "#heatmap-container", "Teams × Months", "left");
  await sleep(2000);
  await clearPointer(page, "#heatmap-container");

  // ===== SCENE 4: Colours =====
  await showAnnotation(page, "🚦 Colour Coding:<br><span style='color: #22c55e;'>■ Green = Safe (0-3)</span> • <span style='color: #f59e0b;'>■ Amber = Busy (4-6)</span> • <span style='color: #ef4444;'>■ Red = Overloaded (7+)</span>", "top", 1000);
  await speak("04-colours.mp3", 500);

  // ===== SCENE 5: Submit Initiative =====
  await page.evaluate(() => {
    const submitSection = document.querySelector("#submit-initiative-section");
    if (submitSection) submitSection.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  await sleep(800);
  
  await showAnnotation(page, "📝 <strong>Submit Initiative:</strong> Input your change initiatives here", "top", 1000);
  await speak("05-submit.mp3", 300);
  
  // Natural language
  await pointToElement(page, "#submit-initiative-section textarea", "Natural language input", "left");
  await showAnnotation(page, "💬 <strong>Natural Language:</strong> Describe your initiative in plain English<br>AI extracts dates, teams, and scope automatically", "top", 1000);
  await speak("06-natural-language.mp3", 300);
  await clearPointer(page, "#submit-initiative-section textarea");
  
  // Upload
  await showAnnotation(page, "📎 Or <strong>upload documents</strong> (project briefs, change proposals)<br>and let AI extract the details for you!", "top", 1000);
  await speak("07-upload.mp3", 500);
  
  // Highlight form
  await page.evaluate(() => {
    const section = document.querySelector("#submit-initiative-section");
    if (section) section.classList.add("demo-highlight");
  });
  await sleep(1500);
  await page.evaluate(() => {
    const section = document.querySelector("#submit-initiative-section");
    if (section) section.classList.remove("demo-highlight");
  });

  // ===== SCENE 6: Portfolio List =====
  await page.evaluate(() => {
    const table = document.querySelector("table");
    if (table) table.scrollIntoView({ behavior: "smooth", block: "center" });
  });
  await sleep(800);
  
  await showAnnotation(page, "📋 <strong>Portfolio List:</strong> All active initiatives<br><small style='font-size: 0.75em;'>Track what's in flight across the organisation</small>", "top", 1000);
  await speak("08-portfolio.mp3", 500);

  // ===== SCENE 7: Question =====
  await showAnnotation(page, "💡 <strong>Thinking about starting a new change initiative?</strong><br>When should you roll it out to minimise disruption?", "center", 1000);
  await speak("09-question.mp3", 500);

  // ===== SCENE 8: Simulate Timing =====
  await page.evaluate(() => {
    const simSection = document.evaluate(
      "//h2[contains(text(), 'Simulate')]",
      document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null
    ).singleNodeValue;
    if (simSection) simSection.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  await sleep(800);

  await showAnnotation(page, "📋 <strong>Simulate Timing:</strong> Test different rollout dates<br>before committing to your change calendar", "top", 1000);
  await speak("10-simulate.mp3", 300);

  // Select initiative and dates
  await page.select("#simulationInitiative", "11");
  await sleep(400);
  
  await page.evaluate(() => {
    document.querySelector("#simStartDate").value = "2026-08-01";
    document.querySelector("#simEndDate").value = "2026-10-31";
    document.querySelector("#simStartDate").dispatchEvent(new Event("input", { bubbles: true }));
    document.querySelector("#simEndDate").dispatchEvent(new Event("input", { bubbles: true }));
  });
  await sleep(500);

  await showAnnotation(page, "📅 Select your initiative and proposed dates...<br>But how do you know if this timing works?", "top", 1000);
  await speak("11-dates.mp3", 500);

  // ===== SCENE 9: AI Suggest =====
  await showAnnotation(page, "🤖 <strong>AI Suggest</strong> analyses your entire change calendar<br>and recommends optimal timing windows", "top", 1000);
  await speak("12-ai-suggest.mp3", 300);
  
  await page.evaluate(() => {
    const buttons = document.querySelectorAll("button");
    for (const btn of buttons) {
      if (btn.textContent.includes("AI Suggest")) {
        btn.classList.add("demo-highlight");
        break;
      }
    }
  });
  await sleep(1500);
  
  // Click AI Suggest
  await page.evaluate(() => {
    const buttons = document.querySelectorAll("button");
    for (const btn of buttons) {
      if (btn.textContent.includes("AI Suggest")) {
        btn.classList.remove("demo-highlight");
        btn.click();
        break;
      }
    }
  });
  
  await sleep(3500);

  // ===== SCENE 10: Analysis panel =====
  await page.evaluate(() => {
    const panel = document.querySelector("#timing-suggestions-panel");
    if (panel) panel.scrollIntoView({ behavior: "smooth", block: "center" });
  });
  await sleep(500);
  
  await showAnnotation(page, "✨ <strong>AI Timing Analysis</strong> appears<br>with suggested timing windows", "top", 1000);
  await speak("13-analysis.mp3", 300);
  
  await pointToElement(page, "#timing-suggestions-panel", "AI Timing Analysis", "left");
  await sleep(2000);
  await clearPointer(page, "#timing-suggestions-panel");

  // ===== SCENE 11: Suggestions detail =====
  await showAnnotation(page, "📊 Each suggested window shows:<br>• Risk Level (Low/Medium/High)<br>• Dates and rationale for the timing", "top", 1000);
  await speak("14-suggestions.mp3", 500);

  // ===== SCENE 12: Apply suggestion =====
  await showAnnotation(page, "👆 Click any suggested window to apply it<br>Then simulate to see the impact", "top", 1000);
  await speak("15-apply.mp3", 300);
  
  await page.evaluate(() => {
    const suggestion = document.querySelector("#timing-suggestions-panel .rounded-lg.border");
    if (suggestion) suggestion.classList.add("demo-highlight");
  });
  await sleep(1500);
  
  await page.evaluate(() => {
    const suggestion = document.querySelector("#timing-suggestions-panel .rounded-lg.border");
    if (suggestion) {
      suggestion.classList.remove("demo-highlight");
      suggestion.click();
    }
  });
  await sleep(1000);

  // ===== SCENE 13: Simulate button =====
  await showAnnotation(page, "▶️ Hit <strong>Simulate</strong> to preview the impact<br>on the entire organisation", "top", 1000);
  await speak("16-simulate-btn.mp3", 300);
  
  await page.evaluate(() => {
    const buttons = document.querySelectorAll("button");
    for (const btn of buttons) {
      if (btn.textContent.trim() === "Simulate") {
        btn.classList.add("demo-highlight");
        break;
      }
    }
  });
  await sleep(1200);
  
  await page.evaluate(() => {
    const buttons = document.querySelectorAll("button");
    for (const btn of buttons) {
      if (btn.textContent.trim() === "Simulate") {
        btn.classList.remove("demo-highlight");
        btn.click();
        break;
      }
    }
  });
  await sleep(1500);

  // ===== SCENE 14: Heatmap update =====
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(500);
  
  await showAnnotation(page, "📊 <strong>HEATMAP UPDATES INSTANTLY</strong><br><small style='font-size: 0.75em;'>See how the new timing affects team load across months</small>", "top", 1000);
  await speak("17-heatmap-update.mp3", 300);
  
  await pointToElement(page, "#heatmap-container", "Impact visible immediately!", "left");
  await sleep(2500);
  await clearPointer(page, "#heatmap-container");

  // ===== SCENE 15: Benefits =====
  await showAnnotation(page, "🎯 Make data-driven decisions:<br>Avoid overloading teams • Prevent change fatigue • Increase success rates", "center", 1000);
  await speak("18-benefits.mp3", 500);

  // ===== FINALE =====
  await showAnnotation(page, "🚀 <strong>Change Radar</strong><br><small style='font-size: 0.75em;'>Orchestrate transformation with confidence</small>", "center", 1000);
  await speak("19-finale.mp3", 1000);

  console.log("✅ Demo with voice-over complete!");
  
  await sleep(3000);
  await browser.close();
}

runDemo().catch(console.error);
