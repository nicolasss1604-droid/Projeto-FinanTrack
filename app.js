/* FinanTrack — front-end (dados em memória + localStorage). Pronto para trocar por API Node/SQL. */
const $ = (s) => document.querySelector(s);
const brl = (n) => n.toLocaleString("pt-BR", { style: "currency", currency: "BRL" }).replace(/\s/g, " ");
const fmt = (n) => brl(n).replace("R$ ", "");

/* ---------- ícones (stroke, via CSS mask) ---------- */
const P = {
  trend: "M3 17l6-6 4 4 8-8M15 7h6v6", grid: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z",
  swap: "M7 4L3 8l4 4M3 8h14M17 20l4-4-4-4M21 16H7", in: "M19 5L5 19M5 9v10h10", out: "M5 19L19 5M9 5h10v10",
  target: "M12 3a9 9 0 100 18 9 9 0 000-18zM12 8a4 4 0 100 8 4 4 0 000-8z", cog: "M12 9a3 3 0 100 6 3 3 0 000-6zM19 12l2-1-2-4-2 1-2-1V5h-4v2l-2 1-2-1-2 4 2 1v2l-2 1 2 4 2-1 2 1v2h4v-2l2-1 2 1 2-4-2-1z",
  shield: "M12 3l8 3v6c0 5-4 8-8 9-4-1-8-4-8-9V6zM9 12l2 2 4-4", help: "M12 21a9 9 0 100-18 9 9 0 000 18zM9.5 9.5a2.5 2.5 0 114 2c-1 .6-1.5 1-1.5 2M12 17h.01",
  chev: "M9 6l6 6-6 6", search: "M11 18a7 7 0 100-14 7 7 0 000 14zM21 21l-5-5", bell: "M6 16V11a6 6 0 1112 0v5l2 2H4zM10 21h4",
  cal: "M4 6h16v14H4zM4 10h16M8 3v4M16 3v4", plus: "M12 5v14M5 12h14", wallet: "M3 7h16v12H3zM3 7l12-3v3M16 13h2",
  pig: "M5 11a7 7 0 0114 0c0 3-2 4-2 6H8c0-2-3-3-3-6zM9 9h.01M19 11h2", plane: "M21 3L3 11l7 3 3 7zM10 14l11-11",
  sliders: "M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0M14 4v4M8 10v4M16 16v4",
};
const icon = (n, sw = 2) => `url("data:image/svg+xml,${encodeURIComponent(`<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='black' stroke-width='${sw}' stroke-linecap='round' stroke-linejoin='round'><path d='${P[n]}'/></svg>`)}")`;
const paintIcons = (root = document) => root.querySelectorAll("[data-i]").forEach((e) => e.style.setProperty("--ic", icon(e.dataset.i)));
const iconEl = (n, c = "") => `<span class="${c}" data-i="${n}"></span>`;

/* ---------- dados ---------- */
const CATS = { Moradia: "#2a7bff", Alimentação: "#ff6f4a", Transporte: "#fbbf24", Lazer: "#6db8c6", Outros: "#b8c5d3" };
const MONTHS = ["Jan", "Fev", "Mar", "Abr", "Mai", "Jun"];
const BASE = {
  rec: [6800, 7200, 7500, 7800, 8000, 8500], desp: [5600, 5900, 6000, 6100, 5700, 5240],
  saldo: [8700, 10000, 11300, 13000, 15200, 18450], count: 42, limite: 6000,
  cats: { Moradia: 2200, Alimentação: 1200, Transporte: 680, Lazer: 560, Outros: 600 },
};
const SEED = [
  { d: "Projeto freelance", c: "Trabalho extra", dt: "30 jun.", v: 1300, t: "in" },
  { d: "Supermercado Pão de Açúcar", c: "Alimentação", dt: "29 jun.", v: 320, t: "out" },
  { d: "Internet residencial", c: "Outros", dt: "28 jun.", v: 120, t: "out" },
  { d: "Restaurante Vila", c: "Alimentação", dt: "27 jun.", v: 180, t: "out" },
  { d: "Salário", c: "Salário", dt: "05 jun.", v: 7200, t: "in" },
  { d: "Aluguel", c: "Moradia", dt: "03 jun.", v: 2200, t: "out" },
];
let added = [];
try { added = JSON.parse(localStorage.getItem("ft-added") || "[]"); } catch (e) {}

/* ---------- cálculo (base + transações novas) ---------- */
function state() {
  const s = { rec: [...BASE.rec], desp: [...BASE.desp], saldo: [...BASE.saldo], cats: { ...BASE.cats }, count: BASE.count + added.length };
  added.forEach((t) => {
    const x = t.t === "in" ? t.v : -t.v;
    s[t.t === "in" ? "rec" : "desp"][5] += t.v;
    s.saldo[5] += x;
    if (t.t === "out") s.cats[t.c in s.cats ? t.c : "Outros"] += t.v;
  });
  return s;
}
const pct = (a, b) => ((a - b) / b) * 100;
const sgn = (n) => (n >= 0 ? "+" : "−") + Math.abs(n).toFixed(1).replace(".", ",") + "%";

