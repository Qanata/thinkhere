// All measurements are part of this page. Comparing models never calls an inference service.
(() => {
  "use strict";
  const byId = id => document.getElementById(id);
  const theme = byId("theme");
  const root = document.documentElement;
  function revealLinkedSection() {
    if (["#passages", "#arithmetic", "#tasks", "#json-example", "#inkling-repeats"].includes(location.hash)) {
      byId(location.hash.slice(1)).open = true;
    }
  }
  window.addEventListener("hashchange", revealLinkedSection);
  revealLinkedSection();
  function themeLabel() {
    const next = root.dataset.theme === "dark" ? "light" : "dark";
    theme.setAttribute("aria-label", `Switch to ${next} theme`);
  }
  theme.hidden = false;
  themeLabel();
  theme.addEventListener("click", () => {
    root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
    themeLabel();
    try { localStorage.setItem("thinkhere-theme", root.dataset.theme); } catch {}
  });

  const notes = {
    core: "Each correct answer earns one point across eight kinds of text questions.",
    practical: "One AI reviewer scored four checks for each of eight everyday tasks using the same rubric.",
    complete: "Each task must meet all four requirements. One AI reviewer scored the answers.",
    simple_images: "Color, shape and chart questions. We checked the requested answer format as well as the fact.",
    table_images: "Two lookups per screenshot across four tables. Only models that accept images appear.",
    arc_easy: "Correct initial answer letters on the first 32 AI2 ARC Easy test questions.",
    arc_challenge: "Correct initial answer letters on the first 32 AI2 ARC Challenge test questions.",
    reading: "Find one fact in each of four passages. The reply must give only the name, within eight tokens.",
    math: "Eight word problems. The reply must give only the numerical result.",
    logic: "Six short reasoning puzzles with fixed answers.",
    json: "Six answers that must parse as JSON and match the expected data.",
    format: "Six instructions that require an exact response, including spelling and punctuation.",
    code: "Six predictions of what code prints. We did not run model-generated programs.",
    language: "Six short language questions with fixed acceptable answers.",
    context: "Six checks on following supplied instructions and remembering details.",
    explain: "Six short explanations checked for required terms. This can miss factual errors."
  };
  const timing = {
    visible: ["First text", 1, "Time from Send to the first visible answer text. Lower is faster."],
    chars: ["Chars/s", -1, "Visible characters divided by total reply time, including the initial wait. Higher is faster."],
    decode: ["Tokens/s", -1, "Verified tokens after the first per second of decoding. Token sizes differ across families. Higher is faster."],
    elapsed: ["Finish", 1, "Time from Send to the end of the reply. Each writing prompt had a 64-token limit."],
    cold: ["First load", 1, "One download per model, from Load to chat ready. Timing includes setup and depends on the connection."],
    restart: ["Reload", 1, "Time from Load to chat ready with saved model files. Three sessions per model. Lower is faster."]
  };

  const data = JSON.parse(byId("metrics").textContent);
  const body = byId("measurements");
  const rows = new Map(Array.from(body.rows, tr => [tr.dataset.id, tr]));
  const task = byId("task"), measure = byId("timing"), budget = byId("budget"), vision = byId("vision");
  const headers = document.querySelectorAll(".comparison th[data-sort]");
  let sort = "score", direction = -1, wantsImages = false;

  function showValue(num, key) {
    if (num == null) return "—";
    if (key === "cold") {
      const seconds = Math.round(num / 1000);
      return `${Math.floor(seconds / 60)}m ${String(seconds % 60).padStart(2, "0")}s`;
    }
    return key === "chars" || key === "decode" ? num.toFixed(1)
      : num < 1000 ? Math.round(num) + " ms" : (num / 1000).toFixed(2) + " s";
  }

  function update() {
    const test = task.value, key = measure.value;
    const needsImages = test === "simple_images" || test === "table_images";
    vision.checked = wantsImages || needsImages;
    vision.disabled = needsImages;
    byId("task-note").textContent = notes[test];
    byId("speed-note").textContent = timing[key][2];
    byId("chart-key").hidden = key === "cold";
    const limit = Number(budget.value) * 1e9;
    const models = data.filter(m => (!limit || m.bytes <= limit) && (!vision.checked || m.vision));
    const max = Math.max(1, ...data.map(m => m.speed[key][2] || 0));

    function value(m) {
      if (sort === "timing") return m.speed[key][1];
      if (sort === "score") return m.scores[test][0];
      if (sort === "size") return m.bytes;
      return m.name;
    }
    models.sort((a, b) => {
      const x = value(a), y = value(b);
      if (x == null || y == null) return Number(x == null) - Number(y == null);
      const diff = sort === "name" ? x.localeCompare(y, "en", { numeric: true }) : x - y;
      return direction * diff || a.bytes - b.bytes;
    });

    for (const th of headers) {
      if (th.dataset.sort === "timing") th.querySelector("button").textContent = timing[key][0];
      if (th.dataset.sort === sort) th.setAttribute("aria-sort", direction === 1 ? "ascending" : "descending");
      else th.removeAttribute("aria-sort");
    }
    const fragment = document.createDocumentFragment();
    for (const m of models) {
      const tr = rows.get(m.key);
      const [score, total] = m.scores[test];
      tr.querySelector(".points").textContent = `${score}/${total}`;
      tr.querySelector(".bar").style.setProperty("--fill", `${100 * score / total}%`);
      const [low, mid, high] = m.speed[key];
      const range = tr.querySelector(".range");
      const cell = tr.querySelector(".time");
      const spread = mid == null ? "Unavailable" : key === "cold" ? "Single initial load" :
        `Middle half from ${showValue(low, key)} to ${showValue(high, key)}`;
      tr.querySelector(".value").textContent = showValue(mid, key);
      tr.querySelector(".spread").textContent = spread;
      cell.title = spread;
      range.hidden = mid == null || key === "cold";
      for (const [side, v] of [["low", low], ["mid", mid], ["high", high]])
        range.style.setProperty("--" + side, `${100 * v / max}%`);
      fragment.appendChild(tr);
    }
    body.replaceChildren(fragment);
    byId("shown").textContent = `${models.length} of ${data.length} models`;
  }

  for (const th of headers) {
    const key = th.dataset.sort;
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = th.textContent;
    button.addEventListener("click", () => {
      direction = sort === key ? -direction : key === "timing" ? timing[measure.value][1]
        : key === "score" ? -1 : 1;
      sort = key;
      update();
    });
    th.replaceChildren(button);
  }
  task.addEventListener("change", () => {
    sort = "score";
    direction = -1;
    update();
  });
  measure.addEventListener("change", () => {
    sort = "timing";
    direction = timing[measure.value][1];
    update();
  });
  budget.addEventListener("change", update);
  vision.addEventListener("change", () => { wantsImages = vision.checked; update(); });
  update();
  byId("controls").hidden = false;

  // Read the captured replies locally. The model output is always plain text.
  const samples = byId("reply-samples");
  if (!samples) return;
  const examples = new Map(JSON.parse(samples.textContent).map(item => [item.item, item]));
  const example = byId("reply-choice");
  const peer = byId("reply-peer");
  function node(tag, text) {
    const el = document.createElement(tag);
    el.textContent = text;
    return el;
  }
  function showReplies() {
    const item = examples.get(example.value);
    const pair = [item.replies[0], item.replies[Number(peer.value)]];
    const history = item.history.map(([role, text]) => (role === "user" ? "You" : "Assistant") + " · " + text);
    byId("reply-question").textContent = [...history, item.prompt].join("\n\n");
    const cards = pair.map(reply => {
      const article = document.createElement("article");
      const cutoff = reply.at_limit ? ` · Reached ${item.limit} tokens` : "";
      article.append(node("h3", reply.model), node("small", reply.result + cutoff));
      const pre = document.createElement("pre");
      pre.append(node("code", reply.answer));
      article.append(pre);
      if (item.criteria) {
        const list = document.createElement("ul");
        item.criteria.forEach((criterion, i) => {
          const li = document.createElement("li");
          li.append(node("strong", reply.met[i] ? "Met" : "Missed"), " · ", criterion);
          list.append(li);
        });
        article.append(list);
      }
      return article;
    });
    byId("reply-cards").replaceChildren(...cards);
    byId("reply-note").textContent = item.criteria
      ? "One AI reviewer scored each requirement. All four had to pass for a complete task. We read code without running it."
      : "Expected data · " + JSON.stringify(item.expected) +
        "\nWe checked the whole reply. A Markdown code block fails even if it contains the right data.";
    byId("reply-status").textContent = [item.title, ...pair.map(r => r.model + " · " + r.result)].join(". ");
  }
  example.addEventListener("change", showReplies);
  peer.addEventListener("change", showReplies);
  showReplies();
  byId("reply-controls").hidden = false;
})();
