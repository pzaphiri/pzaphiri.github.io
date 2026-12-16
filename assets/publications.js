// Publications page: filters the list as the visitor types. Without JavaScript the full list is shown.
(function () {
  var form = document.querySelector(".find"), q = form.querySelector("input"), count = document.getElementById("count");
  var plain = function (s) { return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[’‘]/g, "'"); };
  var years = [].map.call(document.querySelectorAll(".year"), function (y) {
    var label = y.querySelector("h3").textContent;
    return { el: y, items: [].map.call(y.querySelectorAll("li"), function (li) { return { el: li, text: plain(label + " " + li.textContent) }; }) };
  });
  var kinds = document.querySelectorAll(".kind");
  function run() {
    var words = plain(q.value).split(/\s+/).filter(Boolean), n = 0;
    years.forEach(function (y) {
      var shown = 0;
      y.items.forEach(function (i) {
        var ok = words.every(function (w) { return i.text.indexOf(w) > -1; });
        i.el.hidden = !ok; if (ok) shown++;
      });
      y.el.hidden = !shown; n += shown;
    });
    kinds.forEach(function (k) { k.hidden = !k.querySelector(".year:not([hidden])"); });
    count.textContent = !words.length ? "" : n ? n + (n === 1 ? " publication found" : " publications found") : "No publications match. Try fewer words or an author’s surname.";
  }
  form.hidden = false;
  q.addEventListener("input", run);
  form.addEventListener("submit", function (e) { e.preventDefault(); });
  if (q.value) run();
})();
