console.log("userChrome works");

window.addEventListener("keydown", function(e) {
  let focused = document.activeElement;
  if (focused && (focused.localName === "input" || 
                  focused.localName === "textarea" ||
                  focused.id === "urlbar-input")) return;

  if (e.altKey && !e.ctrlKey && !e.shiftKey && e.code === "Digit1") {
    e.preventDefault(); doTranslate();
  }
  if (e.ctrlKey && e.shiftKey && !e.altKey && e.code === "KeyF") {
    e.preventDefault(); doSearch();
  }
  if (e.ctrlKey && e.altKey && e.shiftKey && e.code === "KeyC") {
    e.preventDefault(); doCopyHighlight();
  }
}, true);

function getSelectedText(callback) {
  let mm = gBrowser.selectedBrowser.messageManager;
  mm.addMessageListener("userChrome:selectedText", function h(msg) {
    mm.removeMessageListener("userChrome:selectedText", h);
    callback(msg.data.text || "");
  });
  mm.loadFrameScript("data:,(" + function() {
    sendAsyncMessage("userChrome:selectedText", {
      text: content.getSelection().toString().trim()
    });
  }.toString() + ")()", false);
}

function doSearch() {
  getSelectedText(function(text) {
    if (!text) return;
    try {
      let url = Services.search.defaultEngine
                        .getSubmission(text, null, "contextmenu").uri.spec;
      openTrustedLinkIn(url, "tab");
    } catch(ex) { console.error("doSearch:", ex); }
  });
}

function doCopyHighlight() {
  getSelectedText(function(text) {
    if (!text) return;
    try {
      let url  = gBrowser.selectedBrowser.currentURI.spec;
      let link = url + "#:~:text=" + encodeURIComponent(text.slice(0, 150));
      Cc["@mozilla.org/widget/clipboardhelper;1"]
        .getService(Ci.nsIClipboardHelper).copyString(link);
    } catch(ex) { console.error("doCopyHighlight:", ex); }
  });
}

async function doTranslate() {
  let browser = gBrowser.selectedBrowser;
  let wgp = browser.browsingContext.currentWindowGlobal;
  let actor = wgp.getActor("Translations");

  let text = await new Promise(resolve => getSelectedText(resolve));
  if (!text) return;

  let sourceLanguage = "en";
  try {
    let id = await actor.queryIdentifyLanguage();
    if (id && id.confident) sourceLanguage = id.language;
  } catch(ex) {}

  let targetLanguage = "uk";
  try {
    let langs = Services.prefs.getStringPref(
      "browser.translations.mostRecentTargetLanguages", "uk");
    let parts = langs.split(",").map(s => s.trim()).filter(Boolean);
    targetLanguage = parts.find(l => l !== sourceLanguage) || "uk";
  } catch(ex) {}

  let bRect = browser.getBoundingClientRect();
  let screenX = window.screenX + Math.round(bRect.left + bRect.width  / 2);
  let screenY = window.screenY + Math.round(bRect.top  + bRect.height / 2);

  await new Promise(resolve => {
    let mm = browser.messageManager;
    mm.addMessageListener("userChrome:selectionCoords", function h(msg) {
      mm.removeMessageListener("userChrome:selectionCoords", h);
      if (msg.data.hasSelection) {
        screenX = window.screenX + Math.round(bRect.left + msg.data.x);
        screenY = window.screenY + Math.round(bRect.top  + msg.data.y);
      }
      resolve();
    });
    mm.loadFrameScript("data:,(" + function() {
      let sel = content.getSelection();
      if (!sel || sel.isCollapsed) {
        sendAsyncMessage("userChrome:selectionCoords", { hasSelection: false });
        return;
      }
      let r = sel.getRangeAt(0).getBoundingClientRect();
      sendAsyncMessage("userChrome:selectionCoords", {
        hasSelection: true,
        x: r.left + r.width / 2,
        y: r.top  + r.height,
      });
    }.toString() + ")()", false);
  });

  let fakeEvent = new MouseEvent("contextmenu", {
    bubbles: true, cancelable: true, view: window, button: 2,
    screenX, screenY,
    clientX: screenX - window.screenX,
    clientY: screenY - window.screenY,
  });

  try {
    await SelectTranslationsPanel.open(
      fakeEvent, screenX, screenY, text, true,
      Promise.resolve({ sourceLanguage, targetLanguage }),
      true
    );
  } catch(ex) { console.error("doTranslate:", ex.message); }
}