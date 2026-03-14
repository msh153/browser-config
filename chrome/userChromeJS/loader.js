var {Services} = ChromeUtils.import("resource://gre/modules/Services.jsm");

function loadUserChrome() {
  let file = Services.dirsvc.get("UChrm", Ci.nsIFile);
  file.append("userChrome.js");

  if (file.exists()) {
    Services.scriptloader.loadSubScript(
      Services.io.newFileURI(file).spec,
      this,
      "UTF-8"
    );
  }
}

loadUserChrome();