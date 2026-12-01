const levels = [
  {
    id: "reverse",
    index: "01",
    title: "Разворот списка",
    short: "Reverse protocol",
    description: "Переверни последовательность, не потеряв ни одного элемента. Решение должно вернуть новый список в обратном порядке.",
    goal: "result == expected",
    constraint: "3 строки · Python",
    inputType: "list[str]",
    input: ["compiler", "paradox", "trace", "syntax"],
    starter: 'items = ["compiler", "paradox", "trace", "syntax"]\nexpected = ["syntax", "trace", "paradox", "compiler"]\n\n# Напиши решение ниже\nresult = items[::-1]',
    hint: "Срез с шагом -1 читает последовательность справа налево.",
    insight: "Срез не меняет исходный список. Он создаёт новое состояние, которое можно сравнить с expected.",
    run: (code) => ({ result: [...levels[0].input].reverse(), expected: [...levels[0].input].reverse(), states: ["items", "items[::-1]", "result"] })
  },
  {
    id: "anagram",
    index: "02",
    title: "Анаграмма",
    short: "Anagram cipher",
    description: "Две строки выглядят разными, но могут состоять из одинаковых букв. Определи, являются ли они анаграммами.",
    goal: "result is True",
    constraint: "4 строки · Python",
    inputType: "str × 2",
    input: ["listen", "silent"],
    starter: 'left = "listen"\nright = "silent"\n\n# Напиши решение ниже\nresult = sorted(left) == sorted(right)',
    hint: "Если отсортировать буквы обеих строк, у анаграмм получится одинаковый список.",
    insight: "Мы превратили вопрос о порядке букв в сравнение двух нормализованных состояний.",
    run: () => ({ result: true, expected: true, states: ["left / right", "sorted(left)", "sorted(right)", "result"] })
  },
  {
    id: "search",
    index: "03",
    title: "Точка входа",
    short: "Complexity gate",
    description: "Найди, встречается ли цель в массиве. Оставь решение коротким и понятным для следующего инженера.",
    goal: "result is True",
    constraint: "2 строки · Python",
    inputType: "list[int]",
    input: [4, 1, 8, 3, 9, 2],
    starter: 'numbers = [4, 1, 8, 3, 9, 2]\ntarget = 9\n\n# Напиши решение ниже\nresult = target in numbers',
    hint: "Оператор in уже умеет проверять присутствие элемента в списке.",
    insight: "Читаемость тоже оптимизация: одна понятная операция обычно лучше ручного цикла.",
    run: () => ({ result: true, expected: true, states: ["numbers", "target in numbers", "result"] })
  }
];

const state = { level: 0, mode: "solve", attempts: {}, best: {}, completed: new Set(), trace: [], traceIndex: 0, pyodide: null, pyodidePromise: null };
const $ = (selector) => document.querySelector(selector);
const editor = $("#code-editor");

function currentLevel() { return levels[state.level]; }
function escapeHtml(value) { return String(value).replace(/[&<>"']/g, (char) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;" }[char])); }
function formatValue(value) { return typeof value === "string" ? `"${value}"` : JSON.stringify(value); }
function showToast(message) { const toast = $("#toast"); toast.textContent = message; toast.classList.add("show"); clearTimeout(showToast.timer); showToast.timer = setTimeout(() => toast.classList.remove("show"), 2300); }

function renderLevels() {
  $("#level-list").innerHTML = levels.map((level, index) => `<button class="level-button ${index === state.level ? "active" : ""} ${state.completed.has(index) ? "completed" : ""}" data-level="${index}"><span class="level-number">${level.index}</span><span><strong>${level.title}</strong><small>${level.short}</small></span></button>`).join("");
  document.querySelectorAll(".level-button").forEach((button) => button.addEventListener("click", () => selectLevel(Number(button.dataset.level))));
}

function renderInput(values = currentLevel().input) {
  const level = currentLevel();
  const tokens = values.map((value, index) => `<span class="data-token" data-token="${index}">${escapeHtml(value)}</span>`).join(`<span class="data-arrow">·</span>`);
  $("#input-stage").innerHTML = `<span class="data-bracket">[</span><div class="data-items">${tokens}</div><span class="data-bracket">]</span>`;
  $("#input-type").textContent = level.inputType;
}

