"use strict";
const $ = (s) => document.querySelector(s);
const NS = "http://www.w3.org/2000/svg";
let study,
  data,
  selected = 0,
  timer = null,
  serial = 0;
let source = 0,
  target = 1,
  size = 20,
  tolerance = 1;
const params = new URLSearchParams(location.search);
const bounded = (key, max, fallback) => {
  const n = Number(params.get(key));
  return params.has(key) && Number.isInteger(n) && n >= 0 && n < max
    ? n
    : fallback;
};
source = bounded("source", 6, 0);
target = bounded("target", 7, 1);
tolerance = bounded("tolerance", 3, 1);
size = [10, 20, 50].includes(Number(params.get("size")))
  ? Number(params.get("size"))
  : 20;
let notes = {};
try {
  notes = JSON.parse(localStorage.getItem("environment-atlas-notes") || "{}");
} catch {}
function key() {
  return `${source}-${target}-${size}-${tolerance}`;
}
function svg(tag, attrs = {}, text) {
  const e = document.createElementNS(NS, tag);
  for (const [k, v] of Object.entries(attrs)) e.setAttribute(k, String(v));
  if (text !== undefined) e.textContent = text;
  return e;
}
function text(parent, x, y, label, more = {}) {
  parent.append(
    svg(
      "text",
      { x, y, fill: "var(--muted)", "font-size": 14, ...more },
      label,
    ),
  );
}
function pct(p) {
  if (p === 0) return "0%";
  if (p === 1) return "100%";
  if (p < 0.00001) return `${(p * 100).toExponential(2)}%`;
  if (p > 0.99999) return ">99.999%";
  return `${(p * 100).toFixed(2)}%`;
}
function probability(p, j) {
  return p === 1 ? 1 : -Math.expm1(j * Math.log1p(-p));
}
function record() {
  return data.records[tolerance];
}
function xy(v, m) {
  return [60 + 520 * (v[1] / m + (0.5 * v[2]) / m), 465 - (410 * v[2]) / m];
}
function inside(v) {
  const r = record(),
    [n, d] = r.tolerance.map(Number);
  return (
    v.reduce(
      (s, x, i) => s + Math.abs(x * data.denominator - data.target[i] * size),
      0,
    ) *
      d <=
    n * size * data.denominator
  );
}
function stop() {
  if (timer !== null) clearInterval(timer);
  timer = null;
  $("#play").textContent = "Trace saved histograms";
  $("#play").setAttribute("aria-pressed", "false");
}
function updateURL() {
  const q = new URLSearchParams({ source, target, size, tolerance });
  history.replaceState(null, "", `?${q}`);
}
function selectedType() {
  return data.histograms[selected];
}
function drawTriangle() {
  const el = $("#triangle");
  el.replaceChildren(
    svg("title", { id: "tri-title" }, "Three-bin bootstrap histogram atlas"),
    svg(
      "desc",
      { id: "tri-desc" },
      "Histogram positions in the probability triangle. Filled plum points are within the selected tolerance. Use the histogram menu for keyboard inspection.",
    ),
  );
  const a = xy([size, 0, 0], size),
    b = xy([0, size, 0], size),
    c = xy([0, 0, size], size);
  el.append(
    svg("path", {
      d: `M${a}L${b}L${c}Z`,
      fill: "none",
      stroke: "var(--line)",
      "stroke-width": 1.5,
    }),
  );
  for (let k = 1; k < 5; k++) {
    const v = k / 5;
    for (const pair of [
      [
        [1 - v, v, 0],
        [1 - v, 0, v],
      ],
      [
        [v, 1 - v, 0],
        [0, 1 - v, v],
      ],
      [
        [v, 0, 1 - v],
        [0, v, 1 - v],
      ],
    ])
      el.append(
        svg("path", {
          d: `M${xy(pair[0], 1)}L${xy(pair[1], 1)}`,
          fill: "none",
          stroke: "var(--line)",
          opacity: 0.4,
        }),
      );
  }
  const hide = $("#positive").checked;
  data.histograms.forEach((h, i) => {
    if (hide && h.weight === "0") return;
    const [x, y] = xy(h.counts, size);
    const hit = inside(h.counts);
    const point = svg("circle", {
      cx: x,
      cy: y,
      r: size === 50 ? 2.5 : 4.5,
      fill: hit ? "var(--accent)" : "var(--panel)",
      stroke: hit ? "var(--accent)" : "var(--muted)",
      "stroke-width": 0.8,
      opacity: h.weight === "0" ? 0.25 : 0.85,
      "data-histogram": i,
    });
    point.append(
      svg(
        "title",
        {},
        `${h.counts.join("/")} · ${pct(h.probability)} mass · ${hit ? "inside" : "outside"}`,
      ),
    );
    point.addEventListener("click", () => {
      stop();
      selected = i;
      drawInspection();
    });
    el.append(point);
  });
  for (const [v, kind] of [
    [data.source, "source"],
    [data.target, "target"],
  ]) {
    const [x, y] = xy(v, data.denominator);
    el.append(
      svg("path", {
        d:
          kind === "source"
            ? `M${x - 9},${y}h18M${x},${y - 9}v18`
            : `M${x},${y - 10}l10,10 -10,10 -10,-10Z`,
        fill: "var(--panel)",
        stroke: "var(--warn)",
        "stroke-width": 3,
      }),
    );
    text(
      el,
      x + 12,
      Math.max(20, y - 12),
      kind === "source" ? "Training" : "Target",
      { "font-weight": 700, fill: "var(--ink)" },
    );
  }
  text(el, 52, 500, "A: 100%");
  text(el, 520, 500, "B: 100%");
  text(el, 286, 31, "C: 100%");
  const [x, y] = xy(selectedType().counts, size);
  el.append(
    svg("circle", {
      id: "selected-ring",
      cx: x,
      cy: y,
      r: 10,
      fill: "none",
      stroke: "var(--focus)",
      "stroke-width": 3,
      "pointer-events": "none",
    }),
  );
  $("#tri-caption").textContent =
    `${data.histograms.length} possible histograms; ${record().accepted_types} within tolerance, ${record().positive_types} with positive probability. Zero-mass points are faint.`;
}
function drawInspection() {
  const h = selectedType(),
    r = record();
  $("#histogram").value = String(selected);
  const [x, y] = xy(h.counts, size),
    ring = $("#selected-ring");
  if (ring) {
    ring.setAttribute("cx", x);
    ring.setAttribute("cy", y);
  }
  const l1 = h.counts.reduce(
    (s, x, i) => s + Math.abs(x / size - data.target[i] / data.denominator),
    0,
  );
  $("#hist-detail").textContent =
    `Counts ${h.counts.join(" / ")} · ${pct(h.probability)} one-environment mass · L1 distance ${l1.toFixed(3)} · ${inside(h.counts) ? "within" : "outside"} tolerance${h.weight === "0" ? " · impossible under this source" : ""}.`;
  const bars = $("#bars");
  bars.replaceChildren();
  for (let i = 0; i < 3; i++) {
    const y = 20 + i * 52;
    text(bars, 5, y + 18, ["A", "B", "C"][i]);
    bars.append(
      svg("rect", {
        x: 45,
        y,
        width: (480 * h.counts[i]) / size,
        height: 25,
        fill: "var(--accent)",
      }),
    );
    const t = 45 + (480 * data.target[i]) / data.denominator;
    bars.append(
      svg("path", {
        d: `M${t},${y - 5}v35`,
        stroke: "var(--warn)",
        "stroke-width": 3,
      }),
    );
    text(bars, 540, y + 18, `${Math.round((h.counts[i] / size) * 100)}%`);
  }
  $("#previous").disabled = selected === 0;
}
function curve() {
  const r = record(),
    full = r.full_probability,
    single = r.single_probability,
    lower =
      r.method_types_log_mass_lower === null
        ? 0
        : Math.exp(r.method_types_log_mass_lower);
  const el = $("#curve");
  el.replaceChildren();
  const x = (j) => 58 + (600 * Math.log10(j)) / 3,
    y = (p) => 245 - 210 * p;
  for (const level of [0, 0.5, 0.95, 1]) {
    el.append(
      svg("path", {
        d: `M58,${y(level)}H658`,
        stroke: "var(--line)",
        "stroke-width": 1,
        "stroke-dasharray": level === 0.95 ? "3 4" : "none",
      }),
    );
    text(el, 4, y(level) + 4, `${Math.round(level * 100)}%`);
  }
  for (const j of [1, 10, 100, 1000]) text(el, x(j) - 5, 275, String(j));
  for (const [p, dash] of [
    [full, ""],
    [single, "8 5"],
    [lower, "2 5"],
  ]) {
    let path = "";
    for (let k = 0; k <= 120; k++) {
      const j = 10 ** (k / 40);
      path += `${k ? "L" : "M"}${x(j)},${y(probability(p, j))}`;
    }
    el.append(
      svg("path", {
        d: path,
        fill: "none",
        stroke: "var(--accent)",
        "stroke-width": dash ? 2 : 3,
        "stroke-dasharray": dash,
      }),
    );
  }
  const j = Number($("#budget-input").value);
  $("#budget-output").textContent = String(j);
  $("#curve-readout").textContent =
    `At ${j}: neighbourhood ${pct(probability(full, j))}; designated type ${pct(probability(single, j))}; sufficient lower certificate ${pct(probability(lower, j))}.`;
  el.append(
    svg("path", {
      d: `M${x(j)},30V245`,
      stroke: "var(--focus)",
      "stroke-width": 1.5,
    }),
  );
}
function render() {
  const r = record();
  $("#case-label").textContent =
    `Saved ${data.id} · tolerance ${Number(r.tolerance[0]) / Number(r.tolerance[1])} · three labelled bins`;
  const exactBudget = r.full_J95?.value;
  $("#budget").textContent = exactBudget
    ? exactBudget.length > 9
      ? `${exactBudget[0]}.${exactBudget.slice(1, 4)} × 10^${exactBudget.length - 1}`
      : exactBudget
    : "Unattainable";
  $("#budget-caption").textContent = r.full_J95
    ? (exactBudget.length > 9
        ? "Rounded display; the full integer is in the exact record and export. "
        : "") +
      "For at least one nearby histogram. Budget boundary checked at 120 and 180 decimal digits."
    : "No positive-probability histogram meets this tolerance. More environments do not change that.";
  $("#coverage").textContent = pct(probability(r.full_probability, 30));
  $("#single").textContent = pct(probability(r.single_probability, 30));
  const missing = data.target.reduce(
    (s, x, i) => s + (data.source[i] === 0 ? x / data.denominator : 0),
    0,
  );
  $("#support").textContent = missing
    ? `Target mass ${pct(missing)} lies in source-empty bins. The continuous L1 floor is ${(2 * missing).toFixed(2)}; the finite histogram lattice can be stricter.`
    : "All target bins are supported. Small probabilities can still make the required budget impractical.";
  $("#histogram").replaceChildren(
    ...data.histograms.map(
      (h, i) =>
        new Option(
          `${h.counts.join(" / ")}${h.weight === "0" ? " · zero mass" : ""}`,
          String(i),
        ),
    ),
  );
  selected = 0;
  drawTriangle();
  drawInspection();
  curve();
  $("#prob-table").replaceChildren(
    ...Object.keys(r.coverage).map((j) => {
      const tr = document.createElement("tr");
      for (const v of [
        j,
        pct(probability(r.full_probability, Number(j))),
        pct(probability(r.single_probability, Number(j))),
      ]) {
        const td = document.createElement("td");
        td.textContent = v;
        tr.append(td);
      }
      return tr;
    }),
  );
  $("#exact-record").textContent = JSON.stringify(
    {
      source: data.source,
      target: data.target,
      size,
      tolerance: r.tolerance,
      full_mass: r.full_mass,
      single_mass: r.single_mass,
      full_J95: r.full_J95,
      single_J95: r.single_J95,
    },
    null,
    2,
  );
}
async function loadCase() {
  stop();
  const token = ++serial;
  data = null;
  $("#error").hidden = true;
  $("#result").hidden = true;
  $("#case-label").textContent = "Loading the selected saved case…";
  updateURL();
  try {
    const response = await fetch(`data/s${source}-t${target}-m${size}.json.gz`);
    if (!response.ok) throw Error(`HTTP ${response.status}`);
    const stream = response.body.pipeThrough(new DecompressionStream("gzip"));
    const next = JSON.parse(await new Response(stream).text());
    if (token !== serial) return;
    data = next;
    render();
    $("#result").hidden = false;
  } catch (e) {
    if (token !== serial) return;
    $("#error-text").textContent =
      `Saved case unavailable (${e.message}). No estimate is shown. Retry after the data connection returns.`;
    $("#error").hidden = false;
  }
}
$("#source").onchange = () => {
  source = Number($("#source").value);
  loadCase();
};
$("#target").onchange = () => {
  target = Number($("#target").value);
  loadCase();
};
document.querySelectorAll("[name=size]").forEach(
  (e) =>
    (e.onchange = () => {
      size = Number(e.value);
      loadCase();
    }),
);
document.querySelectorAll("[name=tolerance]").forEach(
  (e) =>
    (e.onchange = () => {
      tolerance = Number(e.value);
      loadCase();
    }),
);
$("#retry").onclick = loadCase;
$("#positive").onchange = drawTriangle;
$("#histogram").onchange = () => {
  stop();
  selected = Number($("#histogram").value);
  drawInspection();
};
function step() {
  selected = (selected + 1) % data.histograms.length;
  drawInspection();
}
$("#step").onclick = () => {
  stop();
  step();
};
$("#previous").onclick = () => {
  stop();
  selected = Math.max(0, selected - 1);
  drawInspection();
};
$("#play").onclick = (event) => {
  if (timer !== null) {
    stop();
    return;
  }
  if (
    event.detail === 0 ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    step();
    $("#motion").textContent = "Advanced one saved histogram.";
    return;
  }
  let remaining = Math.min(40, data.histograms.length);
  $("#play").textContent = "Pause trace";
  $("#play").setAttribute("aria-pressed", "true");
  timer = setInterval(() => {
    step();
    if (--remaining <= 0) stop();
  }, 180);
};
$("#budget-input").oninput = curve;
document.addEventListener("visibilitychange", () => {
  if (document.hidden) stop();
});
new IntersectionObserver((entries) => {
  if (!entries[0].isIntersecting) stop();
}).observe($("#triangle"));
matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", stop);
$("#notes-open").onclick = () => {
  if (!data) return;
  stop();
  $("#note-text").value = notes[key()] || "";
  $("#notes").showModal();
};
$("#save-note").onclick = () => {
  notes[key()] = $("#note-text").value;
  try {
    localStorage.setItem("environment-atlas-notes", JSON.stringify(notes));
  } catch {
    $("#export-status").textContent =
      "Browser storage unavailable. The note is retained for this session and in exports.";
  }
};
$("#export").onclick = () => {
  if (!data) return;
  stop();
  const review = {
    project: "Environment Atlas",
    scope: study.scope,
    source_revision: study.source_revision,
    case: data,
    selected_tolerance_index: tolerance,
    selected_histogram_index: selected,
    inspected_budget: Number($("#budget-input").value),
    notes: notes[key()] || "",
    display_precision:
      "SVG and percentages rounded; rational masses and budget strings retained",
  };
  const u = URL.createObjectURL(
    new Blob([JSON.stringify(review, null, 2) + "\n"], {
      type: "application/json",
    }),
  );
  const a = document.createElement("a");
  a.href = u;
  a.download = `environment-atlas-${data.id}-tolerance-${tolerance}.json`;
  a.click();
  setTimeout(() => URL.revokeObjectURL(u), 1000);
  $("#export-status").textContent =
    "Review exported with exact fractions and integer budget strings.";
};
$("#theme").onclick = () => {
  const dark = document.body.classList.toggle("dark");
  $("#theme").textContent = dark ? "Light" : "Dark";
  $("#theme").setAttribute(
    "aria-label",
    `Switch to ${dark ? "light" : "dark"} theme`,
  );
};
$("#font").onclick = () => {
  const large = document.body.classList.toggle("large-text");
  $("#font").setAttribute("aria-pressed", String(large));
};
async function init() {
  try {
    const r = await fetch("study.json");
    if (!r.ok) throw Error(`HTTP ${r.status}`);
    study = await r.json();
    const label = (v) => v.map((x) => (x / 20).toFixed(2)).join(" / ");
    $("#source").replaceChildren(
      ...study.config.sources.map((v, i) => new Option(label(v), String(i))),
    );
    $("#target").replaceChildren(
      ...study.config.targets.map((v, i) => new Option(label(v), String(i))),
    );
    $("#source").value = String(source);
    $("#target").value = String(target);
    $(`[name=size][value="${size}"]`).checked = true;
    $(`[name=tolerance][value="${tolerance}"]`).checked = true;
    $("#loading").hidden = true;
    $("#app").hidden = false;
    const g = $("#census-points");
    for (let i = 0; i < 42; i++)
      g.append(
        svg("rect", {
          x: 10 + (i % 21) * 39,
          y: 10 + Math.floor(i / 21) * 60,
          width: 26,
          height: 38,
          rx: 2,
          fill: i < 7 ? "var(--accent)" : i < 30 ? "var(--line)" : "none",
          stroke: i >= 30 ? "var(--muted)" : "none",
          "stroke-width": 2,
        }),
      );
    await loadCase();
  } catch (e) {
    $("#loading").replaceChildren();
    const message = document.createElement("p");
    message.textContent = `Study index unavailable (${e.message}). No result is shown.`;
    const retry = document.createElement("button");
    retry.textContent = "Retry study index";
    retry.onclick = init;
    $("#loading").append(message, retry);
  }
}
init();
