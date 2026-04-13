const puppeteer = require('puppeteer');
const path = require('path');

const screenshotDir = path.join(__dirname, '..', '..', '.specify', 'specs', '001-ai-powered-change', 'screenshots');

async function takeScreenshots() {
  const browser = await puppeteer.launch({ 
    headless: true,
    defaultViewport: { width: 1400, height: 900 }
  });
  
  const page = await browser.newPage();
  
  // 1. Dashboard - full view
  console.log('Capturing dashboard...');
  await page.goto('http://localhost:3000', { waitUntil: 'networkidle0' });
  await page.waitForSelector('.apexcharts-heatmap-rect', { timeout: 10000 }).catch(() => {});
  await new Promise(r => setTimeout(r, 2000)); // Let charts render
  await page.screenshot({ 
    path: path.join(screenshotDir, '01-dashboard.png'),
    fullPage: false
  });
  
  // 2. Full page for portfolio list
  console.log('Capturing full page...');
  await page.screenshot({ 
    path: path.join(screenshotDir, '02-full-page.png'),
    fullPage: true
  });
  
  // 3. Scroll to portfolio list
  console.log('Capturing portfolio list...');
  await page.evaluate(() => window.scrollTo(0, 700));
  await new Promise(r => setTimeout(r, 500));
  await page.screenshot({ 
    path: path.join(screenshotDir, '03-portfolio-list.png'),
    fullPage: false
  });
  
  // 4. Summary cards close-up
  console.log('Capturing summary cards...');
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise(r => setTimeout(r, 300));
  const summarySection = await page.$('div.grid');
  if (summarySection) {
    await summarySection.screenshot({ 
      path: path.join(screenshotDir, '04-summary-cards.png')
    });
  }
  
  await browser.close();
  console.log('Screenshots saved to:', screenshotDir);
}

// Ensure directory exists
const fs = require('fs');
if (!fs.existsSync(screenshotDir)) {
  fs.mkdirSync(screenshotDir, { recursive: true });
}

takeScreenshots().catch(console.error);
