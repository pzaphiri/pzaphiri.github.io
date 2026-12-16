// Reading options: applies the visitor's saved text size, spacing and colours before the page is drawn.
(function () {
  var root = document.documentElement, KEY = "reading-options", names = ["size", "space", "tone"], saved = {};
  try { saved = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) {}
  function apply() { names.forEach(function (n) { if (saved[n]) root.dataset[n] = saved[n]; else delete root.dataset[n]; }); }
  function store() { try { localStorage.setItem(KEY, JSON.stringify(saved)); } catch (e) {} }
  apply();
  document.addEventListener("DOMContentLoaded", function () {
    var box = document.querySelector(".reading"), form = box.querySelector("form");
    box.hidden = false;
    names.forEach(function (n) { if (saved[n]) form.elements[n].value = saved[n]; });
    form.addEventListener("change", function (e) { saved[e.target.name] = e.target.value; apply(); store(); });
    form.addEventListener("reset", function () { saved = {}; apply(); store(); });
    form.addEventListener("submit", function (e) { e.preventDefault(); });
    document.addEventListener("click", function (e) { if (!box.contains(e.target)) box.open = false; });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && box.open) { box.open = false; box.querySelector("summary").focus(); }
    });
  });
})();
