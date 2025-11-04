const btn = document.querySelector('.changeColorBtn');
const colorGrid = document.querySelector('.colorGrid');
const colorValue = document.querySelector('.colorValue');

btn.addEventListener('click', async () => {
  try {
    console.log("🟢 Button clicked");

    const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
    console.log("🟢 Current tab:", tab);

    if (!tab || !tab.id || !tab.url) {
      alert("No valid tab found.");
      return;
    }

    if (
      tab.url.startsWith("chrome://") ||
      tab.url.startsWith("edge://") ||
      tab.url.startsWith("about:") ||
      tab.url.startsWith("chrome-extension://")
    ) {
      alert("❌ Cannot run on this page.");
      return;
    }

    const results = await chrome.scripting.executeScript({
      target: { tabId: tab.id },
      func: async () => {
        console.log("🧩 Running EyeDropper in page context...");
        try {
          const eyeDropper = new EyeDropper();
          const result = await eyeDropper.open();
          return result;
        } catch (err) {
          console.error("❌ EyeDropper failed:", err);
          return null;
        }
      }
    });

    console.log("🟢 Script injection results:", results);

    const [{ result }] = results;
    if (result && result.sRGBHex) {
      const color = result.sRGBHex;
      colorGrid.style.backgroundColor = color;
      colorValue.textContent = color;

      try {
        await navigator.clipboard.writeText(color);
        console.log("✅ Copied color:", color);
      } catch (err) {
        console.error("Clipboard error:", err);
      }
    } else {
      console.warn("⚠️ No color result returned.");
    }

  } catch (err) {
    console.error("❌ Popup main error:", err);
  }
});