/* ---------- renderizadores ---------- */
function kpis(s) {
  const rec = s.rec[5], des = s.desp[5], eco = rec - des, ecoMai = s.rec[4] - s.desp[4];
  const items = [
    ["Saldo total disponível", "wallet", s.saldo[5], "em todas as contas", sgn(pct(s.saldo[5], s.saldo[4])), true],
    ["Receitas do mês", "in", rec, "2 entradas no mês", sgn(pct(rec, s.rec[4])), true],
    ["Despesas do mês", "out", des, `${((des / BASE.limite) * 100).toFixed(1).replace(".", ",")}% do limite mensal`, sgn(pct(des, s.desp[4])), des <= s.desp[4]],
    ["Economia mensal", "pig", eco, `${((eco / rec) * 100).toFixed(1).replace(".", ",")}% da sua receita`, sgn(pct(eco, ecoMai)), eco >= ecoMai],
  ];
  $("#kpis").innerHTML = items.map(([l, i, v, d, t, ok], k) =>
    `<article class="kpi"><div class="lab">${l}${iconEl(i, "ic" + (k === 2 ? " o" : ""))}</div>
     <div class="v"><small>R$</small>${fmt(v)}</div><div class="d">${d}</div>
     <div class="t" style="color:${ok ? "var(--grn)" : "var(--org)"}">${iconEl("trend")}${t} vs. maio</div></article>`).join("");
  $("#bal").textContent = brl(s.saldo[5]);
  $("#lnote").textContent = `${brl(s.saldo[5] - s.saldo[4])} ${s.saldo[5] >= s.saldo[4] ? "a mais" : "a menos"} no seu saldo em junho.`;
}

function bars(s) {
  const W = 560, H = 230, L = 40, B = 28, max = 10000, h = H - B - 10;
  const y = (v) => 10 + h - (Math.min(v, max) / max) * h, step = (W - L) / 6;
  let g = [0, 5000, 10000].map((v) => `<line x1="${L}" x2="${W}" y1="${y(v)}" y2="${y(v)}" stroke="#e6e9f1"/><text class="axis" x="0" y="${y(v) + 3}">${v ? v / 1000 + " mil" : "0"}</text>`).join("");
  MONTHS.forEach((m, i) => {
    const x = L + step * i + step / 2;
    g += `<rect x="${x - 17}" y="${y(s.rec[i])}" width="14" height="${10 + h - y(s.rec[i])}" rx="3" fill="#2a7bff"><title>${m}: receitas ${brl(s.rec[i])}</title></rect>
          <rect x="${x + 3}" y="${y(s.desp[i])}" width="14" height="${10 + h - y(s.desp[i])}" rx="3" fill="#ff6f4a"><title>${m}: despesas ${brl(s.desp[i])}</title></rect>
          <text class="axis" x="${x}" y="${H - 8}" text-anchor="middle" ${i === 5 ? 'font-weight="700" fill="#1c2333"' : ""}>${m}</text>`;
  });
  $("#bars").innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Receitas e despesas por mês">${g}</svg>`;
}

function line(s) {
  const W = 400, H = 210, L = 34, B = 26, max = Math.max(20000, Math.ceil(Math.max(...s.saldo) / 10000) * 10000), h = H - B - 10;
  const px = (i) => L + ((W - L - 10) / 5) * i, py = (v) => 10 + h - (v / max) * h;
  const pts = s.saldo.map((v, i) => `${px(i)},${py(v)}`).join(" ");
  let g = `<defs><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2a7bff" stop-opacity=".25"/><stop offset="1" stop-color="#2a7bff" stop-opacity="0"/></linearGradient></defs>`;
  [0, max / 2, max].forEach((v) => (g += `<line x1="${L}" x2="${W}" y1="${py(v)}" y2="${py(v)}" stroke="#e6e9f1"/><text class="axis" x="0" y="${py(v) + 3}">${v ? v / 1000 + " mil" : "0"}</text>`));
  g += `<polygon points="${px(0)},${py(0)} ${pts} ${px(5)},${py(0)}" fill="url(#gr)"/><polyline points="${pts}" fill="none" stroke="#2a7bff" stroke-width="2.5" stroke-linejoin="round"/>`;
  g += `<circle cx="${px(5)}" cy="${py(s.saldo[5])}" r="4" fill="#fff" stroke="#2a7bff" stroke-width="2"/>`;
  MONTHS.forEach((m, i) => (g += `<text class="axis" x="${px(i)}" y="${H - 8}" text-anchor="middle" ${i === 5 ? 'font-weight="700" fill="#1c2333"' : ""}>${m}</text>`));
  $("#line").innerHTML = `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Evolução do saldo">${g}</svg>`;
}

