const puppeteer = require("puppeteer");

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// Add annotation overlay to page - using TEAL instead of blue
async function showAnnotation(page, text, position = "center", duration = 3000) {
  await page.evaluate((text, position) => {
    // Remove any existing annotation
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

    // Add animation keyframes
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

// Highlight an element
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

// Draw arrow/pointer to element - using TEAL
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
  console.log("🎬 Starting annotated demo...");
  
  const browser = await puppeteer.launch({
    headless: false,
    defaultViewport: null,
    args: ["--start-maximized", "--window-size=1920,1080"]
  });

  const page = await browser.newPage();
  await page.goto("http://localhost:3000", { waitUntil: "networkidle2" });
  await sleep(800);

  // ===== SCENE 1: Title & Problem Statement =====
  await showAnnotation(page, "🎯 Change Radar<br><small style='font-size: 0.7em; opacity: 0.9;'>AI-Powered Change Orchestration</small>", "center", 2500);

  await showAnnotation(page, "Organisations struggle to coordinate<br>multiple change initiatives happening simultaneously", "center", 2500);

  // ===== SCENE 1b: Solution Overview =====
  await showAnnotation(page, "<strong>Change Radar</strong> visualises change load across teams<br>and uses AI to recommend optimal timing for new initiatives", "center", 3000);

  // ===== SCENE 2: Explain the Heatmap =====
  await showAnnotation(page, "📊 <strong>Change Heatmap</strong><br>Visualise change load per team across time", "top", 3000);
  
  await pointToElement(page, "#heatmap-container", "Teams × Months", "left");
  await sleep(1200);
  await clearPointer(page, "#heatmap-container");

  await showAnnotation(page, "🚦 Traffic Light System<br><span style='color: #22c55e;'>■ Green = Safe</span> • <span style='color: #f59e0b;'>■ Amber = Busy</span> • <span style='color: #ef4444;'>■ Red = Overloaded</span>", "top", 2200);

  // ===== SCENE 3: Submit Initiative =====
  await page.evaluate(() => {
    const submitSection = document.querySelector("#submit-initiative-section");
    if (submitSection) submitSection.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  await sleep(600);
  
  await showAnnotation(page, "📝 <strong>Submit Initiative</strong><br>Natural language or document upload — AI extracts the details", "top", 3000);

  // ===== SCENE 4: Portfolio List =====
  await page.evaluate(() => {
    const table = document.querySelector("table");
    if (table) table.scrollIntoView({ behavior: "smooth", block: "center" });
  });
  await sleep(500);
  
  await showAnnotation(page, "📋 <strong>Portfolio</strong><br>Track all active initiatives across the organisation", "top", 2200);

  // ===== SCENE 5: Simulate Timing =====
  await page.evaluate(() => {
    const simSection = document.evaluate(
      "//h2[contains(text(), 'Simulate')]",
      document, null, XPathResult.FIRST_ORDERED_NODE_TYPE, null
    ).singleNodeValue;
    if (simSection) simSection.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  await sleep(600);

  await showAnnotation(page, "💡 <strong>Simulate Timing</strong><br>Test different rollout dates before committing", "top", 2500);

  // Select initiative and dates
  await page.select("#simulationInitiative", "11");
  await sleep(300);
  await page.evaluate(() => {
    document.querySelector("#simStartDate").value = "2026-08-01";
    document.querySelector("#simEndDate").value = "2026-10-31";
    document.querySelector("#simStartDate").dispatchEvent(new Event("input", { bubbles: true }));
    document.querySelector("#simEndDate").dispatchEvent(new Event("input", { bubbles: true }));
  });
  await sleep(500);

  await showAnnotation(page, "Select your initiative and proposed dates...<br>But how do you know if this timing works?", "top", 2200);

  // ===== AI SUGGEST - MAIN FEATURE =====
  // Scroll to show AI Suggest button clearly
  await page.evaluate(() => {
    const buttons = document.querySelectorAll("button");
    for (const btn of buttons) {
      if (btn.textContent.includes("AI Suggest")) {
        btn.scrollIntoView({ behavior: "smooth", block: "center" });
        break;
      }
    }
  });
  await sleep(500);
  
  await showAnnotation(page, "🤖 <strong>AI Suggest</strong><br>Analyses your entire change calendar to recommend optimal timing", "top", 2800);
  
  // Point to the AI Suggest button
  await page.evaluate(() => {
    const buttons = document.querySelectorAll("button");
    for (const btn of buttons) {
      if (btn.textContent.includes("AI Suggest")) {
        btn.classList.add("demo-highlight");
        // Add extra visual emphasis
        btn.style.transform = "scale(1.05)";
        btn.style.boxShadow = "0 0 20px rgba(13, 148, 136, 0.6)";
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
        btn.style.transform = "";
        btn.style.boxShadow = "";
        btn.click();
        break;
      }
    }
  });
  
  await sleep(2500); // Wait for AI response

  // ===== SCENE 6: Show AI Timing Analysis Panel =====
  // Scroll to show the AI panel prominently
  await page.evaluate(() => {
    const panel = document.querySelector("#timing-suggestions-panel");
    if (panel) panel.scrollIntoView({ behavior: "smooth", block: "start" });
  });
  await sleep(800);
  
  await showAnnotation(page, "✨ <strong>AI Timing Suggestions</strong><br>Recommended windows based on calendar analysis", "top", 3000);
  
  // Highlight the entire AI panel
  await page.evaluate(() => {
    const panel = document.querySelector("#timing-suggestions-panel");
    if (panel) {
      panel.classList.add("demo-highlight");
      panel.style.boxShadow = "0 0 30px rgba(13, 148, 136, 0.5)";
    }
  });
  await sleep(2000);
  await page.evaluate(() => {
    const panel = document.querySelector("#timing-suggestions-panel");
    if (panel) {
      panel.classList.remove("demo-highlight");
      panel.style.boxShadow = "";
    }
  });

  await showAnnotation(page, "Each suggestion includes:<br><strong>Risk Level</strong> • <strong>Dates</strong> • <strong>Rationale</strong>", "top", 2000);

  // ===== SCENE 7: Apply and simulate =====
  await showAnnotation(page, "Select a timing window to apply it", "top", 2000);
  
  // Highlight the suggestion first
  await page.evaluate(() => {
    const suggestion = document.querySelector("#timing-suggestions-panel .rounded-lg.border");
    if (suggestion) {
      suggestion.classList.add("demo-highlight");
      suggestion.style.transform = "scale(1.02)";
    }
  });
  await sleep(1200);
  
  // Click the suggestion
  await page.evaluate(() => {
    const suggestion = document.querySelector("#timing-suggestions-panel .rounded-lg.border");
    if (suggestion) {
      suggestion.classList.remove("demo-highlight");
      suggestion.style.transform = "";
      suggestion.click();
    }
  });
  await sleep(600);

  // Scroll to Simulate button
  await page.evaluate(() => {
    const buttons = document.querySelectorAll("button");
    for (const btn of buttons) {
      if (btn.textContent.trim() === "Simulate") {
        btn.scrollIntoView({ behavior: "smooth", block: "center" });
        break;
      }
    }
  });
  await sleep(500);
  
  await showAnnotation(page, "<strong>Simulate</strong> to preview the impact on your organisation", "top", 2200);
  
  // Highlight Simulate button with glow
  await page.evaluate(() => {
    const buttons = document.querySelectorAll("button");
    for (const btn of buttons) {
      if (btn.textContent.trim() === "Simulate") {
        btn.classList.add("demo-highlight");
        btn.style.transform = "scale(1.05)";
        btn.style.boxShadow = "0 0 20px rgba(13, 148, 136, 0.6)";
        break;
      }
    }
  });
  await sleep(1200);
  
  // Click Simulate button
  await page.evaluate(() => {
    const buttons = document.querySelectorAll("button");
    for (const btn of buttons) {
      if (btn.textContent.trim() === "Simulate") {
        btn.classList.remove("demo-highlight");
        btn.style.transform = "";
        btn.style.boxShadow = "";
        btn.click();
        break;
      }
    }
  });
  await sleep(1500);

  // ===== SCENE 8: Heatmap update =====
  await page.evaluate(() => window.scrollTo(0, 0));
  await sleep(500);
  
  await showAnnotation(page, "<strong>Heatmap Updates Instantly</strong><br>See the impact on team load across months", "top", 2500);
  
  await pointToElement(page, "#heatmap-container", "Impact visible", "left");
  await sleep(1500);
  await clearPointer(page, "#heatmap-container");

  await showAnnotation(page, "Make data-driven decisions<br>Avoid overload • Prevent change fatigue • Increase success rates", "center", 2500);

  // ===== FINALE =====
  await showAnnotation(page, "🚀 <strong>Change Radar</strong><br>Orchestrate transformation with confidence", "center", 3000);

  console.log("✅ Demo complete!");
  console.log("\n📹 Recording finished");
  
  await sleep(2000);
  await browser.close();
}

runDemo().catch(err => {
  console.error("Demo error:", err.message);
  process.exit(0);
});
