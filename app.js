const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
const root = document.documentElement, ar = () => root.lang === "ar";
// a signed or percent number keeps its order inside Arabic text
const num = t => ar() ? t.replace(/[+\-×][\d.]*\d%?|\d[\d.]*%/g, '<bdi dir="ltr">$&</bdi>') : t;
const rnd = n => Math.floor(Math.random() * n);

/* ---------- language, download state ---------- */
const TITLE = { ar: "RE4 Roguelite | مود روغلايت لـ Resident Evil 4 (2005)", en: "RE4 Roguelite | a roguelite mod for Resident Evil 4 (2005)" };
let downloads = 0;
function texts() {
  document.title = TITLE[root.lang];
  const day = new Date(SITE.release + "T00:00:00");
  const show = d => ar() ? `${d.getDate()}/${d.getMonth() + 1}/${d.getFullYear()}` : d.toLocaleDateString("en-GB", { day: "numeric", month: "long", year: "numeric" });
  const date = show(day);
  const left = Math.ceil((day - Date.now()) / 864e5);
  $$("[data-date]").forEach(e => { e.textContent = show(new Date(e.dateTime + "T00:00:00")); });
  $$("[data-size]").forEach(e => e.textContent = SITE.size);
  $$("[data-download]").forEach(e => {
    const b = document.createElement(SITE.download ? "a" : "div"), s = document.createElement("small");
    if (SITE.download) {
      b.href = SITE.download;
      b.append(ar() ? "حمّل المود" : "Download the mod");
      s.textContent = (ar() ? "الإصدار 8، " : "Version 8, ") + SITE.size;
    } else {
      b.className = "soon";
      b.append(left > 0 ? (ar() ? `ينزل ${date}` : `Out on ${date}`) : (ar() ? "التحميل ينفتح قريبًا" : "Download opens soon"));
      s.textContent = left <= 0 ? (ar() ? "الرابط ينحط هنا" : "The link will be here")
        : ar() ? (left === 1 ? "باقي يوم، والتحميل بيكون من هنا" : left === 2 ? "باقي يومين، والتحميل بيكون من هنا" : `باقي ${left} ${left <= 10 ? "أيام" : "يوم"}، والتحميل بيكون من هنا`)
        : `${left} ${left === 1 ? "day" : "days"} to go, the download will be here`;
    }
    b.append(s);
    if (downloads) {
      const n = document.createElement("small");
      n.textContent = (ar() ? "عدد التحميلات: " : "Downloads: ") + downloads.toLocaleString("en");
      b.append(n);
    }
    e.replaceChildren(b);
  });
  drawLists();
  draw();
}
const repo = SITE.download.match(/github\.com\/([^/]+\/[^/]+)\/releases/);
if (repo) fetch(`https://api.github.com/repos/${repo[1]}/releases?per_page=100`).then(r => r.ok ? r.json() : Promise.reject()).then(list => {      // GitHub's own count, all versions together
  downloads = list.flatMap(r => r.assets).reduce((n, f) => n + f.download_count, 0);
  texts();
}).catch(() => {});   // offline or over GitHub's limit: the button stays without a number
if (SITE.visitors) {
  const goat = `https://${SITE.visitors}.goatcounter.com`, s = document.createElement("script");
  s.dataset.goatcounter = goat + "/count";
  s.src = "https://gc.zgo.at/count.js";
  document.body.append(s);
  fetch(goat + "/counter/TOTAL.json").then(r => r.ok ? r.json() : Promise.reject()).then(d => {
    const n = Number(d.count.replace(/\D/g, ""));
    $$("[data-visitors] b").forEach(b => b.textContent = n.toLocaleString("en"));
    $("[data-visitors]").hidden = !n;
  }).catch(() => {});   // blocked, offline or no visits yet: the line stays hidden
}
const film = SITE.trailer.match(/(?:youtu\.be\/|[?&]v=|\/shorts\/|\/embed\/)([\w-]{11})/);
if (film) {
  $(".trailer iframe").src = "https://www.youtube-nocookie.com/embed/" + film[1] + "?rel=0";
  $$("[data-trailer]").forEach(e => e.hidden = false);
}
if (SITE.contact) {
  $$("[data-contact]").forEach(a => { a.href = SITE.contact; a.hidden = false; });
  $$("[data-nocontact]").forEach(e => e.hidden = true);
}
$(".lang").onclick = () => {
  root.lang = ar() ? "en" : "ar";
  root.dir = ar() ? "rtl" : "ltr";
  try { localStorage.lang = root.lang; } catch {}
  texts();
};

