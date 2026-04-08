const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright-core");

async function main() {
  const workspaceRoot = path.resolve(__dirname, "..", "..");
  const htmlDir = path.join(workspaceRoot, "答辩html");
  const outDir = path.join(__dirname, "out");
  fs.mkdirSync(outDir, { recursive: true });

  const browser = await chromium.launch({
    executablePath: "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    headless: true,
    args: [
      "--no-sandbox",
      "--disable-gpu",
      "--allow-file-access-from-files"
    ]
  });

  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 }
  });
  const page = await context.newPage();

  for (let i = 1; i <= 12; i++) {
    const htmlPath = path.join(htmlDir, `${i}.html`);
    const uri = "file:///" + htmlPath.replace(/\\/g, "/");
    await page.goto(uri, { waitUntil: "networkidle", timeout: 60000 });
    await page.evaluate(() => {
      const old = document.getElementById("__pdf_fix_style__");
      if (old) old.remove();
      const style = document.createElement("style");
      style.id = "__pdf_fix_style__";
      style.textContent = `
        @page { size: 1280px 720px; margin: 0; }
        html, body {
          margin: 0 !important;
          padding: 0 !important;
          width: 1280px !important;
          height: 720px !important;
          overflow: hidden !important;
        }
        .ppt-slide {
          width: 1280px !important;
          height: 720px !important;
          min-height: 720px !important;
          overflow: hidden !important;
        }
      `;
      document.head.appendChild(style);
    });
    const outPdf = path.join(outDir, `${String(i).padStart(2, "0")}.pdf`);
    await page.pdf({
      path: outPdf,
      width: "1280px",
      height: "720px",
      landscape: false,
      printBackground: true,
      margin: { top: "0", right: "0", bottom: "0", left: "0" },
      preferCSSPageSize: true
    });
  }

  await context.close();
  await browser.close();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
