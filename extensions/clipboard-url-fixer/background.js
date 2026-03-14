let lastText = "";

async function checkClipboard() {
  try {
    const text = await navigator.clipboard.readText();

    if (!text || text === lastText) return;

    lastText = text;

    if (text.includes("x.com")) {
      const modified = text.replace(/x\.com/g, "fxtwitter.com");

      await navigator.clipboard.writeText(modified);

      console.log("Clipboard modified:", modified);
    }
  } catch (e) {
    console.log("Clipboard access error", e);
  }
}

setInterval(checkClipboard, 4000);