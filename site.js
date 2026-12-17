// 모든 도구가 같이 쓰는 기능
const Site = {
  num: el => { const s = el.value.replace(/,/g, "").trim(); return s === "" ? NaN : Number(s); },
  money: (v, cur) => cur === "USD" ? "$" + v.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 }) : Math.round(v).toLocaleString("ko-KR") + "원",
  $: id => document.getElementById(id),
  set: (id, t) => { document.getElementById(id).textContent = t; if (id === "big") document.getElementById(id).classList.toggle("long", t.length > 10); },
  // 1억이 넘으면 「1억 6,851만 원」으로 짧게
  won: v => {
    const a = Math.round(Math.abs(v)), s = v < 0 && a ? "−" : ""; if (a < 1e8) return s + a.toLocaleString("ko-KR") + "원";
    const m = Math.round(a / 1e4), r = m % 1e4; return s + Math.floor(m / 1e4).toLocaleString("ko-KR") + "억" + (r ? " " + r.toLocaleString("ko-KR") + "만" : "") + " 원";
  },
  fail: msg => { const e = document.getElementById("err"); e.hidden = !msg; e.textContent = msg; document.getElementById("out").hidden = !!msg; return !!msg; },
  form: (ids, draw) => { ids.forEach(i => Site.bindNumber(document.getElementById(i), draw)); draw(); },
  pick: (id, fn) => { const b = [...document.getElementById(id).children]; b.forEach(x => x.onclick = () => { b.forEach(y => y.setAttribute("aria-pressed", y === x)); fn(x.dataset.v); }); },
  pct: v => (v >= 0 ? "+" : "−") + Math.abs(v).toFixed(1) + "%",
  // 천 단위 쉼표를 넣되 커서가 튀지 않게 한다
  bindNumber(el, fn) {
    el.addEventListener("focus", () => el.select());
    el.addEventListener("input", () => {
      const right = el.value.length - el.selectionStart;
      let [a, ...b] = el.value.replace(/[^\d.]/g, "").slice(0, 12).split(".");
      el.value = a.replace(/^0+(?=\d)/, "").replace(/\B(?=(\d{3})+$)/g, ",") + (b.length ? "." + b.join("").slice(0, 4) : "");
      const p = Math.max(0, el.value.length - right); el.setSelectionRange(p, p); fn();
    });
  },
};
document.querySelectorAll("[data-share]").forEach(b => b.onclick = async () => {
  try {
    if (navigator.share) await navigator.share({ title: document.title, url: location.href });
    else { await navigator.clipboard.writeText(location.href); b.textContent = "링크를 복사했습니다"; }
  } catch (e) { if (e.name !== "AbortError") b.textContent = "주소창의 링크를 복사해 주세요"; }
});
const search = document.getElementById("search");
if (search) {
  let cat = "";
  const run = () => {
    const q = search.value.replace(/\s/g, "").toLowerCase(); let n = 0;
    document.querySelectorAll("[data-tool]").forEach(x => { const ok = (!cat || x.dataset.cat === cat) && x.dataset.tool.includes(q); x.hidden = !ok; n += ok; });
    document.getElementById("none").hidden = n > 0;
  };
  search.oninput = run;
  document.querySelectorAll("[data-filter]").forEach(b => b.onclick = () => {
    cat = b.dataset.filter; document.querySelectorAll("[data-filter]").forEach(x => x.setAttribute("aria-pressed", x === b)); run();
  });
}

// DM에서 팔로우를 확인받고 온 링크는 바로 연다. 공유할 때 따라가지 않게 주소에서는 지운다.
// 팔로우 안내: 팔로우하러 가기나 「이미 팔로우했어요」를 누르면 열린다. 한 번 열면 그 기기에서는 다시 묻지 않는다.
if (new URLSearchParams(location.search).get("from") === "dm") {
  try { localStorage.setItem("wallst_open", "1"); history.replaceState(null, "", location.pathname); } catch {}
}
const gate = document.getElementById("gate");
if (gate) {
  let opened = false;
  try { opened = localStorage.getItem("wallst_open") === "1"; } catch {}
  const remember = () => { opened = true; try { localStorage.setItem("wallst_open", "1"); } catch {} };
  const open = () => { remember(); document.documentElement.classList.remove("locked"); gate.close(); };
  if (!opened) {
    gate.addEventListener("cancel", e => e.preventDefault());
    gate.addEventListener("close", () => { if (!opened) gate.showModal(); });
    // 인스타그램에 다녀오면 다시 묻지 않고 열려 있다.
    document.getElementById("gateGo").addEventListener("click", () => { remember(); setTimeout(open, 800); });
    document.getElementById("gateOpen").onclick = open;
    document.documentElement.classList.add("locked"); gate.showModal();
  }
}

