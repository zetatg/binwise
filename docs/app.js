import { KNN } from "./knn.js";
import { CATEGORIES, lookup } from "./bins.js";
import { loadModel, embed, isReady } from "./model.js";

const $ = (id) => document.getElementById(id);
const store = {
  get(k) { try { return JSON.parse(localStorage.getItem("binwise:" + k)); } catch { return null; } },
  set(k, v) { try { localStorage.setItem("binwise:" + k, JSON.stringify(v)); } catch { /* private mode */ } },
  del(k) { try { localStorage.removeItem("binwise:" + k); } catch { /* ignore */ } },
};

const saved = store.get("model");
const knn = saved ? KNN.fromJSON(saved) : new KNN();
let mode = "teach";       // "teach" | "id"
let selected = CATEGORIES[0].id;
let hasShot = false;      // is there a captured frame ready to use?
let stream = null;

// ---------- status ----------
function status(text, warn = false) {
  $("status").textContent = text;
  $("status").className = "status" + (warn ? " warn" : "");
}

// ---------- category list ----------
function buildCats() {
  $("cats").innerHTML = "";
  for (const c of CATEGORIES) {
    const n = knn.countFor(c.id);
    const el = document.createElement("button");
    el.className = "cat";
    el.style.setProperty("--c", c.color);
    el.dataset.id = c.id;
    el.setAttribute("aria-pressed", String(c.id === selected));
    el.innerHTML = `<span class="n">${c.name}</span><span class="count ${n ? "has" : ""}">${n}</span>`;
    el.addEventListener("click", () => { selected = c.id; buildCats(); });
    $("cats").append(el);
  }
}

function trainedCategories() {
  return knn.labels().filter((l) => knn.countFor(l) >= 1).length;
}

function refreshIdState() {
  const ready = trainedCategories() >= 2;
  $("identify").disabled = !ready || !hasShot;
  $("idHint").textContent = !ready
    ? "Teach at least two categories first."
    : hasShot ? "Tap Identify." : "Capture or upload a photo, then tap Identify.";
}

// ---------- capture ----------
function showShot(src) {
  $("shot").src = src;
  $("shot").hidden = false;
  $("cam").hidden = true;
  $("placeholder").hidden = true;
  hasShot = true;
}

async function featureOfCurrentShot() {
  // embed whichever element holds the current frame
  const source = !$("cam").hidden ? $("cam") : $("shot");
  return embed(source);
}

$("file").addEventListener("change", (e) => {
  const f = e.target.files[0];
  if (!f) return;
  stopCamera();
  showShot(URL.createObjectURL(f));
  $("snap").hidden = true;
  onFrameReady();
});

$("camBtn").addEventListener("click", async () => {
  try {
    stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
    $("cam").srcObject = stream;
    await $("cam").play();
    $("cam").hidden = false;
    $("shot").hidden = true;
    $("placeholder").hidden = true;
    $("snap").hidden = false;
    hasShot = false;
    status("");
  } catch {
    status("No camera available — use Upload instead.", true);
  }
});

function stopCamera() {
  if (stream) { stream.getTracks().forEach((t) => t.stop()); stream = null; }
}

$("snap").addEventListener("click", () => {
  const v = $("cam"), c = $("work");
  c.width = v.videoWidth || 224; c.height = v.videoHeight || 224;
  c.getContext("2d").drawImage(v, 0, 0, c.width, c.height);
  showShot(c.toDataURL("image/jpeg"));
  onFrameReady();
});

// In teach mode a captured frame is added to the selected category straight away.
async function onFrameReady() {
  if (mode === "teach") await addSample();
  else refreshIdState();
}

async function addSample() {
  if (!hasShot) return;
  try {
    status("Learning…");
    const vec = await featureOfCurrentShot();
    const n = knn.add(selected, vec);
    store.set("model", knn.toJSON());
    buildCats();
    status(`Added to ${lookup(selected).name} (${n} photo${n > 1 ? "s" : ""}). Add more, or switch category.`);
    hasShot = false;
  } catch (e) {
    status("Couldn't process that image: " + e.message, true);
  }
}

// ---------- identify ----------
$("identify").addEventListener("click", async () => {
  try {
    status("Thinking…");
    const vec = await featureOfCurrentShot();
    const guess = knn.predict(vec, 5);
    status("");
    showResult(guess);
    hasShot = false;
    refreshIdState();
  } catch (e) {
    status("Couldn't process that image: " + e.message, true);
  }
});

function showResult(guess) {
  const box = $("result");
  if (!guess) { box.hidden = true; return; }
  const cat = lookup(guess.label);
  const pct = Math.round(guess.confidence * 100);
  const unsure = guess.confidence < 0.55 || guess.bestSimilarity < 0.6;
  box.style.setProperty("--c", cat.color);
  box.innerHTML = `
    <div class="top">
      <div class="name">${cat.name}</div>
      <div class="conf">${pct}% confident${unsure && cat.recyclable ? " — not sure, double-check" : ""}${guess.runnerUp && guess.confidence < 0.75 ? ` · or ${lookup(guess.runnerUp).name}?` : ""}</div>
      <div class="meter"><span style="width:${pct}%"></span></div>
    </div>
    <div class="ex">Looks like: ${cat.examples}</div>
    <div class="bin">${cat.bin}</div>
    <div class="note">${cat.note}</div>`;
  box.hidden = false;
}

// ---------- tabs ----------
function setMode(m) {
  mode = m;
  $("tab-teach").setAttribute("aria-selected", String(m === "teach"));
  $("tab-id").setAttribute("aria-selected", String(m === "id"));
  $("teachPanel").hidden = m !== "teach";
  $("idPanel").hidden = m !== "id";
  $("result").hidden = true;
  if (m === "id") refreshIdState();
}
$("tab-teach").addEventListener("click", () => setMode("teach"));
$("tab-id").addEventListener("click", () => setMode("id"));

// ---------- reset ----------
$("reset").addEventListener("click", () => {
  if (!knn.size || confirm("Forget everything binwise has learned?")) {
    knn.clear();
    store.del("model");
    buildCats();
    setMode("teach");
    status("Cleared.");
  }
});

// ---------- start ----------
buildCats();
setMode("teach");
(async () => {
  if (!isReady()) {
    try { await loadModel(status); status(knn.size ? "Model ready. Your training was restored." : "Model ready. Start teaching it."); }
    catch (e) { status("Couldn't load the vision model: " + e.message + ". Check your connection.", true); }
  } else {
    status(knn.size ? "Ready. Training restored." : "Ready.");
  }
})();
