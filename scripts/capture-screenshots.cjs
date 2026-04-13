const puppeteer = require("puppeteer");
const path = require("path");

const SCREENSHOT_DIR = "C:\\Users\\grace\\OneDrive\\Desktop";

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function captureScreenshots() {
  console.log("Launching browser...");
  const browser = await puppeteer.launch({
    headless: true,
    defaultViewport: { width: 1400, height: 900 }
  });

  const page = await browser.newPage();
  
  console.log("Navigating to Change Radar...");
  await page.goto("http://localhost:3000", { waitUntil: "networkidle2" });
  await sleep(2000);

  // Screenshot 1: Main dashboard - full view
  console.log("Capturing screenshot 1: Dashboard overview...");
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, "screenshot-dashboard.png"),
    fullPage: false
  });

  // Screenshot 2: Scroll down to show heatmap and simulate timing section
  console.log("Capturing screenshot 2: Heatmap with simulate section...");
  await page.evaluate(() => {
    const heatmap = document.getElementById("heatmap");
    if (heatmap) {
      heatmap.scrollIntoView({ block: "start" });
      window.scrollBy(0, -100);
    }
  });
  await sleep(500);
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, "screenshot-heatmap.png"),
    fullPage: false
  });

  // Setup simulation and trigger AI Suggest
  console.log("Setting up simulation view...");
  
  // Select first initiative in simulation dropdown
  await page.select("#simulationInitiative", "11");
  await sleep(300);

  // Set simulation dates using Alpine.js data binding
  await page.evaluate(() => {
    const startInput = document.querySelector("#simStartDate");
    const endInput = document.querySelector("#simEndDate");
    
    // Set values
    startInput.value = "2026-08-01";
    endInput.value = "2026-11-30";
    
    // Dispatch events to trigger Alpine.js binding
    startInput.dispatchEvent(new Event("input", { bubbles: true }));
    endInput.dispatchEvent(new Event("input", { bubbles: true }));
  });
  await sleep(300);

  // Click AI Suggest button
  console.log("Clicking AI Suggest...");
  await page.evaluate(() => {
    const buttons = document.querySelectorAll("button");
    for (const btn of buttons) {
      if (btn.textContent.includes("AI Suggest")) {
        btn.click();
        break;
      }
    }
  });
  await sleep(4000); // Wait for AI response

  // Screenshot 3: AI Timing Suggestions panel - scroll to show it
  console.log("Capturing screenshot 3: AI Timing Suggestions...");
  await page.evaluate(() => {
    const panel = document.querySelector(".bg-violet-50");
    if (panel) {
      panel.scrollIntoView({ block: "center" });
    } else {
      // Fallback - scroll to simulate section
      const simSection = document.evaluate(
        "//h2[contains(text(), 'Simulate')]",
        document,
        null,
        XPathResult.FIRST_ORDERED_NODE_TYPE,
        null
      ).singleNodeValue;
      if (simSection) simSection.scrollIntoView({ block: "start" });
    }
  });
  await sleep(300);
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, "screenshot-ai-suggestions.png"),
    fullPage: false
  });

  // Screenshot 4: Portfolio list with filters - scroll to it
  console.log("Capturing screenshot 4: Portfolio list with filters...");
  await page.evaluate(() => {
    const table = document.querySelector("table");
    if (table) {
      table.scrollIntoView({ block: "start" });
      window.scrollBy(0, -80);
    }
  });
  await sleep(300);
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, "screenshot-portfolio.png"),
    fullPage: false
  });

  // Screenshot 5: Conflicts panel - scroll back to top right area
  console.log("Capturing screenshot 5: Conflicts panel...");
  await page.evaluate(() => {
    window.scrollTo(0, 0);
  });
  await sleep(300);
  await page.screenshot({
    path: path.join(SCREENSHOT_DIR, "screenshot-conflicts.png"),
    fullPage: false
  });

  console.log("\\nScreenshots saved to Desktop:");
  console.log("  - screenshot-dashboard.png");
  console.log("  - screenshot-heatmap.png");
  console.log("  - screenshot-ai-suggestions.png");
  console.log("  - screenshot-portfolio.png");
  console.log("  - screenshot-conflicts.png");

  await browser.close();
  console.log("\\nDone!");
}

captureScreenshots().catch(console.error);
