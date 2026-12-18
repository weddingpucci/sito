// "Esplora il Tigullio": the Canalis video pops up.
// - a "breaking news" toast slides in the first time the section is reached
// - the TV, the button and the toast open the video in a modal
(function () {
  const modal = document.getElementById("esp-modal");
  const toast = document.getElementById("esp-toast");
  const section = document.getElementById("esplora");
  if (!modal || !section) return;
  const iframe = modal.querySelector("iframe");
  let lastFocus = null;

  function open() {
    hideToast();
    lastFocus = document.activeElement;
    // YouTube refuses to play inside pages opened from disk (file://, "Error 153"):
    // there we show a poster that opens the video on YouTube; online it plays in place.
    if (location.protocol === "file:") modal.classList.add("esp-offline");
    else iframe.src = iframe.dataset.src;     // load (and autoplay) only when opened
    modal.hidden = false;
    document.body.classList.add("esp-noscroll");
    modal.querySelector(".esp-modal-x").focus();
  }
  function close() {
    modal.hidden = true;
    iframe.src = "about:blank";               // stop the video
    document.body.classList.remove("esp-noscroll");
    if (lastFocus) lastFocus.focus();
  }
  function hideToast() {
    if (!toast) return;
    toast.classList.remove("show");
    setTimeout(() => { toast.hidden = true; }, 500);
  }

  document.querySelectorAll("[data-esp-video]").forEach(b => b.addEventListener("click", open));
  modal.querySelector(".esp-modal-x").addEventListener("click", close);
  modal.addEventListener("click", e => { if (e.target === modal) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && !modal.hidden) close(); });

  // toast: once per visit, when the section comes into view
  if (toast && "IntersectionObserver" in window) {
    toast.querySelector(".esp-toast-x").addEventListener("click", hideToast);
    let seen = false;
    try { seen = sessionStorage.getItem("esp-toast") === "1"; } catch (e) {}
    if (!seen) {
      const io = new IntersectionObserver(es => {
        if (!es.some(e => e.isIntersecting)) return;
        io.disconnect();
        try { sessionStorage.setItem("esp-toast", "1"); } catch (e) {}
        setTimeout(() => {
          toast.hidden = false;
          requestAnimationFrame(() => requestAnimationFrame(() => toast.classList.add("show")));
          setTimeout(hideToast, 12000);
        }, 900);
      }, { threshold: 0.4 });
      io.observe(section.querySelector(".esp-scandal") || section);
    }
  }
})();

// "Da vedere": click a spot on the map, its description appears in the side panel.
(function () {
  const pins = [...document.querySelectorAll(".esp-pin")];
  const panel = document.querySelector(".esp-panel");
  if (!pins.length || !panel) return;
  const hint = panel.querySelector(".esp-panel-hint");
  const places = [...panel.querySelectorAll(".esp-place")];

  function show(id, fromUser) {
    pins.forEach(p => p.classList.toggle("active", p.dataset.place === id));
    places.forEach(a => { a.hidden = a.dataset.place !== id; });
    if (hint) hint.hidden = true;
    // on phones the panel sits under the map: bring it into view
    if (fromUser && window.matchMedia("(max-width: 860px)").matches) {
      panel.scrollIntoView({ behavior: "smooth", block: "start" });
    }
  }
  // phones: start the scrollable map in the middle of the gulf
  const wrap = document.querySelector(".esp-map-wrap");
  if (wrap && wrap.scrollWidth > wrap.clientWidth) wrap.scrollLeft = (wrap.scrollWidth - wrap.clientWidth) * 0.45;
  pins.forEach(p => {
    p.addEventListener("click", () => show(p.dataset.place, true));
    p.addEventListener("keydown", e => {
      if (e.key === "Enter" || e.key === " ") { e.preventDefault(); show(p.dataset.place, true); }
    });
  });
})();
