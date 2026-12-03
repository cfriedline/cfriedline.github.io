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

  // tag filter: dim roles without the tag
  const chips = [...document.querySelectorAll(".filters .chip")];
  chips.forEach(c => c.addEventListener("click", () => {
    const tag = c.dataset.tag;
    chips.forEach(x => x.setAttribute("aria-pressed", String(x === c)));
    roles.forEach(r => {
      const has = !tag || r.dataset.tags.split(" ").includes(tag);
      r.classList.toggle("is-dim", !has);
      r.querySelectorAll(".role__tags li").forEach(li =>
        li.classList.toggle("is-on", !!tag && li.textContent.toLowerCase().replace(/[^a-z0-9]+/g, "-") === tag));
    });
  }));
})();