/* ---------- top bar ---------- */
const nav = $("#nav"), burger = $(".burger");
const menu = open => { nav.classList.toggle("open", open); burger.setAttribute("aria-expanded", open); };
burger.onclick = () => menu(!nav.classList.contains("open"));
nav.onclick = e => e.target.closest("a") && menu(false);
addEventListener("keydown", e => { if (e.key === "Escape" && nav.classList.contains("open")) { menu(false); burger.focus(); } });
const parts = $$("nav a").map(a => [a, $(a.getAttribute("href"))]);
function onScroll() {
  root.style.setProperty("--p", Math.min(1, scrollY / Math.max(1, root.scrollHeight - innerHeight)));
  let at = null;
  for (const [a, s] of parts) if (s.getBoundingClientRect().top < innerHeight * .4) at = a;
  for (const [a] of parts) a === at ? a.setAttribute("aria-current", "true") : a.removeAttribute("aria-current");
}
addEventListener("scroll", onScroll, { passive: true });
addEventListener("resize", onScroll);

/* ---------- the poster: slow parallax, embers ---------- */
const hero = $(".hero"), stage = $(".stage"), cv = $(".embers"), g = cv.getContext("2d");
let frozen = matchMedia("(prefers-reduced-motion: reduce)").matches, seen = true, frame = 0;
const sparks = Array.from({ length: 42 }, () => ({ x: Math.random(), y: Math.random(), r: .6 + Math.random() * 1.8, v: .02 + Math.random() * .05, s: Math.random() * 9 }));
function tick(ms) {
  frame = 0;
  if (frozen || !seen || document.hidden) return;
  const t = ms / 1000;
  stage.style.setProperty("--sx", (Math.sin(t * .23) * .75 + Math.sin(t * .11 + 1) * .35).toFixed(4));
  stage.style.setProperty("--sy", (Math.sin(t * .17 + 2) * .35).toFixed(4));
  const w = cv.width = stage.clientWidth, h = cv.height = stage.clientHeight;
  for (const s of sparks) {
    const y = ((s.y - t * s.v) % 1 + 1) % 1, x = s.x + Math.sin(t * .6 + s.s) * .012;
    g.globalAlpha = Math.sin(y * Math.PI) * (.55 + .45 * Math.sin(t * 5 + s.s));
    g.fillStyle = "#ff9a3c"; g.shadowColor = "#ff5a10"; g.shadowBlur = 8;
    g.beginPath(); g.arc(x * w, y * h, s.r, 0, 7); g.fill();
  }
  run();
}
const run = () => { if (!frame) frame = requestAnimationFrame(tick); };
new IntersectionObserver(([e]) => { seen = e.isIntersecting; run(); }).observe(hero);
addEventListener("visibilitychange", run);
const still = $(".still");
const freeze = v => { frozen = v; hero.classList.toggle("frozen", v); run(); };
still.onclick = () => { freeze(!frozen); root.classList.toggle("motion", !frozen); };
freeze(frozen);

