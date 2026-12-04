
(() => {
  "use strict";

  const INITIAL = {
    A: [6, 7],
    B: [4, 4, 8, 6],
    C: [4, 6, 8, 8],
    D: [8, 1, 8, 5]
  };

  const PREVIOUS = {
    A: [6],
    B: [4, 4, 8],
    C: [4, 6, 8],
    D: [8, 1, 8]
  };

  const KEYS = ["A", "B", "C", "D"];

  let marks = clone(INITIAL);
  let baseline = 92;
  let sensitivity = 100;
  let toastTimer;

  const $ = id => document.getElementById(id);

  function clone(obj) {
    return JSON.parse(JSON.stringify(obj));
  }

  // ==========================================
  // STATISTICAL FUNCTIONS
  // ==========================================

  const average = a =>
    a.reduce((s, v) => s + v, 0) / a.length;

  const median = a => {
    const s = [...a].sort((x, y) => x - y);
    const n = s.length;

    return n % 2
      ? s[(n - 1) / 2]
      : (s[n / 2 - 1] + s[n / 2]) / 2;
  };

  const variance = a =>
    a.reduce((s, v) => s + (v - average(a)) ** 2, 0) / a.length;

  const sd = a =>
    Math.sqrt(variance(a));

  const mode = a => {
    const counts = new Map();

    a.forEach(v => {
      counts.set(v, (counts.get(v) || 0) + 1);
    });

    const max = Math.max(...counts.values());

    return [...counts]
      .filter(([, n]) => n === max)
      .map(([v]) => v)
      .join(", ");
  };

  const quartiles = a => {
    const s = [...a].sort((x, y) => x - y);
    const mid = Math.floor(s.length / 2);

    return [
      median(s.slice(0, mid)),
      median(s.slice(Math.ceil(s.length / 2)))
    ];
  };

  const fmt = (v, n = 2) =>
    Number(v).toFixed(n);

  const signed = (v, n = 2) =>
    `${v >= 0 ? "+" : ""}${fmt(v, n)}`;

  const allMarks = () =>
    KEYS.flatMap(k => marks[k]);

  const previousAll = () =>
    KEYS.flatMap(k => PREVIOUS[k]);

  // ==========================================
  // MAIN GRADE CALCULATION
  // ==========================================

  function calculate() {
    const old = {};
    const current = {};
    const change = {};

    KEYS.forEach(k => {
      old[k] = average(PREVIOUS[k]);
      current[k] = average(marks[k]);
      change[k] = current[k] - old[k];
    });

    const mean = average(
      KEYS.map(k => change[k])
    );

    const adjustment = (mean / 8) * sensitivity;

    const estimate = Math.max(
      0,
      Math.min(100, baseline + adjustment)
    );

    const total = KEYS.reduce(
      (s, k) => s + Math.floor(current[k]),
      0
    );

    return {
      old,
      current,
      change,
      mean,
      adjustment,
      estimate,
      total
    };
  }

  // ==========================================
  // CRITERION EDITOR
  // ==========================================

  function renderCriteria() {
    const root = $("criteriaGrid");

    root.innerHTML = KEYS.map(k => {
      const a = marks[k];
      const avg = average(a);
      const change = avg - average(PREVIOUS[k]);

      return `
        <article class="criterion-card">

          <div class="criterion-top">

            <div class="criterion-name">
              <span class="criterion-letter">${k}</span>

              <div>
                <h3>Criterion ${k}</h3>
                <p>
                  ${a.length} assessment${a.length === 1 ? "" : "s"}
                  · equal weighting
                </p>
              </div>
            </div>

            <div class="average-value">
              ${fmt(avg)}
              <small>Average / 8</small>
            </div>

          </div>

          <div class="assessment-list">

            ${a.map((v, i) => `
              <div class="assessment-row">

                <label for="mark-${k}-${i}">
                  Assessment ${i + 1}
                </label>

                <input
                  id="mark-${k}-${i}"
                  type="range"
                  min="0"
                  max="8"
                  step="1"
                  value="${v}"
                  data-criterion="${k}"
                  data-index="${i}"
                  aria-label="Criterion ${k}, assessment ${i + 1}"
                >

                <span class="assessment-value">
                  ${v}
                </span>

                <button
                  class="remove-mark"
                  data-remove="${k}"
                  data-index="${i}"
                  ${a.length === 1 ? "disabled" : ""}
                  aria-label="Remove assessment ${i + 1} from criterion ${k}"
                  title="Remove assessment"
                >×</button>

              </div>
            `).join("")}

          </div>

          <button class="add-test" data-add="${k}">
            ＋ Add test <span>· starts at 6</span>
          </button>

          <div class="criterion-footer">
            <span>Change from previous average</span>

            <strong class="${change >= 0 ? "positive" : "negative"}">
              ${signed(change)}
            </strong>
          </div>

        </article>
      `;
    }).join("");

    $("assessmentCount").textContent =
      `${allMarks().length} assessments`;

    // Assessment sliders

    root.querySelectorAll('input[type="range"]')
      .forEach(input => {

        input.addEventListener("input", e => {
          const k = e.target.dataset.criterion;
          const i = Number(e.target.dataset.index);

          marks[k][i] = Number(e.target.value);

          e.target.nextElementSibling.textContent =
            e.target.value;

          update(false);
        });

      });

    // Add assessment buttons

    root.querySelectorAll("[data-add]")
      .forEach(btn => {

        btn.addEventListener("click", () => {
          marks[btn.dataset.add].push(6);
          update();
        });

      });

    // Remove assessment buttons

    root.querySelectorAll("[data-remove]")
      .forEach(btn => {

        btn.addEventListener("click", () => {
          const k = btn.dataset.remove;

          if (marks[k].length > 1) {
            marks[k].splice(
              Number(btn.dataset.index),
              1
            );

            update();
          }
        });

      });
  }

  // ==========================================
  // RESULTS PANEL
  // ==========================================

  function renderHero(c) {
    $("estimatedGrade").innerHTML =
      `${fmt(c.estimate)}<span>%</span>`;

    $("gradeChange").textContent =
      `${signed(c.adjustment, 3)} pp`;

    $("gradeChange").className =
      c.adjustment >= 0 ? "positive" : "negative";

    $("baselineSummary").textContent =
      `${fmt(baseline)}%`;

    $("meanChangeSummary").textContent =
      signed(c.mean, 4);

    $("sensitivitySummary").textContent =
      `${sensitivity}%`;

    $("gradeTrackFill").style.width =
      `${c.estimate}%`;

    $("mypTotal").textContent = c.total;

    $("totalBars").innerHTML = KEYS.map(k => {
      const f = Math.floor(c.current[k]);

      return `
        <div>
          <span>${k}</span>
          <i>
            <b style="width:${f / 8 * 100}%"></b>
          </i>
          <strong>${f}</strong>
        </div>
      `;
    }).join("");

    $("sensitivityValue").textContent =
      `${sensitivity}%`;

    const descriptions = {
      0: "Criterion changes have no effect.",
      50: "Half of the calculated effect.",
      100: "Full calculated effect.",
      150: "1.5 times the calculated effect."
    };

    $("sensitivityDescription").textContent =
      descriptions[sensitivity] ||
      `${fmt(sensitivity / 100, 2)} times the calculated effect.`;
  }

  // ==========================================
  // STATISTICAL DASHBOARD
  // ==========================================

  function statTile(label, value, sub = "") {
    return `
      <div class="stat-tile">
        <span>${label}</span>
        <strong>${value}</strong>
        ${sub ? `<small>${sub}</small>` : ""}
      </div>
    `;
  }

  function renderStats(c) {
    const all = allMarks();
    const old = previousAll();

    const [q1, q3] = quartiles(all);

    // Summary statistics

    $("statGrid").innerHTML = [
      statTile(
        "Assessment mean",
        fmt(average(all), 3),
        "MYP levels"
      ),

      statTile(
        "Median",
        fmt(median(all), 2),
        "Central assessment value"
      ),

      statTile(
        "Population SD",
        fmt(sd(all), 3),
        "Consistency measure"
      ),

      statTile(
        "Interquartile range",
        fmt(q3 - q1, 2),
        "Middle 50% spread"
      )
    ].join("");

    $("datasetN").textContent = all.length;

    // Overall dataset comparison

    const rows = [
      ["Number of assessments", all.length, old.length],
      ["Mean", fmt(average(all), 3), fmt(average(old), 3)],
      ["Median", fmt(median(all), 2), fmt(median(old), 2)],
      ["Mode", mode(all), mode(old)],
      ["Minimum", Math.min(...all), Math.min(...old)],
      ["Maximum", Math.max(...all), Math.max(...old)],

      [
        "Range",
        Math.max(...all) - Math.min(...all),
        Math.max(...old) - Math.min(...old)
      ],

      [
        "Population variance",
        fmt(variance(all), 3),
        fmt(variance(old), 3)
      ],

      [
        "Population standard deviation",
        fmt(sd(all), 3),
        fmt(sd(old), 3)
      ],

      [
        "First quartile (Q1)",
        fmt(q1, 2),
        fmt(quartiles(old)[0], 2)
      ],

      [
        "Third quartile (Q3)",
        fmt(q3, 2),
        fmt(quartiles(old)[1], 2)
      ],

      [
        "IQR",
        fmt(q3 - q1, 2),
        fmt(quartiles(old)[1] - quartiles(old)[0], 2)
      ],

      [
        "Total assessment points",
        all.reduce((s, v) => s + v, 0),
        old.reduce((s, v) => s + v, 0)
      ]
    ];

    $("datasetStats").innerHTML =
      rows.map(r => `
        <tr>
          <td>${r[0]}</td>
          <td>${r[1]}</td>
          <td>${r[2]}</td>
        </tr>
      `).join("");

    // Individual criterion statistics

    const statDefs = [
      ["Assessments", k => marks[k].length],
      ["Mean", k => fmt(average(marks[k]), 2)],
      ["Median", k => fmt(median(marks[k]), 2)],
      ["Mode", k => mode(marks[k])],
      ["Minimum", k => Math.min(...marks[k])],
      ["Maximum", k => Math.max(...marks[k])],

      [
        "Range",
        k => Math.max(...marks[k]) - Math.min(...marks[k])
      ],

      ["Variance", k => fmt(variance(marks[k]), 2)],
      ["Population SD", k => fmt(sd(marks[k]), 2)],

      ["Q1", k => fmt(quartiles(marks[k])[0], 2)],
      ["Q3", k => fmt(quartiles(marks[k])[1], 2)],

      [
        "IQR",
        k => fmt(
          quartiles(marks[k])[1] -
          quartiles(marks[k])[0],
          2
        )
      ]
    ];

    $("criterionStats").innerHTML =
      statDefs.map(([name, fn]) => `
        <tr>
          <td>${name}</td>
          ${KEYS.map(k => `<td>${fn(k)}</td>`).join("")}
        </tr>
      `).join("");

    // Calculation breakdown

    $("calculationRows").innerHTML =
      KEYS.map(k => `
        <tr>
          <td>Criterion ${k}</td>
          <td>${fmt(c.old[k], 4)}</td>
          <td>${fmt(c.current[k], 4)}</td>
          <td class="${c.change[k] >= 0 ? "positive" : "negative"}">
            ${signed(c.change[k], 4)}
          </td>
          <td>${Math.floor(c.current[k])}</td>
        </tr>
      `).join("") +

      `
        <tr>
          <td><b>Total / mean</b></td>
          <td>—</td>
          <td>—</td>
          <td><b>${signed(c.mean, 4)} mean</b></td>
          <td><b>${c.total}/32</b></td>
        </tr>
      `;

    $("equationResult").innerHTML = `
      Mean criterion change =
      (${KEYS.map(k => signed(c.change[k], 4)).join(" + ")})
      ÷ 4 = <b>${signed(c.mean, 4)}</b>

      <br>

      Percentage-point adjustment =
      (${fmt(c.mean, 4)} ÷ 8) × ${sensitivity}%
      = <b>${signed(c.adjustment, 4)} pp</b>

      <br>

      Estimated grade =
      ${fmt(baseline, 2)} + (${fmt(c.adjustment, 4)})
      = <strong>${fmt(c.estimate, 4)}%</strong>

      <br>

      Rounded MYP total =
      ${KEYS.map(k => Math.floor(c.current[k])).join(" + ")}
      = <strong>${c.total}/32</strong>
    `;
  }

  // ==========================================
  // CANVAS GRAPH UTILITIES
  // ==========================================

  function setupCanvas(canvas) {
    const rect = canvas.getBoundingClientRect();
    const dpr = window.devicePixelRatio || 1;

    const width = Math.max(280, rect.width);
    const height = 230;

    canvas.width = Math.round(width * dpr);
    canvas.height = Math.round(height * dpr);

    const ctx = canvas.getContext("2d");

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    return {
      ctx,
      w: width,
      h: height
    };
  }

  function drawAxes(ctx, w, h, max = 8, min = 0) {
    const left = 34;
    const right = 12;
    const top = 15;
    const bottom = 29;

    const plotH = h - top - bottom;
    const plotW = w - left - right;

    ctx.font = "10px DM Sans";
    ctx.textAlign = "right";
    ctx.textBaseline = "middle";

    const step = max <= 4 ? 1 : 2;

    for (let v = min; v <= max; v += step) {
      const y =
        top + (max - v) / (max - min) * plotH;

      ctx.strokeStyle = "#eceef2";
      ctx.lineWidth = 1;

      ctx.beginPath();
      ctx.moveTo(left, y);
      ctx.lineTo(w - right, y);
      ctx.stroke();

      ctx.fillStyle = "#a0a2aa";
      ctx.fillText(v, left - 9, y);
    }

    return {
      left,
      right,
      top,
      bottom,
      plotH,
      plotW
    };
  }

  function rounded(ctx, x, y, w, h, r) {
    if (w <= 0 || h <= 0) return;

    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }

  // ==========================================
  // GRAPH 1: CRITERION TRAJECTORY
  // ==========================================

  function drawLineChart(id, c) {
    const { ctx, w, h } =
      setupCanvas($(id));

    const a = drawAxes(ctx, w, h, 8);

    const xs = KEYS.map((_, i) =>
      a.left + a.plotW * (i / (KEYS.length - 1))
    );

    const y = v =>
      a.top + (8 - v) / 8 * a.plotH;

    ctx.textAlign = "center";
    ctx.fillStyle = "#8e929b";
    ctx.font = "11px DM Sans";

    KEYS.forEach((k, i) => {
      ctx.fillText(k, xs[i], h - 9);
    });

    const series = [
      {
        values: KEYS.map(k => c.old[k]),
        color: "#aeb7c6"
      },
      {
        values: KEYS.map(k => c.current[k]),
        color: "#4f83d0"
      }
    ];

    series.forEach(s => {
      ctx.strokeStyle = s.color;
      ctx.lineWidth = 2.5;
      ctx.lineJoin = "round";

      ctx.beginPath();

      s.values.forEach((v, i) => {
        if (i) {
          ctx.lineTo(xs[i], y(v));
        } else {
          ctx.moveTo(xs[i], y(v));
        }
      });

      ctx.stroke();

      s.values.forEach((v, i) => {
        ctx.beginPath();
        ctx.arc(xs[i], y(v), 4, 0, Math.PI * 2);

        ctx.fillStyle = s.color;
        ctx.fill();

        ctx.strokeStyle = "#fff";
        ctx.lineWidth = 2;
        ctx.stroke();
      });
    });
  }

  // ==========================================
  // GRAPH 2: GROUPED AVERAGE BARS
  // ==========================================

  function drawGroupedBars(id, c) {
    const { ctx, w, h } =
      setupCanvas($(id));

    const a = drawAxes(ctx, w, h, 8);

    const group = a.plotW / 4;
    const bw = Math.min(23, group * 0.25);

    const y = v =>
      a.top + (8 - v) / 8 * a.plotH;

    ctx.textAlign = "center";
    ctx.font = "11px DM Sans";
    ctx.fillStyle = "#8e929b";

    KEYS.forEach((k, i) => {
      const center = a.left + group * (i + 0.5);

      [
        [c.old[k], "#b9c2d0", -bw - 2],
        [c.current[k], "#5c88d0", 2]
      ].forEach(([v, color, offset]) => {
        ctx.fillStyle = color;

        const yy = y(v);

        rounded(
          ctx,
          center + offset,
          yy,
          bw,
          Math.max(0, a.top + a.plotH - yy),
          5
        );
      });

      ctx.fillStyle = "#8e929b";
      ctx.fillText(k, center, h - 9);
    });
  }

  // ==========================================
  // GRAPH 3: SCORE DISTRIBUTION
  // ==========================================

  function drawDistribution(id) {
    const { ctx, w, h } =
      setupCanvas($(id));

    const all = allMarks();

    const counts = Array.from(
      { length: 9 },
      (_, i) => all.filter(v => v === i).length
    );

    const max = Math.max(3, ...counts);

    const a = drawAxes(ctx, w, h, max, 0);

    const group = a.plotW / 9;
    const bw = group * 0.58;

    ctx.textAlign = "center";
    ctx.font = "10px DM Sans";

    counts.forEach((v, i) => {
      const barH = v / max * a.plotH;

      const x =
        a.left + group * i + (group - bw) / 2;

      const y =
        a.top + a.plotH - barH;

      ctx.fillStyle = "#83a0d3";

      rounded(ctx, x, y, bw, barH, 4);

      ctx.fillStyle = "#92959d";
      ctx.fillText(i, x + bw / 2, h - 9);
    });
  }

  // ==========================================
  // GRAPH 4: CRITERION CHANGE
  // ==========================================

  function drawChange(id, c) {
    const { ctx, w, h } =
      setupCanvas($(id));

    const max = Math.max(
      1,
      ...KEYS.map(k => Math.abs(c.change[k]))
    );

    const range = max * 1.2;

    const a = drawAxes(
      ctx,
      w,
      h,
      range,
      -range
    );

    const zero =
      a.top + a.plotH / 2;

    const group = a.plotW / 4;
    const bw = Math.min(36, group * 0.48);

    ctx.strokeStyle = "#cfd2d9";
    ctx.beginPath();
    ctx.moveTo(a.left, zero);
    ctx.lineTo(w - a.right, zero);
    ctx.stroke();

    ctx.textAlign = "center";
    ctx.font = "11px DM Sans";

    KEYS.forEach((k, i) => {
      const v = c.change[k];

      const bh =
        Math.abs(v) / (2 * range) * a.plotH;

      const x =
        a.left + group * (i + 0.5) - bw / 2;

      const y = v >= 0 ? zero - bh : zero;

      ctx.fillStyle =
        v >= 0 ? "#65aa85" : "#c87c7c";

      rounded(ctx, x, y, bw, bh, 5);

      ctx.fillStyle = "#92959d";
      ctx.fillText(k, x + bw / 2, h - 9);
    });
  }

  // ==========================================
  // GRAPH 5: CONSISTENCY PROFILE
  // ==========================================

  function drawConsistency(id) {
    const { ctx, w, h } =
      setupCanvas($(id));

    const vals = KEYS.map(k => sd(marks[k]));

    const max = Math.max(1, ...vals) * 1.15;

    const a = drawAxes(ctx, w, h, max, 0);

    const group = a.plotW / 4;
    const bw = Math.min(37, group * 0.48);

    ctx.textAlign = "center";
    ctx.font = "11px DM Sans";

    vals.forEach((v, i) => {
      const bh = v / max * a.plotH;

      const x =
        a.left + group * (i + 0.5) - bw / 2;

      const y =
        a.top + a.plotH - bh;

      ctx.fillStyle = "#91a5c8";

      rounded(ctx, x, y, bw, bh, 5);

      ctx.fillStyle = "#92959d";
      ctx.fillText(KEYS[i], x + bw / 2, h - 9);
    });
  }

  // ==========================================
  // RENDER ALL GRAPHS
  // ==========================================

  function renderCharts(c) {
    drawLineChart("trajectoryChart", c);
    drawGroupedBars("averageChart", c);
    drawDistribution("distributionChart");
    drawChange("changeChart", c);
    drawConsistency("consistencyChart");
  }

  // ==========================================
  // MAIN UPDATE FUNCTION
  // ==========================================

  function update(rebuild = true) {
    const c = calculate();

    if (rebuild) {
      renderCriteria();
    }

    renderHero(c);
    renderStats(c);

    requestAnimationFrame(() => {
      renderCharts(c);
    });
  }

  // ==========================================
  // TOAST NOTIFICATION
  // ==========================================

  function showToast(message) {
    const t = $("toast");

    t.textContent = message;
    t.classList.add("show");

    clearTimeout(toastTimer);

    toastTimer = setTimeout(() => {
      t.classList.remove("show");
    }, 2400);
  }

  // ==========================================
  // RESET
  // ==========================================

  function reset() {
    marks = clone(INITIAL);
    baseline = 92;
    sensitivity = 100;

    $("baselineInput").value = "92";
    $("sensitivityInput").value = "100";

    $("calculationContent").hidden = true;

    $("calculationToggle")
      .setAttribute("aria-expanded", "false");

    $("calculationToggle")
      .querySelector("b")
      .textContent = "Show calculation breakdown";

    update();

    showToast(
      "Calculator restored to original values."
    );
  }

  // ==========================================
  // EVENT LISTENERS
  // ==========================================

  $("baselineInput").addEventListener(
    "input",
    e => {
      const value = e.target.value;

      if (value === "") return;

      const n = Number(value);

      if (Number.isFinite(n)) {
        baseline = Math.max(0, Math.min(100, n));
        update(false);
      }
    }
  );

  $("baselineInput").addEventListener(
    "change",
    e => {
      if (e.target.value === "") {
        baseline = 0;
        e.target.value = "0";
      } else {
        baseline = Math.max(
          0,
          Math.min(100, Number(e.target.value))
        );

        e.target.value = String(baseline);
      }

      update(false);
    }
  );

  $("sensitivityInput").addEventListener(
    "input",
    e => {
      sensitivity = Number(e.target.value);
      update(false);
    }
  );

  // Calculation disclosure

  $("calculationToggle").addEventListener(
    "click",
    () => {
      const content = $("calculationContent");
      const open = content.hidden;

      content.hidden = !open;

      $("calculationToggle")
        .setAttribute("aria-expanded", String(open));

      $("calculationToggle")
        .querySelector("b")
        .textContent = open
          ? "Hide calculation breakdown"
          : "Show calculation breakdown";
    }
  );

  // Reset dialog

  const dialog = $("resetDialog");

  $("resetButton").addEventListener(
    "click",
    () => dialog.showModal()
  );

  $("footerReset").addEventListener(
    "click",
    () => dialog.showModal()
  );

  $("cancelReset").addEventListener(
    "click",
    () => dialog.close()
  );

  $("confirmReset").addEventListener(
    "click",
    () => {
      dialog.close();
      reset();
    }
  );

  // Responsive graph redraw

  let resizeTimer;

  window.addEventListener("resize", () => {
    clearTimeout(resizeTimer);

    resizeTimer = setTimeout(() => {
      renderCharts(calculate());
    }, 120);
  });

  // ==========================================
  // INITIALIZE APPLICATION
  // ==========================================

  update();

})();