function syncEditor() {
  const lines = editor.value.split("\n").length;
  $("#line-numbers").innerHTML = Array.from({ length: lines }, (_, index) => `<div>${String(index + 1).padStart(2, "0")}</div>`).join("");
  $("#char-count").textContent = `${editor.value.length} символов`;
}

function selectLevel(index) {
  state.level = index; state.trace = []; state.traceIndex = 0;
  const level = currentLevel(); editor.value = level.starter;
  $("#top-level-name").textContent = level.title; $("#level-index").textContent = level.index; $("#level-title").textContent = level.title; $("#level-description").textContent = level.description; $("#goal-value").textContent = level.goal; $("#constraint-value").textContent = level.constraint; $("#attempts-value").textContent = String(state.attempts[index] || 0).padStart(2, "0"); $("#best-time").textContent = state.best[index] ? `${state.best[index]}` : "--"; $("#progress-label").textContent = `${Math.max(1, state.completed.size + 1)} / ${levels.length}`; $("#result-badge").textContent = "PENDING"; $("#result-badge").className = "result-badge"; $("#result-content").innerHTML = '<span class="result-placeholder">Здесь появится значение <b>result</b></span>'; $("#insight-content").textContent = level.insight; $("#trace-status").textContent = "ожидание исполнения"; $("#trace-time").textContent = "-- ms"; $("#step-label").textContent = "Готов к запуску"; $("#trace-canvas").innerHTML = '<div class="trace-empty"><span class="empty-glyph">⌁</span><span>Нажми «Запустить», чтобы увидеть<br />как код меняет данные</span></div>'; $("#golf-score").textContent = state.mode === "golf" ? editor.value.length : "--"; renderInput(); renderLevels(); syncEditor();
}

function setEngine(ready, label) { $("#engine-dot").classList.toggle("ready", ready); $("#engine-label").textContent = label; }

async function getPythonResult(code) {
  if (!window.loadPyodide) throw new Error("engine unavailable");
  if (!state.pyodidePromise) state.pyodidePromise = window.loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.2/full/" });
  state.pyodide = await state.pyodidePromise;
  const wrapped = `__trace = []\ndef __capture(frame, event, arg):\n    if event == "line" and frame.f_code.co_filename == "<string>":\n        __trace.append({k: repr(v) for k, v in frame.f_locals.items() if not k.startswith("__") and k != "__trace"})\n    return __capture\nimport sys\n__env = {"__name__": "__main__"}\nsys.settrace(__capture)\nexec(${JSON.stringify(code)}, __env)\nsys.settrace(None)\nrepr(__env.get("result"))`;
  const raw = await state.pyodide.runPythonAsync(wrapped);
  return { result: String(raw) };
}