/* ---------- the card table: the mod's cards, odds and growth, without the fights ---------- */
const FIRST = { gun: 1, knife: 1, hp: 1, ehp: 1, espd: 1, money: 1, price: 1, hurt: 1 };
const CAPS = { gun: 2.2, knife: 6, hp: 3, ehp: 2.5, espd: 1.5, hurt: 1.75 };      // RogueliteRules.h
const STATS = [["gun", "ضرر الأسلحة", "Gun damage", 1], ["knife", "ضرر السكين", "Knife damage", 1], ["hp", "صحتك القصوى", "Your max health", 1], ["hurt", "الضرر اللي يجيك", "Damage you take", -1], ["ehp", "صحة الأعداء", "Enemy health", -1], ["espd", "سرعة الأعداء", "Enemy speed", -1], ["money", "فلوس الغرف", "Room money", 1], ["price", "أسعار التاجر", "Merchant prices", -1]];
let S;
function shuffled(n) { const a = [...Array(n).keys()]; for (let i = n; i-- > 1;) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; }
function newRun() { S = { cleared: 1, skips: 1, kit: rnd(KITS.length), m: { ...FIRST }, taken: [], bag: [], hand: [] }; if (KITS[S.kit][1].startsWith("Knife:")) S.m.knife = 2; dealTwo(); }
const lastCard = () => S.taken.findLast(c => !c[6].echo);      // the echo gives the last card again
const works = c => !((c[6].skip < 0 && S.skips < 1) || (c[6].hurt && S.m.hurt >= CAPS.hurt) || (c[6].gun > 1 && S.m.gun * c[6].gun > CAPS.gun));
function dealOne(other) {      // the two cards of an offer never take the same thing (FairPair)
  for (;; S.bag = shuffled(CARDS.length)) for (let k = S.bag.length; k-- > 0;) {
    const c = CARDS[S.bag[k]], last = lastCard();
    if ((c[7] === other && other !== "None") || (c[8] && S.taken.includes(c)) || (c[6].echo && !(last && !last[8] && works(last))) || !works(c)) continue;
    S.bag.splice(k, 1);
    return c;
  }
}
function dealTwo() {
  const first = dealOne();
  S.hand = [first, dealOne(first[7])];
  const roll = rnd(1000);      // 1.5% legendary, 5% rare, as in the mod
  if (roll < 65 && !(roll < 15 && S.cleared >= 29)) S.hand[0] = roll < 15 ? LEGEND[rnd(LEGEND.length)] : RARE[rnd(RARE.length)];
}
function pick(i) {
  const c = S.hand[i];
  if (!c || S.cleared >= 30) return;
  for (const [k, v] of Object.entries((c[6].echo ? lastCard() : c)[6])) k === "skip" ? S.skips += v : S.m[k] *= v;
  for (const k in CAPS) S.m[k] = Math.min(S.m[k], CAPS[k]);
  S.taken.push(c);
  S.cleared += S.cleared === 10 || S.cleared === 20 ? 2 : 1;      // the merchant after those two bosses is a room of his own
  if (S.cleared < 30) dealTwo();
  draw(true);
}
const room = n => n % 10 === 0 ? "boss-cell" : n === 11 || n === 21 ? "shop" : n % 10 === 5 ? "shop-after" : "";
function draw(moved) {
  const end = S.cleared === 30, a = ar(), n = S.cleared;
  $("#track").innerHTML = Array.from({ length: 30 }, (_, k) => k + 1).map(k => `<li class="${room(k)}${k < n ? " done" : k === n ? " now" : ""}">${k}</li>`).join("");
  $("#said").innerHTML = end
    ? (a ? "الغرفة 30، الأخيرة. ما أحد يعرف وش ينتظرك هناك. وصلها في اللعبة وبتعرف." : "Room 30, the last one. Nobody knows what waits there. Reach it in the game and find out.")
    : a ? `نظفت الغرفة ${n}! اختر بطاقة:` : `Room ${n} cleared! Choose a card:`;
  $$(".card").forEach((b, i) => {
    const c = S.hand[i], rare = RARE.includes(c), leg = LEGEND.includes(c);
    b.className = "card" + (rare ? " rare" : leg ? " legend-card" : "") + (moved && !end ? " dealt" : "");
    b.disabled = end;
    b.innerHTML = `<kbd>${i + 1}</kbd>${rare || leg ? `<span class="kind">${rare ? (a ? "بطاقة نادرة" : "Rare card") : (a ? "بطاقة أسطورية" : "LEGENDARY card")}</span>` : ""}<strong>${c[a ? 0 : 1]}</strong><span class="good">${num(c[a ? 2 : 3])}</span><span class="bad">${num(c[a ? 4 : 5])}</span>`;
  });
  $("#kit").textContent = KITS[S.kit][a ? 0 : 1];
  const grow = { ehp: Math.min(3, 1 + .07 * (n - 1)), espd: 1 + .2 * (n - 1) / 29 };      // what the rooms alone add
  $("#stats").innerHTML = STATS.map(([k, x, y, good]) => { const v = S.m[k] * (grow[k] || 1), d = Math.abs(v - 1) < .005 ? 0 : v > 1 ? good : -good; return `<div><dt>${a ? x : y}</dt><dd class="${d > 0 ? "up" : d < 0 ? "down" : ""}">×${v.toFixed(2)}</dd></div>`; }).join("");
  $("#taken").textContent = S.taken.length ? (a ? "بطاقاتك: " : "Your cards: ") + S.taken.map(c => c[a ? 0 : 1]).join(a ? "، " : ", ") : (a ? "ما اخترت بطاقة للحين." : "No cards yet.");
}
function drawLists() {
  const a = ar(), li = c => `<li><b>${c[a ? 0 : 1]}</b><span class="good">${num(c[a ? 2 : 3])}</span><i> / </i><span class="bad">${num(c[a ? 4 : 5])}</span></li>`;
  const free = c => `<li><b>${c[a ? 0 : 1]}</b><span class="good">${num(c[a ? 2 : 3])}</span></li>`;
  $("#allcards").innerHTML = `<p>${a ? "بعد كل غرفة تطلع لك بطاقتين وتختار وحدة. كل نعمة معها لعنة." : "After every room you are shown two cards and pick one. Every blessing comes with a curse."}</p><ul class="cards">${CARDS.map(li).join("")}</ul>
    <h3>${a ? "نادرة، بدون لعنة (<bdi dir=\"ltr\">5%</bdi>)" : "Rare, no curse (5%)"}</h3><ul class="cards">${RARE.map(free).join("")}</ul>
    <h3>${a ? "أسطورية، بدون لعنة (<bdi dir=\"ltr\">1.5%</bdi>)" : "Legendary, no curse (1.5%)"}</h3><ul class="cards">${LEGEND.map(free).join("")}</ul>`;
  $("#allkits").innerHTML = KITS.map(k => `<li>${k[a ? 0 : 1]}</li>`).join("");
}
$$(".card").forEach((b, i) => b.onclick = () => pick(i));
$("#deal").addEventListener("keydown", e => { if (e.key === "1" || e.key === "2") pick(e.key - 1); });
$("#again").onclick = () => { newRun(); draw(true); };

// the keys table on a phone: each cell says which device it is
$$(".keys tbody tr:not(.group)").forEach(tr => $$("td", tr).forEach((td, i) => {
  if (i) td.dataset.pad = ["", "Xbox", "PlayStation"][i];
  const box = document.createElement("div"); box.append(...td.childNodes); td.append(box);
}));

newRun();
texts();
onScroll();
