(function () {
  var script = document.currentScript;
  var root = script.getAttribute("data-root") || ".";
  var section = script.getAttribute("data-section") || "";
  var lang = null;
  try {
    lang = window.localStorage.getItem("sxs.lang");
  } catch {
    lang = null;
  }
  if (lang !== "th" && lang !== "en") lang = "th";
  window.location.replace(root + "/" + lang + "/" + section + window.location.hash);
})();