function donut(s) {
  const tot = Object.values(s.cats).reduce((a, b) => a + b, 0), R = 80, C = 2 * Math.PI * R;
  let off = 0, seg = "";
  Object.entries(s.cats).forEach(([k, v]) => {
    const len = (v / tot) * C;
    seg += `<circle r="${R}" cx="110" cy="110" fill="none" stroke="${CATS[k]}" stroke-width="30" stroke-dasharray="${len - 2} ${C - len + 2}" stroke-dashoffset="${-off}" transform="rotate(-90 110 110)"><title>${k}: ${brl(v)}</title></circle>`;
    off += len;
  });
  $("#donut").innerHTML = `<svg viewBox="0 0 220 220" role="img" aria-label="Gastos por categoria">${seg}</svg><div class="donut-c">TOTAL DE GASTOS<b>${brl(tot)}</b></div>`;
  $("#cats").innerHTML = Object.entries(s.cats).map(([k, v]) =>
    `<li><i class="dot" style="background:${CATS[k]}"></i><span>${k}</span><b>${brl(v)}</b><span>${((v / tot) * 100).toFixed(1).replace(".", ",")}%</span></li>`).join("");
}

function list(filter = "") {
  const all = [...added.slice().reverse(), ...SEED], f = filter.trim().toLowerCase();
  const rows = all.filter((t) => !f || (t.d + t.c).toLowerCase().includes(f)).slice(0, 6);
  $("#tx").innerHTML = rows.length
    ? `<div class="th"><span></span><span>DESCRIÇÃO</span><span class="cat">CATEGORIA</span><span class="dt">DATA</span><span style="text-align:right">VALOR</span></div>` +
      rows.map((t) => `<div class="tr"><span class="ti ${t.t}" data-i="${t.t}"></span><div><b>${t.d}</b><span class="sm">${t.c} · ${t.dt}</span></div>
        <span class="m cat">${t.c}</span><span class="m dt">${t.dt}</span><span class="val ${t.t}">${t.t === "in" ? "+" : "−"} ${brl(t.v)}</span></div>`).join("")
    : `<p class="empty">Nenhuma movimentação encontrada. Tente outro termo de busca.</p>`;
  paintIcons($("#tx"));
}

function goals(s) {
  const used = s.desp[5], G = [
    ["Limite mensal de gastos", "sliders", used, BASE.limite, `${fmt(Math.max(BASE.limite - used, 0))} disponíveis`, "Dentro do seu limite em junho", ""],
    ["Reserva de emergência", "shield", 8000, 12000, "Até Dez. 2026", "META DE ECONOMIA", "k"],
    ["Viagem de férias", "plane", 2450, 5000, "Até Jan. 2027", "META DE ECONOMIA", "k"],
  ];
  $("#goals").innerHTML = G.map(([t, i, v, m, l, st, k]) => {
    const p = Math.min((v / m) * 100, 100), n = (p).toFixed(1).replace(".0", "").replace(".", ",");
    return `<article class="goal"><div class="gt">${iconEl(i)}${t}</div><div class="gv">R$ ${fmt(v).replace(",00", "")} <small>/ R$ ${fmt(m).replace(",00", "")}</small></div>
      <div class="bar" role="progressbar" aria-valuenow="${p.toFixed(0)}" aria-valuemin="0" aria-valuemax="100"><i style="width:${p}%"></i></div>
      <div class="gm"><span>${l.startsWith("R$") || /^\d/.test(l) ? "R$ " + l : l}</span><span class="g">${n}% ${k ? "concluído" : "utilizado"}</span></div>
      <div class="gs ${k}">${st}</div></article>`;
  }).join("");
  paintIcons($("#goals"));
}

function render() {
  const s = state();
  kpis(s); bars(s); line(s); donut(s); goals(s); list($("#q").value);
  $("#count").textContent = `6 de ${s.count} movimentações`;
  paintIcons();
}

/* ---------- interações ---------- */
const dlg = $("#dlg"), sel = dlg.querySelector("select");
sel.innerHTML = [...Object.keys(CATS), "Salário", "Trabalho extra"].map((c) => `<option>${c}</option>`).join("");
$("#open").onclick = () => dlg.showModal();
$("#cancel").onclick = () => dlg.close();
$("#q").addEventListener("input", (e) => list(e.target.value));
document.addEventListener("keydown", (e) => { if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") { e.preventDefault(); $("#q").focus(); } });
$("#form").addEventListener("submit", () => {
  const f = new FormData($("#form")), now = new Date();
  added.push({
    d: f.get("desc").trim(), c: f.get("cat"), v: Math.abs(parseFloat(f.get("val"))) || 0, t: f.get("type"),
    dt: `${String(now.getDate()).padStart(2, "0")} ${now.toLocaleDateString("pt-BR", { month: "short" })}`,
  });
  try { localStorage.setItem("ft-added", JSON.stringify(added)); } catch (e) {}
  $("#form").reset();
  render();
});
document.querySelectorAll(".nav a, .link, .help").forEach((a) => a.addEventListener("click", (e) => e.preventDefault()));
render();
