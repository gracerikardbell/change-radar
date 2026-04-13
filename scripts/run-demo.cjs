const puppeteer = require('puppeteer');

async function runDemo() {
  console.log('Starting Change Radar demo...');
  
  const browser = await puppeteer.launch({ 
    headless: false,
    defaultViewport: null,
    args: [
      '--window-size=1280,800',
      '--window-position=60,60'
    ]
  });
  
  const page = await browser.newPage();
  await page.setViewport({ width: 1260, height: 750 });
  
  // ========== PART 1: PRODUCT OVERVIEW ==========
  console.log('Part 1: Product Overview');
  
  // Scene 1: Dashboard overview (0-10s)
  console.log('Scene 1: Dashboard overview');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
  
  // Set page title for FFmpeg window capture
  await page.evaluate(() => {
    document.title = 'Change Radar';
  });
  
  await page.waitForSelector('.apexcharts-heatmap-rect', { timeout: 10000 }).catch(() => {});
  await sleep(4000);
  
  // Scene 2: Summary cards (10-18s)
  console.log('Scene 2: Summary cards');
  await sleep(4000);
  
  // Scene 3: Heatmap focus (18-28s)
  console.log('Scene 3: Heatmap visualization');
  await page.evaluate(() => {
    const heatmap = document.querySelector('#heatmap');
    if (heatmap) {
      heatmap.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
  await sleep(5000);
  
  // Hover over some heatmap cells
  const heatmapCells = await page.$$('.apexcharts-heatmap-rect');
  if (heatmapCells.length > 0) {
    for (let i = 0; i < Math.min(4, heatmapCells.length); i++) {
      await heatmapCells[i * 4].hover();
      await sleep(600);
    }
  }
  await sleep(2000);
  
  // Scene 4: Portfolio list (28-38s)
  console.log('Scene 4: Portfolio and conflicts');
  await page.evaluate(() => {
    window.scrollTo({ top: 700, behavior: 'smooth' });
  });
  await sleep(5000);
  
  // Show conflicts panel
  await page.evaluate(() => {
    window.scrollTo({ top: 1000, behavior: 'smooth' });
  });
  await sleep(5000);

  // ========== PART 2: SUBMIT NEW INITIATIVE ==========
  console.log('Part 2: Submit ARTC COSCI Initiative');
  
  // Scroll back to top
  await page.evaluate(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  await sleep(2000);
  
  // Fill in Initiative Name
  console.log('Filling initiative name...');
  const nameInput = await page.$('input[placeholder*="Initiative"]');
  if (nameInput) {
    await nameInput.click();
    await sleep(300);
    await page.keyboard.type('ARTC COSCI', { delay: 60 });
  }
  await sleep(800);
  
  // Fill in Business Unit
  console.log('Filling business unit...');
  const unitInput = await page.$('input[placeholder*="unit"]');
  if (unitInput) {
    await unitInput.click();
    await sleep(300);
    await page.keyboard.type('people-ops', { delay: 60 });
  }
  await sleep(800);
  
  // Fill in People Affected
  console.log('Filling people affected...');
  const peopleInput = await page.$('input[type="number"]');
  if (peopleInput) {
    await peopleInput.click();
    await peopleInput.evaluate(el => el.value = '');
    await page.keyboard.type('50', { delay: 80 });
  }
  await sleep(800);
  
  // Select Stage - Planning
  console.log('Selecting stage...');
  const stageSelect = await page.$('select');
  if (stageSelect) {
    await stageSelect.select('Planning');
  }
  await sleep(800);
  
  // Set Start Date - 16/06/2026
  console.log('Setting dates...');
  const dateInputs = await page.$$('input[type="date"]');
  if (dateInputs.length >= 2) {
    await dateInputs[0].click();
    await page.keyboard.type('2026-06-16');
    await sleep(500);
    await dateInputs[1].click();
    await page.keyboard.type('2026-08-16');
  }
  await sleep(1000);
  
  // Select Teams - people-ops, operations, legal
  console.log('Selecting impacted teams...');
  await page.evaluate(() => {
    const labels = document.querySelectorAll('label');
    labels.forEach(label => {
      const text = label.textContent.toLowerCase();
      if (text.includes('people') || text.includes('operations') || text.includes('legal')) {
        const checkbox = label.querySelector('input[type="checkbox"]');
        if (checkbox && !checkbox.checked) {
          checkbox.click();
        }
      }
    });
  });
  await sleep(2000);
  
  // Submit the initiative
  console.log('Submitting initiative...');
  const submitBtn = await page.$('button[type="submit"]');
  if (submitBtn) {
    await submitBtn.click();
  }
  await sleep(4000);
  
  // Show updated heatmap
  console.log('Showing updated heatmap...');
  await page.evaluate(() => {
    const heatmap = document.querySelector('#heatmap');
    if (heatmap) {
      heatmap.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
  await sleep(5000);

  // ========== PART 3: SIMULATE TIMING ==========
  console.log('Part 3: Simulate Timing Demonstration');
  
  // Scroll to simulate timing section
  await page.evaluate(() => {
    window.scrollTo({ top: 600, behavior: 'smooth' });
  });
  await sleep(2000);
  
  // Find and interact with simulate timing controls
  console.log('Using simulate timing...');
  
  // Select an initiative from dropdown
  const simSelect = await page.$('select[id*="sim"], select:nth-of-type(2)');
  if (simSelect) {
    await simSelect.click();
    await sleep(500);
    // Select an option
    await page.keyboard.press('ArrowDown');
    await page.keyboard.press('Enter');
    await sleep(1000);
  }
  
  // Find simulate date inputs
  const simDateInputs = await page.evaluate(() => {
    const inputs = Array.from(document.querySelectorAll('input[type="date"]'));
    // Find inputs in the simulate section (usually after the first two)
    return inputs.length;
  });
  
  console.log('Setting simulation dates...');
  const allDateInputs = await page.$$('input[type="date"]');
  if (allDateInputs.length >= 4) {
    // Sim start date
    await allDateInputs[2].click();
    await page.keyboard.type('2026-09-01');
    await sleep(500);
    // Sim end date
    await allDateInputs[3].click();
    await page.keyboard.type('2026-11-01');
    await sleep(1000);
  }
  
  // Click Simulate button
  console.log('Running simulation...');
  const simulateBtn = await page.evaluateHandle(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    return buttons.find(b => b.textContent.toLowerCase().includes('simulate'));
  });
  if (simulateBtn) {
    await simulateBtn.click();
  }
  await sleep(4000);
  
  // Show the simulation result on heatmap
  console.log('Showing simulation results...');
  await page.evaluate(() => {
    const heatmap = document.querySelector('#heatmap');
    if (heatmap) {
      heatmap.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });
  await sleep(5000);
  
  // Reset simulation
  console.log('Resetting simulation...');
  const resetBtn = await page.evaluateHandle(() => {
    const buttons = Array.from(document.querySelectorAll('button'));
    return buttons.find(b => b.textContent.toLowerCase().includes('reset'));
  });
  if (resetBtn) {
    await resetBtn.click();
  }
  await sleep(3000);
  
  // Final view of dashboard
  console.log('Final dashboard view...');
  await page.evaluate(() => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  await sleep(4000);
  
  console.log('Demo complete!');
  await browser.close();
}

function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

runDemo().catch(console.error);
