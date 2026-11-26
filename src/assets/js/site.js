// TMAL site script. Progressive enhancement only: every page works without it.

/* ---------- Mobile menu ---------- */
function initMenu() {
  const toggle = document.querySelector(".menu-toggle");
  const nav = document.getElementById("site-nav");
  if (!toggle || !nav) return;
  const label = toggle.querySelector(".menu-toggle-label");

  const setOpen = (open) => {
    toggle.setAttribute("aria-expanded", String(open));
    nav.classList.toggle("is-open", open);
    if (label) label.textContent = open ? toggle.dataset.labelClose : toggle.dataset.labelOpen;
  };
  toggle.addEventListener("click", () => setOpen(toggle.getAttribute("aria-expanded") !== "true"));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && toggle.getAttribute("aria-expanded") === "true") {
      setOpen(false);
      toggle.focus();
    }
  });
  // Close when resizing up to the desktop layout so the state never gets stuck.
  matchMedia("(min-width: 900px)").addEventListener("change", (e) => e.matches && setOpen(false));
}

/* ---------- Next race (local time) ---------- */
// Next Saturday (or today, if it is Saturday and the race has not finished yet).
export function nextSaturday(now, startUtc, durationMinutes = 120) {
  const d = new Date(now);
  if (startUtc) {
    const [h, m] = startUtc.split(":").map(Number);
    const candidate = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate(), h, m));
    const daysAhead = (6 - candidate.getUTCDay() + 7) % 7;
    candidate.setUTCDate(candidate.getUTCDate() + daysAhead);
    if (candidate.getTime() + durationMinutes * 60000 < d.getTime()) candidate.setUTCDate(candidate.getUTCDate() + 7);
    return candidate;
  }
  const daysAhead = (6 - d.getDay() + 7) % 7;
  const local = new Date(d.getFullYear(), d.getMonth(), d.getDate() + daysAhead);
  return local;
}

function initNextRace() {
  const el = document.querySelector("[data-next-race]");
  if (!el) return;
  const lang = el.dataset.lang === "ar" ? "ar-u-nu-latn" : "en-GB";
  const startUtc = el.dataset.startUtc || null;
  const next = nextSaturday(Date.now(), startUtc);

  const dayEl = el.querySelector("[data-next-day]");
  if (dayEl) dayEl.textContent = new Intl.DateTimeFormat(lang, { weekday: "long", day: "numeric", month: "long" }).format(next);
  if (!startUtc) return;

  const startEl = el.querySelector("[data-next-start]");
  if (startEl) {
    startEl.textContent = new Intl.DateTimeFormat(lang, { hour: "2-digit", minute: "2-digit", timeZoneName: "short" }).format(next);
  }
  const wrap = el.querySelector("[data-countdown-wrap]");
  const out = el.querySelector("[data-countdown]");
  if (!wrap || !out) return;
  const rtf = new Intl.RelativeTimeFormat(lang, { numeric: "auto" });
  const tick = () => {
    const mins = Math.round((next.getTime() - Date.now()) / 60000);
    if (mins <= 0) return void (wrap.hidden = true);
    out.textContent = mins >= 60 * 24 ? rtf.format(Math.round(mins / 1440), "day") : mins >= 60 ? rtf.format(Math.round(mins / 60), "hour") : rtf.format(mins, "minute");
    wrap.hidden = false;
  };
  tick();
  setInterval(tick, 60000);
}

/* ---------- Hero car (one motion, respects preferences and visibility) ---------- */
function initCar() {
  const motion = document.querySelector(".car-motion");
  const svg = motion?.ownerSVGElement;
  if (!motion || !svg) return;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = false;
  let started = false;
  const update = () => {
    const run = visible && !reduce.matches && !document.hidden;
    if (run && !started) { motion.beginElement(); started = true; svg.classList.add("is-running"); }
    if (run) svg.unpauseAnimations(); else svg.pauseAnimations();
  };
  new IntersectionObserver((entries) => { visible = entries[0].isIntersecting; update(); }).observe(svg);
  reduce.addEventListener("change", update);
  document.addEventListener("visibilitychange", update);
  svg.pauseAnimations();
}

initMenu();
initNextRace();
initCar();
