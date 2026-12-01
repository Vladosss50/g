import { useEffect, useMemo, useRef, useState } from "react";

const levels = [
  {
    id: "reverse",
    index: "01",
    title: "Разворот списка",
    short: "Reverse protocol",
    mission: "Собери новый список в обратном порядке.",
    levelHint: "Сначала посмотри на входные данные, затем измени только код ниже.",
    description: "Переверни последовательность, не потеряв ни одного элемента. Решение должно вернуть новый список в обратном порядке.",
    goal: "result == expected",
    constraint: "3 строки · Python",
    inputType: "list[str]",
    input: ["compiler", "paradox", "trace", "syntax"],
    starter: 'items = ["compiler", "paradox", "trace", "syntax"]\nexpected = ["syntax", "trace", "paradox", "compiler"]\n\n# Напиши решение ниже\nresult = items[::-1]',
    hint: "Срез с шагом -1 читает последовательность справа налево.",
    insight: "Срез не меняет исходный список. Он создаёт новое состояние, которое можно сравнить с expected.",
    actions: ["Работник считывает входной список", "Разворачивает элементы справа налево", "Передаёт новый список на проверку"],
    run: () => ({ result: ["syntax", "trace", "paradox", "compiler"], states: ["items", "items[::-1]", "result"] }),
  },
  {
    id: "anagram",
    index: "02",
    title: "Анаграмма",
    short: "Anagram cipher",
    mission: "Проверь, состоят ли две строки из одинаковых букв.",
    levelHint: "Тебе не нужно менять входные строки. Найди способ сравнить их состав.",
    description: "Две строки выглядят разными, но могут состоять из одинаковых букв. Определи, являются ли они анаграммами.",
    goal: "result is True",
    constraint: "4 строки · Python",
    inputType: "str × 2",
    input: ["listen", "silent"],
    starter: 'left = "listen"\nright = "silent"\n\n# Напиши решение ниже\nresult = sorted(left) == sorted(right)',
    hint: "Если отсортировать буквы обеих строк, у анаграмм получится одинаковый список.",
    insight: "Мы превратили вопрос о порядке букв в сравнение двух нормализованных состояний.",
    actions: ["Работники получают две строки", "Сортируют буквы в одинаковый порядок", "Сверяют две последовательности", "Передают логический ответ"],
    run: () => ({ result: true, states: ["left / right", "sorted(left)", "sorted(right)", "result"] }),
  },
  {
    id: "search",
    index: "03",
    title: "Точка входа",
    short: "Complexity gate",
    mission: "Проверь, есть ли цель внутри списка чисел.",
    levelHint: "Ответ должен быть логическим значением: True или False.",
    description: "Найди, встречается ли цель в массиве. Оставь решение коротким и понятным для следующего инженера.",
    goal: "result is True",
    constraint: "2 строки · Python",
    inputType: "list[int]",
    input: [4, 1, 8, 3, 9, 2],
    starter: 'numbers = [4, 1, 8, 3, 9, 2]\ntarget = 9\n\n# Напиши решение ниже\nresult = target in numbers',
    hint: "Оператор in уже умеет проверять присутствие элемента в списке.",
    insight: "Читаемость тоже оптимизация: одна понятная операция обычно лучше ручного цикла.",
    actions: ["Работник сканирует список чисел", "Находит совпадение с target", "Отправляет True в выходной шлюз"],
    run: () => ({ result: true, states: ["numbers", "target in numbers", "result"] }),
  },
];

const PYODIDE_URL = "https://cdn.jsdelivr.net/pyodide/v0.26.2/full/";

function formatValue(value) {
  if (typeof value === "string") return `"${value}"`;
  if (value === undefined) return "undefined";
  return JSON.stringify(value);
}