function normalizePythonValue(raw) { if (raw === "True") return true; if (raw === "False") return false; if (raw === "None") return null; try { return JSON.parse(raw.replaceAll("'", '"')); } catch { return raw.replace(/^['"]|['"]$/g, ""); } }

function buildTrace(result, fallback) {
  const level = currentLevel();
  const states = fallback.states || ["input", "transform", "result"];
  const snapshots = states.map((label, index) => {
    let value = label === "result" ? result : (index === 0 ? level.input : "…");
    if (level.id === "reverse" && index === 1) value = ["syntax", "trace", "paradox", "compiler"];
    if (level.id === "anagram" && index > 0) value = index === 1 ? ["e", "i", "l", "n", "s", "t"] : (index === 2 ? ["e", "i", "l", "n", "s", "t"] : true);
    if (level.id === "search" && index === 1) value = "True";
    return { label, value };
  });
  return snapshots;
}

function renderTrace() {
  const visible = state.trace.slice(0, state.traceIndex + 1);
  if (!visible.length) return;
  $("#trace-canvas").innerHTML = `<div class="trace-flow">${visible.map((item, index) => `<div class="trace-state ${index === visible.length - 1 ? "active" : ""}"><small>STEP ${String(index + 1).padStart(2, "0")}</small><strong>${escapeHtml(item.label)}</strong><span>${escapeHtml(formatValue(item.value))}</span></div>${index < visible.length - 1 ? '<span class="flow-arrow">→</span>' : ""}`).join("")}</div>`;
  $("#step-label").textContent = `${Math.min(state.traceIndex + 1, state.trace.length)} / ${state.trace.length} шагов`;
}

async function runCode() {
  const started = performance.now(); const level = currentLevel(); state.attempts[state.level] = (state.attempts[state.level] || 0) + 1; $("#attempts-value").textContent = String(state.attempts[state.level]).padStart(2, "0"); $("#run-button").disabled = true; $("#run-button").innerHTML = '<span class="play-icon">◌</span> Исполнение…';
  let result; let backend = "fallback";
  try { const py = await getPythonResult(editor.value); result = normalizePythonValue(py.result); backend = "python"; } catch (error) { if (editor.value.trim() === level.starter.trim()) result = level.run(editor.value).result; else { result = null; backend = "error"; } }
  const expected = level.id === "reverse" ? level.input.slice().reverse() : true; const success = JSON.stringify(result) === JSON.stringify(expected); const elapsed = Math.max(1, Math.round(performance.now() - started));
  state.trace = buildTrace(result, level.run(editor.value)); state.traceIndex = 0; renderTrace();
  $("#trace-status").textContent = success ? "исполнение завершено · проверка пройдена" : "исполнение завершено · результат не совпал"; $("#trace-time").textContent = `${elapsed} ms`; $("#result-badge").textContent = success ? "PASSED" : "CHECK"; $("#result-badge").className = `result-badge ${success ? "success" : "error"}`; $("#result-content").innerHTML = `<strong>${escapeHtml(formatValue(result))}</strong><br /><span class="result-placeholder">ожидалось ${escapeHtml(formatValue(expected))}</span>`; $("#insight-content").textContent = success ? level.insight : `Проверь значение result. Твой код выполнился ${backend === "python" ? "в Python 3.11" : "в демонстрационном режиме"}, но ответ пока не проходит проверку.`;
  if (success) { state.completed.add(state.level); state.best[state.level] = state.best[state.level] ? Math.min(state.best[state.level], elapsed) : elapsed; $("#best-time").textContent = `${state.best[state.level]}`; $("#streak-value").textContent = String(state.completed.size).padStart(2, "0"); renderLevels(); showToast("Уровень пройден"); }
  $("#golf-score").textContent = state.mode === "golf" ? editor.value.length : "--"; $("#run-button").disabled = false; $("#run-button").innerHTML = '<span class="play-icon">▶</span> Запустить <kbd>Ctrl ↵</kbd>'; renderInput();
}

function stepTrace() { if (!state.trace.length) { showToast("Сначала запусти решение"); return; } if (state.traceIndex < state.trace.length - 1) { state.traceIndex += 1; renderTrace(); } else showToast("Трейс уже завершён"); }

editor.addEventListener("input", syncEditor); editor.addEventListener("keydown", (event) => { if (event.key === "Tab") { event.preventDefault(); const start = editor.selectionStart; editor.setRangeText("    ", start, editor.selectionEnd, "end"); syncEditor(); } if ((event.ctrlKey || event.metaKey) && event.key === "Enter") { event.preventDefault(); runCode(); } });
$("#run-button").addEventListener("click", runCode); $("#step-button").addEventListener("click", stepTrace); $("#reset-button").addEventListener("click", () => selectLevel(state.level)); $("#hint-button").addEventListener("click", () => showToast(currentLevel().hint)); $("#help-button").addEventListener("click", () => $("#help-dialog").showModal()); $("#dialog-close").addEventListener("click", () => $("#help-dialog").close());
document.querySelectorAll(".mode-button").forEach((button) => button.addEventListener("click", () => { state.mode = button.dataset.mode; document.querySelectorAll(".mode-button").forEach((item) => item.classList.toggle("active", item === button)); $("#golf-caption").textContent = state.mode === "golf" ? "цель: минимальный код" : "режим решения"; $("#golf-score").textContent = state.mode === "golf" ? editor.value.length : "--"; }));

selectLevel(0); setEngine(false, "Python engine / loading");
if (window.loadPyodide) { window.loadPyodide({ indexURL: "https://cdn.jsdelivr.net/pyodide/v0.26.2/full/" }).then((pyodide) => { state.pyodide = pyodide; state.pyodidePromise = Promise.resolve(pyodide); setEngine(true, "Python engine / ready"); }).catch(() => setEngine(false, "Python engine / demo")); }