// ---- 그래프. 화면과 결과 이미지가 같은 함수로 그린다
// spec: { kind: "bars"|"lines", x: [이름], series: [{name, v:[]}], mark: 처음 짚을 자리, fmt, ends: [왼쪽, 오른쪽], ref: {v, name}, total: "합계 이름" }
Site.plot = (ctx, s, X, Y, W, H, k, at) => {
  const n = s.x.length, bars = s.kind === "bars", top = Math.max(s.ref ? s.ref.v : 0, ...s.x.map((_, i) => bars ? s.series.reduce((a, q) => a + q.v[i], 0) : Math.max(...s.series.map(q => q.v[i])))) || 1;
  const low = s.low || 0, pad = 7 * k, y = v => Y + pad + (H - pad) * (1 - (v - low) / (top - low || 1)), step = W / n;
  const x = i => bars ? X + step * (i + .5) : X + pad + (W - pad * 2) * (n > 1 ? i / (n - 1) : .5);
  const ink = ["#fff", "rgba(255,255,255,.5)"];
  ctx.save(); ctx.lineJoin = ctx.lineCap = "round";
  ctx.fillStyle = "rgba(255,255,255,.35)"; ctx.fillRect(X, Y + H, W, k);
  if (bars) {
    const w = Math.max(1.5 * k, Math.min(24 * k, step - 2 * k));
    for (let i = 0; i < n; i++) {
      let sum = 0; ctx.globalAlpha = at === i || at < 0 ? 1 : .72;
      s.series.forEach((q, j) => {
        const gap = sum ? 2 * k : 0, b = y(sum) - gap, t = y(sum += q.v[i]); if (b - t < .5) return;
        const last = j === s.series.length - 1 || !s.series[j + 1].v[i], r = last ? Math.min(4 * k, w / 2, b - t) : 0;
        ctx.fillStyle = ink[j]; ctx.beginPath(); ctx.moveTo(x(i) - w / 2, b); ctx.lineTo(x(i) - w / 2, t + r); ctx.quadraticCurveTo(x(i) - w / 2, t, x(i) - w / 2 + r, t);
        ctx.lineTo(x(i) + w / 2 - r, t); ctx.quadraticCurveTo(x(i) + w / 2, t, x(i) + w / 2, t + r); ctx.lineTo(x(i) + w / 2, b); ctx.fill();
      });
    }
  } else {
    if (s.ref) { ctx.strokeStyle = "rgba(255,255,255,.8)"; ctx.lineWidth = 1.5 * k; ctx.setLineDash([6 * k, 4 * k]); ctx.beginPath(); ctx.moveTo(X, y(s.ref.v)); ctx.lineTo(X + W, y(s.ref.v)); ctx.stroke(); ctx.setLineDash([]); }
    s.series.forEach((q, j) => {
      const path = () => { ctx.beginPath(); q.v.forEach((v, i) => ctx[i ? "lineTo" : "moveTo"](x(i), y(v))); };
      path(); ctx.lineTo(x(n - 1), Y + H); ctx.lineTo(x(0), Y + H); ctx.fillStyle = "rgba(255,255,255,.13)"; ctx.fill();
      path(); ctx.strokeStyle = j ? "rgba(255,255,255,.62)" : "#fff"; ctx.lineWidth = (j ? 2 : 3) * k; ctx.stroke();
    });
    if (at >= 0) {
      ctx.fillStyle = "rgba(255,255,255,.5)"; ctx.fillRect(x(at) - k / 2, Y, k, H);
      s.series.forEach(q => { ctx.beginPath(); ctx.arc(x(at), y(q.v[at]), 7 * k, 0, 7); ctx.fillStyle = s.color; ctx.fill(); ctx.beginPath(); ctx.arc(x(at), y(q.v[at]), 5 * k, 0, 7); ctx.fillStyle = "#fff"; ctx.fill(); });
    }
  }
  ctx.restore();
};
Site.chart = s => {
  const box = Site.$("chart"); if (!box) return;
  s.color = getComputedStyle(document.body).getPropertyValue("--c").trim(); Site.spec = s;
  if (!box.firstChild) {
    box.innerHTML = '<figcaption><b id="chT"></b><span id="chV"></span></figcaption><canvas tabindex="0" role="img"></canvas><div class="ends"><span id="chL"></span><span id="chR"></span></div><p class="keys" id="chK"></p>';
    const c = box.querySelector("canvas"), go = i => { Site.at = Math.max(0, Math.min(Site.spec.x.length - 1, i)); Site.paint(); };
    const move = e => { const r = c.getBoundingClientRect(), n = Site.spec.x.length; go(Math.round((e.clientX - r.left) / r.width * (Site.spec.kind === "bars" ? n : n - 1) - (Site.spec.kind === "bars" ? .5 : 0))); };
    c.onpointerdown = c.onpointermove = move;
    c.onkeydown = e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); go(Site.at + d); } };
    addEventListener("resize", () => Site.paint());
  }
  Site.at = s.mark; Site.set("chL", s.ends[0]); Site.set("chR", s.ends[1]);
  const key = Site.$("chK"); key.textContent = ""; key.hidden = s.series.length < 2 && !s.ref;
  [...s.series.map((q, i) => [q.name, s.kind + i]), ...(s.ref ? [[s.ref.name + " " + s.fmt(s.ref.v), "dash"]] : [])].forEach(([t, c]) => { const e = document.createElement("span"); e.className = c; e.textContent = t; if (s.series.length > 1 || c === "dash") key.append(e); });
  Site.paint();
};
Site.paint = () => {
  const s = Site.spec, c = document.querySelector("#chart canvas"); if (!s || !c || !c.clientWidth) return;
  const d = devicePixelRatio || 1; c.width = c.clientWidth * d; c.height = c.clientHeight * d;
  Site.plot(c.getContext("2d"), s, 0, 0, c.width, c.height - d, d, Site.at);
  const i = Site.at, vals = s.series.map(q => (s.series.length > 1 ? q.name + " " : "") + s.fmt(q.v[i])).map(t => t.replace(/ /g, "\u00a0")).join(", ");
  Site.set("chT", s.x[i]); Site.set("chV", vals); c.setAttribute("aria-label", `${s.title}. ${s.x[i]}: ${vals}`);
};