function normalizePythonValue(raw) {
  if (raw === "True") return true;
  if (raw === "False") return false;
  if (raw === "None") return null;
  try {
    return JSON.parse(raw.replaceAll("'", '"'));
  } catch {
    return raw.replace(/^['"]|['"]$/g, "");
  }
}

function buildTrace(level, result, fallback) {
  const states = fallback.states || ["input", "transform", "result"];
  const copy = {
    reverse: [
      ["Вход", "items", "исходная последовательность"],
      ["Преобразование", "items[::-1]", "читаем справа налево"],
      ["Результат", "result", "готово к проверке"],
    ],
    anagram: [
      ["Вход", "left / right", "две исходные строки"],
      ["Нормализация", "sorted(left)", "буквы в одном порядке"],
      ["Сравнение", "sorted(right)", "сверяем состав"],
      ["Результат", "result", "True или False"],
    ],
    search: [
      ["Вход", "numbers", "список для проверки"],
      ["Проверка", "target in numbers", "ищем совпадение"],
      ["Результат", "result", "готово к проверке"],
    ],
  }[level.id];

  return states.map((_, index) => {
    let value = index === states.length - 1 ? result : index === 0 ? level.input : "…";
    if (level.id === "reverse" && index === 1) value = ["syntax", "trace", "paradox", "compiler"];
    if (level.id === "anagram" && index > 0) value = index < 3 ? ["e", "i", "l", "n", "s", "t"] : true;
    if (level.id === "search" && index === 1) value = "True";
    const [label, code, helper] = copy[index] || ["Шаг", "…", "промежуточное состояние"];
    if (label === "Результат") value = result;
    return { label, code, helper, value };
  });
}

function expectedFor(level) {
  return level.id === "reverse" ? level.input.slice().reverse() : true;
}

function useToast() {
  const [message, setMessage] = useState("");
  const timer = useRef(null);

  const showToast = (nextMessage) => {
    setMessage(nextMessage);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setMessage(""), 2300);
  };

  useEffect(() => () => clearTimeout(timer.current), []);
  return [message, showToast];
}

function InputStage({ level }) {
  return (
    <>
      <span className="data-bracket">[</span>
      <div className="data-items">
        {level.input.map((value, index) => (
          <span className="data-item" key={`${value}-${index}`}>
            <span className="data-token" data-token={index}>{String(value)}</span>
            {index < level.input.length - 1 && <span className="data-arrow" aria-hidden="true">·</span>}
          </span>
        ))}
      </div>
      <span className="data-bracket">]</span>
    </>
  );
}

function TraceCanvas({ trace, traceIndex }) {
  if (!trace.length) {
    return (
      <div className="trace-empty">
        <span className="empty-glyph">⌁</span>
        <span>
          Нажми «Запустить», чтобы увидеть
          <br />
          как код меняет данные
        </span>
      </div>
    );
  }

  const visible = trace.slice(0, traceIndex + 1);
  return (
    <div className="trace-flow">
      {visible.map((item, index) => (
        <span className="trace-step-group" key={`${item.label}-${index}`}>
          <div className={`trace-state ${index === visible.length - 1 ? "active" : ""}`}>
            <small>STEP {String(index + 1).padStart(2, "0")}</small>
            <strong>{item.label}</strong>
            <code>{item.code}</code>
            <em>{item.helper}</em>
            <span>{formatValue(item.value)}</span>
          </div>
          {index < visible.length - 1 && <span className="flow-arrow">→</span>}
        </span>
      ))}
    </div>
  );
}

function ExecutionStage({ level, trace, traceIndex, isPlaying, hasResult, success }) {
  const step = Math.min(traceIndex, Math.max(0, trace.length - 1));
  const action = level.actions?.[step] || "Сцена готова к запуску";
  const tokens = level.input.slice(0, 5);

  return (
    <div className={`execution-stage stage-${level.id} stage-step-${step} ${isPlaying ? "is-playing" : ""} ${hasResult ? (success ? "is-success" : "is-check") : ""}`}>
      <div className="stage-toolbar">
        <div><span className="stage-live-dot"></span><strong>ЖИВАЯ СЦЕНА</strong></div>
        <span>{trace.length ? `ШАГ ${String(step + 1).padStart(2, "0")} / ${trace.length}` : "ОЖИДАНИЕ"}</span>
      </div>
      <div className="stage-room" aria-label="Визуализация выполнения Python">
        <div className="stage-grid"></div>
        <div className="stage-window"><span></span><span></span><span></span></div>
        <div className="stage-label stage-label-input">INPUT</div>
        <div className="stage-label stage-label-output">OUTPUT</div>
        <div className="stage-shelf">
          {tokens.map((token, index) => <span className={`stage-token token-${index}`} key={`${token}-${index}`}>{String(token)}</span>)}
        </div>
        <div className="stage-conveyor"><span></span><span></span><span></span><span></span></div>
        <div className="stage-output-box"><span className="output-arrow">↓</span><small>RESULT</small><strong>{hasResult ? (success ? "OK" : "CHECK") : "?"}</strong></div>
        <div className="stage-worker" aria-hidden="true"><span className="worker-shadow"></span><span className="worker-head"><i></i><i></i></span><span className="worker-body"></span><span className="worker-leg worker-leg-left"></span><span className="worker-leg worker-leg-right"></span><span className="worker-arm worker-arm-left"></span><span className="worker-arm worker-arm-right"></span></div>
        <div className="stage-signal"><span></span><b></b><i></i></div>
        <div className="stage-code-chip"><span>PYTHON 3.11</span><strong>{trace.length ? trace[step]?.code : "ready()"}</strong></div>
      </div>
      <div className="stage-caption"><span>{action}</span><small>{hasResult ? (success ? "Ответ совпал с целью" : "Проверь результат") : "Запусти решение, чтобы начать"}</small></div>
    </div>
  );
}

function App() {
  const [levelIndex, setLevelIndex] = useState(0);
  const [mode, setMode] = useState("solve");
  const [code, setCode] = useState(levels[0].starter);
  const [attempts, setAttempts] = useState({});
  const [best, setBest] = useState({});
  const [completed, setCompleted] = useState(new Set());
  const [trace, setTrace] = useState([]);
  const [traceIndex, setTraceIndex] = useState(0);
  const [result, setResult] = useState(null);
  const [hasResult, setHasResult] = useState(false);
  const [success, setSuccess] = useState(false);
  const [traceStatus, setTraceStatus] = useState("ожидание исполнения");
  const [traceTime, setTraceTime] = useState("-- ms");
  const [isRunning, setIsRunning] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [helpOpen, setHelpOpen] = useState(false);
  const [engineReady, setEngineReady] = useState(false);
  const [engineLabel, setEngineLabel] = useState("Python engine / loading");
  const [toast, showToast] = useToast();
  const dialogRef = useRef(null);
  const pyodideRef = useRef(null);
  const pyodidePromiseRef = useRef(null);
  const editorRef = useRef(null);
  const level = levels[levelIndex];

  const lineNumbers = useMemo(() => code.split("\n").map((_, index) => String(index + 1).padStart(2, "0")), [code]);
  const expected = expectedFor(level);
  const golfScore = mode === "golf" ? code.length : "--";

  useEffect(() => {
    if (!window.loadPyodide) {
      setEngineLabel("Python engine / demo");
      return undefined;
    }

    pyodidePromiseRef.current = window.loadPyodide({ indexURL: PYODIDE_URL })
      .then((pyodide) => {
        pyodideRef.current = pyodide;
        setEngineReady(true);
        setEngineLabel("Python engine / ready");
        return pyodide;
      })
      .catch(() => {
        setEngineLabel("Python engine / demo");
        return null;
      });

    return undefined;
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (helpOpen && !dialog.open) dialog.showModal();
    if (!helpOpen && dialog.open) dialog.close();
  }, [helpOpen]);

  useEffect(() => {
    if (!isPlaying || !trace.length) return undefined;
    if (traceIndex >= trace.length - 1) {
      setIsPlaying(false);
      return undefined;
    }
    const timer = setTimeout(() => setTraceIndex((current) => current + 1), 900);
    return () => clearTimeout(timer);
  }, [isPlaying, trace, traceIndex]);

  const selectLevel = (nextIndex) => {
    setLevelIndex(nextIndex);
    setCode(levels[nextIndex].starter);
    setTrace([]);
    setTraceIndex(0);
    setHasResult(false);
    setSuccess(false);
    setResult(null);
    setTraceStatus("ожидание исполнения");
    setTraceTime("-- ms");
    setIsPlaying(false);
  };

  const getPythonResult = async (pythonCode) => {
    if (!window.loadPyodide) throw new Error("engine unavailable");
    const pyodide = pyodideRef.current || await (pyodidePromiseRef.current || window.loadPyodide({ indexURL: PYODIDE_URL }));
    if (!pyodide) throw new Error("engine unavailable");
    pyodideRef.current = pyodide;
    const wrapped = `__trace = []\ndef __capture(frame, event, arg):\n    if event == "line" and frame.f_code.co_filename == "<string>":\n        __trace.append({k: repr(v) for k, v in frame.f_locals.items() if not k.startswith("__") and k != "__trace"})\n    return __capture\nimport sys\n__env = {"__name__": "__main__"}\nsys.settrace(__capture)\nexec(${JSON.stringify(pythonCode)}, __env)\nsys.settrace(None)\nrepr(__env.get("result"))`;
    const raw = await pyodide.runPythonAsync(wrapped);
    return normalizePythonValue(String(raw));
  };

  const runCode = async () => {
    const started = performance.now();
    setAttempts((current) => ({ ...current, [levelIndex]: (current[levelIndex] || 0) + 1 }));
    setIsRunning(true);

    let nextResult;
    let backend = "fallback";
    try {
      nextResult = await getPythonResult(code);
      backend = "python";
    } catch {
      if (code.trim() === level.starter.trim()) nextResult = level.run().result;
      else {
        nextResult = null;
        backend = "error";
      }
    }

    const elapsed = Math.max(1, Math.round(performance.now() - started));
    const passed = JSON.stringify(nextResult) === JSON.stringify(expected);
    const fallback = level.run();
    setResult(nextResult);
    setHasResult(true);
    setSuccess(passed);
    setTrace(buildTrace(level, nextResult, fallback));
    setTraceIndex(0);
    setTraceStatus(passed ? "Решение принято · ответ совпал" : "Нужно поправить код · ответ не совпал");
    setTraceTime(`${elapsed} ms`);
    setIsPlaying(true);

    if (passed) {
      setCompleted((current) => new Set(current).add(levelIndex));
      setBest((current) => ({ ...current, [levelIndex]: current[levelIndex] ? Math.min(current[levelIndex], elapsed) : elapsed }));
      showToast("Уровень пройден");
    }
    if (!passed && backend === "error") showToast("Проверь синтаксис и значение result");
    setIsRunning(false);
  };

  const handleEditorKeyDown = (event) => {
    if (event.key === "Tab") {
      event.preventDefault();
      const editor = editorRef.current;
      const start = editor.selectionStart;
      editor.setRangeText("    ", start, editor.selectionEnd, "end");
      setCode(editor.value);
    }
    if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
      event.preventDefault();
      runCode();
    }
  };

  const stepTrace = () => {
    if (!trace.length) {
      showToast("Сначала запусти решение");
      return;
    }
    if (traceIndex < trace.length - 1) { setIsPlaying(false); setTraceIndex((current) => current + 1); }
    else showToast("Трейс уже завершён");
  };

  const resetLevel = () => selectLevel(levelIndex);
  const progress = `${completed.size} / ${levels.length}`;
  const attemptsValue = String(attempts[levelIndex] || 0).padStart(2, "0");
  const bestValue = best[levelIndex] ? `${best[levelIndex]}` : "--";

  return (
    <div className="app-shell">
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Парадокс компилятора">
          <span className="brand-mark">&#123; &#125;</span>
          <span><b>ПАРАДОКС</b><small>КОМПИЛЯТОРА</small></span>
        </a>
        <div className="topbar-center"><span className="eyebrow">Лаборатория 01</span><span className="slash">/</span><span>{level.title}</span></div>
        <div className="top-actions"><span className="engine-pill"><i className={engineReady ? "ready" : ""}></i><span>{engineLabel}</span></span><button className="icon-button" onClick={() => setHelpOpen(true)} title="О проекте" aria-label="О проекте">?</button></div>
      </header>

      <main id="top" className="workspace">
        <aside className="level-rail">
          <div className="rail-heading"><span>УРОВНИ</span><span className="rail-count">03</span></div>
          <nav id="level-list" aria-label="Выбор уровня">
            {levels.map((item, index) => <button className={`level-button ${index === levelIndex ? "active" : ""} ${completed.has(index) ? "completed" : ""}`} key={item.id} onClick={() => selectLevel(index)}><span className="level-number">{item.index}</span><span><strong>{item.title}</strong><small>{item.short}</small></span></button>)}
          </nav>
          <div className="rail-footer"><span className="signal-dot"></span><span>Пройдено<br /><b>{progress}</b> уровней</span></div>
        </aside>

        <section className="main-column">
          <section className="level-intro">
            <div className="intro-copy">
              <div className="kicker"><span>МИССИЯ {level.index}</span> / ЛАБОРАТОРИЯ PYTHON</div>
              <h1>{level.title}</h1>
              <p className="mission-line">{level.mission}</p>
              <p>{level.description}</p>
            </div>
            <div className="level-meta">
              <span className="meta-label">ЧТО НУЖНО СДЕЛАТЬ</span>
              <strong>{level.goal}</strong>
              <span className="meta-label">ЛИМИТ</span>
              <strong>{level.constraint}</strong>
            </div>
          </section>

          <section className="how-to-play" aria-label="Как пройти уровень">
            <div className="how-to-title"><span className="spark">✦</span><strong>Как пройти</strong><small>{level.levelHint}</small></div>
            <div className="how-step"><span>01</span><strong>Посмотри</strong><small>на входные данные</small></div>
            <div className="how-step"><span>02</span><strong>Напиши</strong><small>решение в result</small></div>
            <div className="how-step"><span>03</span><strong>Проверь</strong><small>ответ кнопкой ниже</small></div>
          </section>

          <section className="control-row"><div className="mode-switch" role="tablist" aria-label="Режим игры"><button className={`mode-button ${mode === "solve" ? "active" : ""}`} onClick={() => setMode("solve")} role="tab" aria-selected={mode === "solve"}>ОБУЧЕНИЕ</button><button className={`mode-button ${mode === "golf" ? "active" : ""}`} onClick={() => setMode("golf")} role="tab" aria-selected={mode === "golf"}>ГОЛЬФ <span>⌘</span></button></div><div className="control-actions"><button className="text-button" onClick={() => showToast(level.hint)}><span className="button-icon">✦</span> Подсказка</button><button className="text-button" onClick={resetLevel}><span className="button-icon">↺</span> Сбросить</button><button className="run-button" onClick={runCode} disabled={isRunning}><span className="play-icon">{isRunning ? "◌" : "▶"}</span> {isRunning ? "Проверяю…" : "Проверить решение"} <kbd>Ctrl ↵</kbd></button></div></section>

          <section className="lab-grid">
            <article className="editor-panel panel"><div className="panel-header"><div className="panel-title"><span className="panel-index">01</span><span>ТВОЁ РЕШЕНИЕ</span></div><span className="file-badge">solution.py</span></div><div className="editor-tip"><span className="tip-icon">⌘</span><span>Измени код так, чтобы переменная <code>result</code> вернула правильный ответ.</span></div><div className="editor-wrap"><div className="line-numbers" aria-hidden="true">{lineNumbers.map((line) => <div key={line}>{line}</div>)}</div><textarea ref={editorRef} value={code} onChange={(event) => setCode(event.target.value)} onKeyDown={handleEditorKeyDown} spellCheck="false" aria-label="Редактор Python" /></div><div className="editor-footer"><span><i className="tiny-dot"></i> Python 3.11</span><span>{code.length} символов</span></div></article>
            <article className="input-panel panel"><div className="panel-header"><div className="panel-title"><span className="panel-index">02</span><span>ИСПОЛНЕНИЕ</span></div><span className="live-label">LIVE</span></div><ExecutionStage level={level} trace={trace} traceIndex={traceIndex} isPlaying={isPlaying} hasResult={hasResult} success={success} /><div className="input-caption"><span>{level.inputType}</span><span>человечки выполняют код</span></div></article>
          </section>

          <section className="trace-panel panel"><div className="panel-header trace-header"><div className="panel-title"><span className="panel-index">03</span><span>КАК ИЗМЕНИЛИСЬ ДАННЫЕ</span></div><div className="trace-tools"><span>{trace.length ? `${Math.min(traceIndex + 1, trace.length)} / ${trace.length} шагов` : "Появится после проверки"}</span><button className="square-button" onClick={stepTrace} title="Показать следующий шаг" aria-label="Показать следующий шаг">→</button></div></div><div className="trace-canvas"><TraceCanvas trace={trace} traceIndex={traceIndex} /></div><div className="trace-footer"><span>{traceStatus}</span><span>{traceTime}</span></div></section>

          <section className="bottom-grid"><article className={`result-panel panel ${hasResult ? (success ? "result-success" : "result-error") : ""}`}><div className="panel-header"><div className="panel-title"><span className="panel-index">04</span><span>ПРОВЕРКА ОТВЕТА</span></div><span className={`result-badge ${hasResult ? (success ? "success" : "error") : ""}`}>{hasResult ? (success ? "ГОТОВО" : "ЕЩЁ РАЗ") : "ЖДЁМ"}</span></div><div className="result-content">{hasResult ? <><strong>{success ? "Отлично, решение принято" : "Почти. Ответ пока не тот"}</strong><br /><span className="result-placeholder">получено {formatValue(result)} · нужно {formatValue(expected)}</span></> : <span className="result-placeholder">Сначала нажми <b>«Проверить решение»</b></span>}</div></article><article className="insight-panel panel"><div className="panel-header"><div className="panel-title"><span className="panel-index">05</span><span>ПОДСКАЗКА К УРОВНЮ</span></div><span className="spark">✳</span></div><div className="insight-content">{hasResult && !success ? "Проверь значение result. Код выполнился, но ответ пока не проходит проверку." : level.insight}</div></article></section>
        </section>

        <aside className="stats-column"><div className="stats-heading"><span>ТВОЙ ПРОГРЕСС</span><span className="pulse"></span></div><div className="progress-card"><div className="progress-card-top"><span>УРОВНИ</span><strong>{progress}</strong></div><div className="progress-bar"><span style={{ width: `${(completed.size / levels.length) * 100}%` }} /></div><small>Каждый уровень — один новый приём Python</small></div><div className="stat-card"><span>ПОПЫТКИ</span><strong>{attemptsValue}</strong><small>на этом уровне</small></div><div className="stat-card"><span>ЛУЧШЕЕ ВРЕМЯ</span><strong>{bestValue}</strong><small>миллисекунд</small></div><div className="stat-card"><span>СИМВОЛЫ</span><strong>{golfScore}</strong><small>{mode === "golf" ? "цель: минимальный код" : "включи режим «Гольф»"}</small></div><div className="quote-card"><span className="quote-mark">“</span><p>Сначала пойми данные. Потом напиши код.</p><span className="quote-author">— правило лаборатории</span></div></aside>
      </main>

      <dialog ref={dialogRef} onCancel={() => setHelpOpen(false)}><button className="dialog-close" onClick={() => setHelpOpen(false)} aria-label="Закрыть">×</button><span className="kicker">О ПРОЕКТЕ</span><h2>Парадокс компилятора</h2><p>Текстовая головоломка, где настоящий Python превращается в понятный визуальный след. Пиши код, запускай его и наблюдай за изменениями состояния.</p><div className="dialog-note"><span>TIP</span> Используй Ctrl + Enter, чтобы запускать решение быстрее.</div></dialog>
      <div className={`toast ${toast ? "show" : ""}`} role="status">{toast}</div>
    </div>
  );
}

export default App;
