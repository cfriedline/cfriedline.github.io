(() => {
  const root = document.documentElement;
  const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;

  // theme
  try { const t = localStorage.getItem("theme"); if (t) root.dataset.theme = t; } catch {}
  document.querySelector(".theme").addEventListener("click", () => {
    const dark = root.dataset.theme ? root.dataset.theme === "dark" : matchMedia("(prefers-color-scheme: dark)").matches;
    root.dataset.theme = dark ? "light" : "dark";
    try { localStorage.setItem("theme", root.dataset.theme); } catch {}
  });

  // hero name: split into words for the staggered rise
  const h = document.querySelector("[data-split]");
  h.innerHTML = h.textContent.trim().split(/\s+/)
    .map((w, i) => `<span class="w"><span style="--i:${i}">${w}</span></span>`).join(" ");
  requestAnimationFrame(() => requestAnimationFrame(() => document.body.classList.add("is-ready")));

  // rotating roles
  const track = document.querySelector(".roles__track");
  const items = [...track.children];
  track.appendChild(items[0].cloneNode(true));
  let r = 0;
  if (!reduce) setInterval(() => {
    r++;
    track.style.transition = "";
    track.style.transform = `translateY(${-r * 1.6}em)`;
    if (r === items.length) setTimeout(() => {
      track.style.transition = "none"; r = 0; track.style.transform = "translateY(0)";
    }, 850);
  }, 2600);

  // reveal on scroll
  const io = new IntersectionObserver(es => es.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("is-in"); io.unobserve(e.target); }
  }), { rootMargin: "0px 0px -8% 0px" });
  document.querySelectorAll(".reveal").forEach(el => io.observe(el));

  // long roles: show the first few bullets, expand on demand
  const SHOW = 4;
  document.querySelectorAll(".role").forEach(role => {
    const lis = [...role.querySelectorAll(".role__bullets li")];
    if (lis.length <= SHOW + 1) return;
    lis.slice(SHOW).forEach((li, k) => { li.classList.add("is-extra"); li.style.setProperty("--k", k); });
    const b = document.createElement("button");
    b.className = "more"; b.type = "button";
    const label = () => b.textContent = role.classList.contains("is-open") ? "Show less" : `Show ${lis.length - SHOW} more`;
    label();
    b.addEventListener("click", () => { role.classList.toggle("is-open"); label(); });
    role.querySelector(".role__bullets").after(b);
  });

  // scroll progress, timeline fill, cursor glow, active nav
  const tl = document.querySelector(".timeline");
  const roles = [...document.querySelectorAll(".role")];
  const links = [...document.querySelectorAll(".nav__links a")];
  const secs = links.map(a => document.querySelector(a.getAttribute("href")));
  let ticking = false;
  const onScroll = () => {
    ticking = false;
    const max = document.documentElement.scrollHeight - innerHeight;
    root.style.setProperty("--p", max > 0 ? scrollY / max : 0);
    const r = tl.getBoundingClientRect(), mid = innerHeight * 0.6;
    tl.style.setProperty("--tp", Math.min(1, Math.max(0, (mid - r.top) / r.height)));
    roles.forEach(el => el.classList.toggle("is-past", el.getBoundingClientRect().top < mid));
    let cur = -1;
    secs.forEach((s, i) => { if (s.getBoundingClientRect().top < innerHeight * 0.4) cur = i; });
    links.forEach((a, i) => a.classList.toggle("is-active", i === cur));
  };
  addEventListener("scroll", () => { if (!ticking) { ticking = true; requestAnimationFrame(onScroll); } }, { passive: true });
  addEventListener("resize", onScroll);
  onScroll();
  if (!reduce) addEventListener("pointermove", e => {
    root.style.setProperty("--mx", e.clientX + "px");
    root.style.setProperty("--my", e.clientY + "px");
  }, { passive: true });

  // skill filter: highlight the bullets where a skill shows up
  const bar = document.querySelector(".filterbar");
  const exp = document.querySelector("#experience");
  const chips = [...document.querySelectorAll(".chip")];
  const lis = [...document.querySelectorAll(".role__bullets li")];
  lis.forEach(li => li.dataset.html = li.innerHTML);
  const esc = s => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  const clear = () => {
    exp.classList.remove("filtering"); bar.hidden = true;
    chips.forEach(c => c.setAttribute("aria-pressed", "false"));
    lis.forEach(li => { li.classList.remove("is-match"); li.innerHTML = li.dataset.html; });
    roles.forEach(r => r.classList.remove("has-match"));
  };
  const markText = (el, re) => {
    const t = new RegExp(re.source, "i");
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = []; while (walk.nextNode()) nodes.push(walk.currentNode);
    nodes.forEach(n => {
      if (!t.test(n.data)) return;
      const span = document.createElement("span");
      span.innerHTML = n.data.replace(/[&<>]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;" }[c]))
        .replace(re, m => `<mark>${m}</mark>`);
      n.replaceWith(...span.childNodes);
    });
  };
  chips.forEach(c => c.addEventListener("click", () => {
    const on = c.getAttribute("aria-pressed") === "true";
    clear();
    if (on) return;
    c.setAttribute("aria-pressed", "true");
    const re = new RegExp(c.dataset.q.split("|").map(esc).join("|"), "gi");
    lis.forEach(li => {
      if (new RegExp(re.source, "i").test(li.textContent)) {
        li.classList.add("is-match");
        li.closest(".role").classList.add("has-match");
        markText(li, re);
      }
    });
    bar.querySelector(".filterbar__q").textContent = c.textContent;
    bar.hidden = false;
    exp.classList.add("filtering");
    const first = document.querySelector(".role.has-match");
    (first || exp).scrollIntoView({ behavior: reduce ? "auto" : "smooth", block: "start" });
  }));
  bar.querySelector(".filterbar__clear").addEventListener("click", clear);
  addEventListener("keydown", e => { if (e.key === "Escape") clear(); });
})();