// ---- 결과 이미지 (1080×1350). 이 기기 안에서만 만들고 어디에도 보내지 않는다
Site.story = t => { Site.line = t; };
Site.card = async () => {
  const W = 1080, H = 1350, M = 72, c = document.createElement("canvas"), g = c.getContext("2d"); c.width = W; c.height = H;
  const F = (px, b = 1) => { g.font = `${b ? 700 : 400} ${px}px Pretendard, "Apple SD Gothic Neo", "Malgun Gothic", sans-serif`; };
  const fit = (t, px, w, b) => { do F(px, b); while (g.measureText(t).width > w && (px -= 2) > 20); };
  const pic = src => new Promise(r => { const i = new Image(); i.onload = () => r(i); i.onerror = () => r(null); i.src = src; });
  const color = getComputedStyle(document.body).getPropertyValue("--c").trim(), out = Site.$("out"), txt = e => e.textContent.trim();
  const [art, brand] = await Promise.all([pic(document.querySelector(".hero img").src), pic("../../icon.png"), document.fonts.load("700 20px Pretendard", "가"), document.fonts.load("400 20px Pretendard", "가")]);
  g.fillStyle = color; g.fillRect(0, 0, W, H);
  if (art) { // 그림은 오른쪽 위에 놓고 왼쪽과 아래로 사라지게
    const a = document.createElement("canvas"), q = a.getContext("2d"), S = 560; a.width = a.height = S;
    q.drawImage(art, art.width * .3, art.height * .3, art.width * .7, art.height * .7, 0, 0, S, S); q.globalCompositeOperation = "destination-in";
    for (const [x, y] of [[.5, 0], [0, -.45]]) { const l = x ? q.createLinearGradient(0, 0, S * x, 0) : q.createLinearGradient(0, S, 0, S * (1 + y)); l.addColorStop(0, "transparent"); l.addColorStop(1, "#000"); q.fillStyle = l; q.fillRect(0, 0, S, S); }
    g.drawImage(a, W - S, 0);
  }
  g.fillStyle = "#fff"; g.textBaseline = "alphabetic";
  if (brand) { g.save(); g.beginPath(); g.roundRect ? g.roundRect(M, 64, 64, 64, 16) : g.rect(M, 64, 64, 64); g.clip(); g.drawImage(brand, M, 64, 64, 64); g.restore(); }
  F(36); g.fillText("월가 시그널", M + 82, 109);
  F(60); g.fillText(txt(document.querySelector(".hero h1")).replace(/ ?계산기$/, ""), M, 232, 560);
  g.globalAlpha = .9; F(36, 0); const words = (Site.line || "").split(" "); let line = "", y = 296;
  for (const w of words) { if (line && g.measureText(line + " " + w).width > 500) { g.fillText(line, M, y); y += 50; line = w; } else line = line ? line + " " + w : w; }
  g.fillText(line, M, y); g.globalAlpha = 1;
  const label = txt(out.querySelector(".out-label")), big = txt(out.querySelector(".big"));
  y = 530; F(42, 0); g.fillText(label, M, y); fit(big, 148, W - M * 2); g.fillText(big, M, y + 142);
  const rows = [...out.querySelectorAll(".rows > div")].filter(r => !r.hidden).slice(0, Site.spec ? 3 : 4); y = 722;
  if (Site.spec) {
    const s = Site.spec, P = 236; Site.plot(g, s, M, y, W - M * 2, P, 2.6, s.kind === "bars" ? -1 : s.mark);
    F(30, 0); g.fillText(s.ends[0], M, y + P + 42); g.textAlign = "right"; g.fillText(s.ends[1], W - M, y + P + 42); g.textAlign = "left"; y += P + 62;
    if (s.series.length > 1) { // 범례
      let x = W / 2 - s.series.reduce((a, q) => a + g.measureText(q.name).width + 62, -24) / 2;
      s.series.forEach((q, i) => { g.fillStyle = i ? "rgba(255,255,255,.55)" : "#fff"; g.fillRect(x, y - 40, 24, s.kind === "bars" ? 18 : 6); g.fillStyle = "#fff"; g.fillText(q.name, x + 36, y - 20); x += g.measureText(q.name).width + 62; });
    }
  }
  const rh = Site.spec ? 60 : 92;
  rows.forEach((r, i) => {
    const b = y + rh * (i + 1); if (i || !Site.spec) { g.fillStyle = "rgba(255,255,255,.3)"; g.fillRect(M, b - rh + 4, W - M * 2, 2); } g.fillStyle = "#fff";
    const v = txt(r.querySelector("dd")); F(36); g.textAlign = "right"; const vw = g.measureText(v).width; g.fillText(v, W - M, b - (rh - 34) / 2);
    g.textAlign = "left"; fit(txt(r.querySelector("dt")), 36, W - M * 2 - vw - 30, 0); g.fillText(txt(r.querySelector("dt")), M, b - (rh - 34) / 2);
  });
  g.fillStyle = "#fff"; g.fillRect(0, H - 112, W, 112); g.fillStyle = color; F(40); g.fillText("@wallst_signal", M, H - 42);
  g.textAlign = "right"; F(32, 0); g.fillText("무료 계산 wallst-signal.github.io", W - M, H - 44);
  return c;
};
const make = Site.$("makeCard"), sheet = Site.$("card");
if (make) {
  let file = null;
  const watch = () => { make.hidden = Site.$("out").hidden; }; watch(); new MutationObserver(watch).observe(Site.$("out"), { attributes: true, attributeFilter: ["hidden"] });
  make.onclick = async () => {
    make.disabled = true;
    try {
      const url = (await Site.card()).toDataURL("image/png"), bin = atob(url.split(",")[1]), u8 = Uint8Array.from(bin, x => x.charCodeAt(0));
      file = new File([u8], "wallst_signal.png", { type: "image/png" });
      Site.$("cardImg").src = url; Site.$("cardSave").href = url;
      Site.$("cardSend").hidden = !(navigator.canShare && navigator.canShare({ files: [file] }));
      sheet.showModal(); Site.hit("card");
    } finally { make.disabled = false; }
  };
  Site.$("cardSend").onclick = async () => { try { await navigator.share({ files: [file] }); } catch (e) { if (e.name !== "AbortError") Site.set("cardP", "보내기가 막혀 있습니다. 이미지를 길게 눌러 저장해 주세요."); } };
  Site.$("cardClose").onclick = () => sheet.close();
  sheet.onclick = e => { if (e.target === sheet) sheet.close(); };
}

// ---- 어떤 계산기가 많이 쓰이는지 횟수만 센다. 입력한 숫자, 이름, 기기 정보는 넣지 않는다. 공개 주소에서만 돈다
Site.hit = ev => {
  const slug = (location.pathname.match(/\/t\/([a-z0-9-]+)\//) || [])[1] || "home", id = slug + "-" + ev;
  if (location.hostname !== "wallst-signal.github.io") return;
  try {
    if (sessionStorage.getItem(id)) return; sessionStorage.setItem(id, "1");
    const go = k => fetch("https://abacus.jasoncameron.dev/hit/wallst-signal/" + k, { mode: "no-cors", keepalive: true, credentials: "omit", referrerPolicy: "no-referrer" }).catch(() => {});
    go(id); if (ev === "open" && !sessionStorage.getItem("day")) { sessionStorage.setItem("day", "1"); go("day-" + new Date(Date.now() + 324e5).toISOString().slice(0, 10)); }
  } catch {}
};
Site.hit("open");
const formEl = document.querySelector("form.form"); if (formEl) ["input", "click"].forEach(t => formEl.addEventListener(t, e => e.isTrusted && (t === "input" || e.target.closest("button")) && Site.hit("use")));
