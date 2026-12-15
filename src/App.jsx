import { useEffect, useMemo, useRef, useState } from "react";

// Каждый уровень описывает учебную цель, стартовый код и действия работника на сцене.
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
    expected: ["syntax", "trace", "paradox", "compiler"],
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
    expected: true,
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
    expected: true,
    run: () => ({ result: true, states: ["numbers", "target in numbers", "result"] }),
  },
  {
    id: "sum",
    index: "04",
    title: "Сумма сигналов",
    short: "Accumulator bay",
    mission: "Собери все числовые сигналы в одно значение.",
    levelHint: "Функция sum умеет сложить элементы списка за один вызов.",
    description: "Вычисли общий заряд сигнальной панели и передай число в result.",
    goal: "result == 19",
    constraint: "2 строки · Python",
    inputType: "list[int]",
    input: [6, 2, 7, 4],
    starter: 'signals = [6, 2, 7, 4]\n\n# Напиши решение ниже\nresult = sum(signals)',
    hint: "sum(signals) возвращает сумму всех чисел в списке.",
    insight: "Готовые функции Python превращают повторяющийся цикл в ясную операцию.",
    actions: ["Работник собирает сигналы с панели", "Складывает ячейки в аккумуляторе", "Отправляет число в выходной шлюз"],
    traceCopy: [["Вход", "signals", "четыре сигнала"], ["Суммирование", "sum(signals)", "складываем значения"], ["Результат", "result", "итоговый заряд"]],
    expected: 19,
    run: () => ({ result: 19, states: ["signals", "sum(signals)", "result"] }),
  },
  {
    id: "filter",
    index: "05",
    title: "Фильтр чётных",
    short: "Filter room",
    mission: "Оставь только чётные числа из потока.",
    levelHint: "Проверка n % 2 == 0 оставляет числа, которые делятся на два без остатка.",
    description: "Настрой фильтр: на выходе должны остаться только чётные сигналы.",
    goal: "result == [8, 6, 4]",
    constraint: "3 строки · Python",
    inputType: "list[int]",
    input: [3, 8, 1, 6, 4],
    starter: 'numbers = [3, 8, 1, 6, 4]\n\n# Напиши решение ниже\nresult = [n for n in numbers if n % 2 == 0]',
    hint: "List comprehension может вернуть только элементы, прошедшие условие.",
    insight: "Фильтр не меняет входной список: он создаёт новую, более точную выборку.",
    actions: ["Работник принимает поток чисел", "Пропускает только чётные значения", "Собирает чистый список"],
    traceCopy: [["Вход", "numbers", "смешанный поток"], ["Фильтр", "n % 2 == 0", "проверяем каждое число"], ["Результат", "result", "только чётные"]],
    expected: [8, 6, 4],
    run: () => ({ result: [8, 6, 4], states: ["numbers", "n % 2 == 0", "result"] }),
  },
  {
    id: "unique",
    index: "06",
    title: "Чистый архив",
    short: "Archive cleanup",
    mission: "Удали повторы, сохранив порядок кодов.",
    levelHint: "dict сохраняет порядок добавления ключей, а fromkeys убирает дубликаты.",
    description: "Архив получил повторные пропуска. Оставь по одному экземпляру каждого кода.",
    goal: "result == unique codes",
    constraint: "3 строки · Python",
    inputType: "list[str]",
    input: ["A-12", "B-07", "A-12", "C-03", "B-07"],
    starter: 'codes = ["A-12", "B-07", "A-12", "C-03", "B-07"]\n\n# Напиши решение ниже\nresult = list(dict.fromkeys(codes))',
    hint: "list(dict.fromkeys(codes)) оставляет первое появление каждого кода.",
    insight: "Уникальность и порядок можно получить одной композицией стандартных типов Python.",
    actions: ["Работник сканирует архивные коды", "Отбрасывает повторные пропуска", "Собирает чистый архив"],
    traceCopy: [["Вход", "codes", "повторяющиеся коды"], ["Очистка", "dict.fromkeys(codes)", "оставляем первое появление"], ["Результат", "result", "архив без дублей"]],
    expected: ["A-12", "B-07", "C-03"],
    run: () => ({ result: ["A-12", "B-07", "C-03"], states: ["codes", "dict.fromkeys(codes)", "result"] }),
  },
  {
    id: "peak",
    index: "07",
    title: "Пик сигнала",
    short: "Peak detector",
    mission: "Найди самое сильное значение в потоке.",
    levelHint: "max(values) возвращает наибольший элемент списка.",
    description: "Определи, какой сигнал поднялся выше остальных, и отправь его номер.",
    goal: "result == 18",
    constraint: "2 строки · Python",
    inputType: "list[int]",
    input: [12, 4, 18, 9],
    starter: 'values = [12, 4, 18, 9]\n\n# Напиши решение ниже\nresult = max(values)',
    hint: "Используй max, чтобы не писать ручное сравнение элементов.",
    insight: "Название операции сразу объясняет намерение: читателю не нужно разбирать цикл.",
    actions: ["Работник подключает датчики", "Сравнивает высоту сигналов", "Фиксирует самый высокий пик"],
    traceCopy: [["Вход", "values", "четыре сигнала"], ["Сканирование", "max(values)", "ищем максимум"], ["Результат", "result", "пиковое значение"]],
    expected: 18,
    run: () => ({ result: 18, states: ["values", "max(values)", "result"] }),
  },
  {
    id: "counter",
    index: "08",
    title: "Счётчик слов",
    short: "Counter desk",
    mission: "Посчитай, сколько раз встречается нужное слово.",
    levelHint: "Метод count возвращает число совпадений в списке.",
    description: "Оператору нужен быстрый отчёт: сколько красных сигналов пришло за смену.",
    goal: "result == 3",
    constraint: "2 строки · Python",
    inputType: "list[str]",
    input: ["red", "blue", "red", "green", "blue", "red"],
    starter: 'words = ["red", "blue", "red", "green", "blue", "red"]\n\n# Напиши решение ниже\nresult = words.count("red")',
    hint: "words.count(\"red\") посчитает только точные совпадения.",
    insight: "Метод списка выражает задачу напрямую и не требует отдельного счётчика.",
    actions: ["Работник читает журнал сигналов", "Отмечает каждое слово red", "Показывает итоговый счётчик"],
    traceCopy: [["Вход", "words", "журнал сигналов"], ["Подсчёт", "words.count(\"red\")", "ищем совпадения"], ["Результат", "result", "три сигнала"]],
    expected: 3,
    run: () => ({ result: 3, states: ["words", "words.count(\"red\")", "result"] }),
  },
  {
    id: "sort",
    index: "09",
    title: "Алфавитный шлюз",
    short: "Sorting gate",
    mission: "Выстрой имена в алфавитном порядке.",
    levelHint: "sorted(names) создаёт новый список и не ломает исходный.",
    description: "Подготовь список участников к выдаче пропусков: от A до Z.",
    goal: "result == sorted names",
    constraint: "2 строки · Python",
    inputType: "list[str]",
    input: ["Ada", "Linus", "Grace"],
    starter: 'names = ["Ada", "Linus", "Grace"]\n\n# Напиши решение ниже\nresult = sorted(names)',
    hint: "sorted сравнивает строки по алфавиту и возвращает новый список.",
    insight: "Отдельный результат безопаснее сортировки на месте, когда входные данные должны остаться неизменными.",
    actions: ["Работник принимает список имён", "Сортирует карточки по алфавиту", "Выдаёт готовую очередь"],
    traceCopy: [["Вход", "names", "исходная очередь"], ["Сортировка", "sorted(names)", "A → Z"], ["Результат", "result", "очередь готова"]],
    expected: ["Ada", "Grace", "Linus"],
    run: () => ({ result: ["Ada", "Grace", "Linus"], states: ["names", "sorted(names)", "result"] }),
  },
];

// Дополнительные миссии используют тот же формат, что и основные уровни.
const extraLevels = [
  ["length", "Длина очереди", "Queue counter", ["Ada", "Grace", "Linus"], 'result = len(names)', 'names = ["Ada", "Grace", "Linus"]', 3, "Посчитай количество имён с помощью len.", "easy"],
  ["minimum", "Самый тихий сигнал", "Minimum signal", [8, 3, 12, 5], "result = min(values)", "values = [8, 3, 12, 5]", 3, "Найди минимальное значение с помощью min.", "easy"],
  ["squares", "Квадратная лаборатория", "Square factory", [1, 2, 3, 4], "result = [n ** 2 for n in numbers]", "numbers = [1, 2, 3, 4]", [1, 4, 9, 16], "Возведи каждое число в квадрат.", "medium"],
  ["palindrome", "Зеркальное слово", "Mirror word", ["level"], "result = word == word[::-1]", 'word = "level"', true, "Проверь, читается ли слово одинаково в обе стороны.", "medium"],
  ["frequency", "Частота сигналов", "Frequency map", ["a", "b", "a", "c", "a"], 'result = {x: signals.count(x) for x in signals}', 'signals = ["a", "b", "a", "c", "a"]', { a: 3, b: 1, c: 1 }, "Составь словарь количества каждого сигнала.", "hard"],
  ["flatten", "Собери матрицу", "Flatten matrix", [[1, 2], [3, 4], [5]], "result = [n for row in rows for n in row]", "rows = [[1, 2], [3, 4], [5]]", [1, 2, 3, 4, 5], "Собери вложенные списки в один список.", "hard"],
].map(([id, title, short, input, solution, initial, expected, mission, difficulty], index) => ({
  id, index: String(index + 10).padStart(2, "0"), title, short, input, expected, mission, difficulty,
  sceneType: ["squares", "frequency", "flatten"].includes(id) ? "replicate" : id === "filter" ? "filter" : "process",
  levelHint: "Изучи входные данные и запиши ответ в result.", description: mission,
  goal: `result == ${JSON.stringify(expected)}`, constraint: "Python", inputType: "данные Python",
  starter: `${initial}\n\n# Напиши решение ниже\n${solution}`, hint: mission,
  insight: "Попробуй изменить решение и посмотри на результат.",
  actions: ["Работник получает данные", "Обрабатывает вход", "Передаёт результат"],
  run: () => ({ result: expected, states: ["input", "transform", "result"] }),
}));
levels.push(...extraLevels);
const BASIC_COUNT = 15;
const advancedTasks = [
  ["pair", "Пара с нужной суммой", "Найди индексы двух чисел, сумма которых равна 9.", "numbers = [2, 7, 11, 15]\ntarget = 9", [2, 7, 11, 15], [0, 1]],
  ["rotate", "Сдвиг массива", "Сдвинь список вправо на две позиции.", "numbers = [1, 2, 3, 4, 5]\nk = 2", [1, 2, 3, 4, 5], [4, 5, 1, 2, 3]],
  ["brackets", "Баланс скобок", "Проверь правильность порядка и вложенности скобок.", 'text = "([{}])"', ["([{}])"], true],
  ["intersection", "Общие элементы", "Найди общие элементы двух списков без повторов, сохраняя порядок первого списка.", "left = [4, 2, 4, 3, 1]\nright = [3, 4, 8]", [4, 2, 4, 3, 1], [4, 3]],
  ["second", "Второй максимум", "Найди второе по величине различное число.", "numbers = [8, 2, 8, 5, 3]", [8, 2, 8, 5, 3], 5],
  ["runs", "Сжатие строки", "Сожми последовательности одинаковых букв: aaabbc превращается в a3b2c1.", 'text = "aaabbc"', ["aaabbc"], "a3b2c1"],
  ["matrix", "Сумма диагонали", "Вычисли сумму главной диагонали квадратной матрицы.", "matrix = [[2, 4, 1], [3, 5, 7], [8, 6, 9]]", [2, 5, 9], 16],
  ["missing", "Пропущенное число", "Найди пропущенное число от 1 до 6.", "numbers = [1, 2, 3, 5, 6]", [1, 2, 3, 5, 6], 4],
  ["words", "Самое длинное слово", "Найди самое длинное слово; при равенстве выбери первое.", 'words = ["python", "code", "paradox", "visual"]', ["python", "code", "paradox", "visual"], "paradox"],
  ["group", "Группировка по длине", "Сгруппируй слова по длине в словарь со строковыми ключами: например, длина 3 — ключ '3'. Порядок слов в группах сохраняется.", 'words = ["cat", "go", "sun", "up"]', ["cat", "go", "sun", "up"], { 3: ["cat", "sun"], 2: ["go", "up"] }],
];
levels.push(...advancedTasks.map(([id, title, mission, initial, input, expected], i) => ({
  id, title, mission, description: mission, short: "PROTOCOL / ADVANCED", index: String(i + 16), difficulty: "hard", input, expected,
  starter: `${initial}\n\n# Напиши своё решение и сохрани ответ в result\n`,
  levelHint: "Напиши решение самостоятельно: готового ответа здесь нет.", hint: "Разбей задачу на небольшие шаги и запиши итог в result.", insight: "Попробуй цикл, условия и подходящие структуры данных Python.",
  goal: "Запиши ответ в result", constraint: "Самостоятельно · Python", inputType: "данные Python",
  actions: ["Работник получает данные", "Выполняет твой код", "Передаёт результат"],
  run: () => ({ result: expected, states: ["input", "transform", "result"] }),
})));

// Кодовая экспедиция превращает Python-команды в самостоятельное приключение.
// Служебный runtime подключается только во время запуска, поэтому редактор не выдаёт решение заранее.
const routeLevels = [
  {
    id: "route-straight", index: "26", title: "Три шага вперёд", short: "Route / warm-up",
    mission: "Проведи работника вперёд на три клетки.",
    description: "Каждый вызов forward() двигает работника на одну клетку. Повтори команду три раза и доведи его до зелёной метки.",
    levelHint: "Напиши команды сам: один вызов — один шаг на карте.", goal: "дойди до кристалла", constraint: "3 команды · Python",
    inputType: "карта · команды героя", commands: ["forward", "forward", "forward"],
    hints: ["forward()", "forward()\nforward()", "forward()\nforward()\nforward()"],
  },
  {
    id: "route-corner", index: "27", title: "Поворот в коридор", short: "Route / corner",
    mission: "Сделай два шага, поверни налево и пройди ещё один.",
    description: "Поворот не меняет клетку, но меняет направление. После него следующий forward() ведёт в новый коридор.",
    levelHint: "Команда left() только поворачивает работника на 90 градусов.", goal: "обойди угол и забери кристалл", constraint: "4 команды · Python",
    inputType: "карта · команды героя", commands: ["forward", "forward", "left", "forward"],
    hints: ["forward()", "left()", "forward()\nforward()\nleft()\nforward()"],
  },
  {
    id: "route-square", index: "28", title: "Квадратный обход", short: "Route / loop",
    mission: "Обойди четыре стороны комнаты и вернись на старт.",
    description: "Собери квадрат из одинаковых пар: шаг вперёд и поворот направо. Финальная клетка должна совпасть со стартовой.",
    levelHint: "Для каждого угла нужны forward() и right(). Порядок команд важен.", goal: "замкни квадрат и вернись на старт", constraint: "8 команд · Python",
    inputType: "карта · команды героя", commands: ["forward", "right", "forward", "right", "forward", "right", "forward", "right"],
    hints: ["right()", "forward()\nright()", "forward()\nright()\nforward()\nright()\nforward()\nright()\nforward()\nright()"],
  },
  {
    id: "route-laser", index: "29", title: "Обход лазера", short: "Route / hazard",
    mission: "Обойди лазерный барьер и выйди к терминалу.",
    description: "Два шага по коридору, поворот налево, шаг в обход и поворот направо возвращают направление к выходу.",
    levelHint: "Сначала пройди расстояние до барьера, затем используй левый обход и верни направление right().", goal: "обойди лазерный барьер", constraint: "6 команд · Python",
    inputType: "карта · команды героя", commands: ["forward", "forward", "left", "forward", "right", "forward"],
    hints: ["left()", "right()", "forward()\nforward()\nleft()\nforward()\nright()\nforward()"],
  },
  {
    id: "route-backtrack", index: "30", title: "Возвратный сигнал", short: "Route / backtrack",
    mission: "Дойди до сигнала и вернись на старт задним ходом.",
    description: "Работник идёт вперёд, разворачивается двумя правыми поворотами и возвращается командой back().",
    levelHint: "back() двигает на одну клетку назад относительно текущего направления.", goal: "верни сигнал на старт", constraint: "7 команд · Python",
    inputType: "карта · команды героя", commands: ["forward", "forward", "right", "right", "back", "back", "left"],
    hints: ["back()", "right()\nright()", "forward()\nforward()\nright()\nright()\nback()\nback()\nleft()"],
  },
].map((route) => ({
  ...route,
  execution: "movement",
  difficulty: route.commands.length <= 4 ? "easy" : route.commands.length <= 6 ? "medium" : "hard",
  expected: route.commands,
  input: route.commands,
  sceneType: "adventure",
  starter: "# Напиши команды для героя ниже\n# Подсказка покажет фрагмент кода, но не готовое решение\n",
  actions: ["Герой получает карту", "Выполняет твои команды", "Доходит до кристалла"],
  insight: "Визуальный маршрут — это тот же список команд, только с координатами и направлением после каждого вызова.",
  run: () => ({ result: route.commands, states: ["start", ...route.commands, "result"], steps: route.commands.map((command) => ({ command, moves: route.commands })) }),
}));
levels.push(...routeLevels);

// Новые миссии экспедиции: карта открывает их по одной, а каждую цель игрок решает своим Python-кодом.
const additionalExpeditionLevels = [
  {
    id: "route-bridge", title: "Сломанный мост", short: "Expedition / bridge", mission: "Перейди мост и забери голубой кристалл.",
    description: "Мост открывается только после поворота у старой башни. Герой должен пройти коридор и не свернуть в лавовую шахту.",
    levelHint: "Собери маршрут из шагов и одного поворота.", goal: "перейди мост", constraint: "5 команд · Python", commands: ["forward", "forward", "right", "forward", "forward"],
    hints: ["forward()", "right()", "forward()\nforward()"], difficulty: "medium",
  },
  {
    id: "route-gem", title: "Синий кристалл", short: "Expedition / crystal", mission: "Доберись до кристалла через боковой тоннель.",
    description: "Кристалл спрятан за поворотом. Сначала пройди по нижнему коридору, затем вернись лицом к цели.",
    levelHint: "Повороты меняют направление, но не двигают героя.", goal: "забери кристалл", constraint: "6 команд · Python", commands: ["forward", "right", "forward", "forward", "left", "forward"],
    hints: ["right()", "left()", "forward()\nright()\nforward()"], difficulty: "medium",
  },
  {
    id: "route-switch", title: "Рычаг ворот", short: "Expedition / switch", mission: "Обойди зал и активируй рычаг у ворот.",
    description: "В зале есть два одинаковых коридора. Выбери верхний маршрут, чтобы выйти к рычагу.",
    levelHint: "Используй back(), если герой оказался по другую сторону прохода.", goal: "активируй рычаг", constraint: "8 команд · Python", commands: ["forward", "left", "forward", "forward", "right", "back", "right", "forward"],
    hints: ["back()", "right()", "forward()\nleft()\nforward()"], difficulty: "hard",
  },
  {
    id: "route-guard", title: "Спящий страж", short: "Expedition / guard", mission: "Пройди мимо стража и не задень красный сектор.",
    description: "Красный сектор блокирует прямую дорогу. Обойди его, сделай два поворота и выйди к двери.",
    levelHint: "Команды выполняются строго сверху вниз, поэтому порядок важнее длины.", goal: "открой дверь", constraint: "9 команд · Python", commands: ["forward", "forward", "left", "forward", "right", "forward", "right", "forward", "left"],
    hints: ["left()", "right()", "forward()\nforward()\nleft()"], difficulty: "hard",
  },
  {
    id: "route-lab", title: "Лаборатория сигналов", short: "Expedition / lab", mission: "Собери три сигнала и вернись к терминалу.",
    description: "Терминал принимает маршрут только после полного обхода лаборатории. Можно использовать цикл Python.",
    levelHint: "Попробуй повторить одинаковую пару команд через for.", goal: "вернись к терминалу", constraint: "цикл · Python", commands: ["forward", "right", "forward", "right", "forward", "right", "forward", "right"],
    hints: ["for _ in range(4):", "forward()", "right()"], difficulty: "hard",
  },
  {
    id: "route-exit", title: "Последний шлюз", short: "Expedition / finale", mission: "Открой последний шлюз и выйди из подземелья.",
    description: "Финальный коридор собрал все правила экспедиции: шаги, повороты, обход и возврат по следу.",
    levelHint: "Разбей маршрут на маленькие блоки и проверяй сцену после каждого запуска.", goal: "выйди из подземелья", constraint: "12 команд · Python", commands: ["forward", "forward", "right", "forward", "left", "forward", "forward", "right", "back", "back", "left", "forward"],
    hints: ["forward()", "back()", "left()\nforward()"], difficulty: "hard",
  },
].map((level) => ({
  ...level,
  execution: "movement", sceneType: "adventure", inputType: "карта · команды героя", expected: level.commands,
  starter: "# Напиши команды для героя ниже\n# Подсказка показывает только фрагменты\n",
  actions: ["Герой получает карту", "Выполняет твои команды", "Доходит до цели"],
  insight: "Карта показывает тот же порядок действий, который написал игрок: каждый шаг меняет координаты героя.",
  run: () => ({ result: level.commands, states: ["start", ...level.commands, "result"] }),
}));

const newMissions = [
  { title: "Тропа искателей", mission: "Пройди вперёд, поверни направо и сделай ещё два шага.", commands: ["forward", "right", "forward", "forward"] },
  { title: "Поворот у маяка", mission: "Поверни налево, пройди два шага и поверни направо.", commands: ["left", "forward", "forward", "right"] },
  { title: "Возвращение к порталу", mission: "Пройди вперёд дважды, развернись и вернись двумя шагами.", commands: ["forward", "forward", "right", "right", "forward", "forward"] },
].map((mission, index) => ({ ...additionalExpeditionLevels[0], ...mission, id: `world-new-${index}`, description: mission.mission, goal: "выполни маршрут", constraint: "Python", expected: mission.commands, hints: ["forward()", "right()", "left()"] }));
const expeditionLevels = [...routeLevels, ...additionalExpeditionLevels, ...newMissions].map((level, index) => ({
  ...level,
  input: level.commands,
  index: String(index + 1).padStart(2, "0"),
  mapPosition: [[12, 70], [25, 55], [40, 68], [55, 45], [68, 61], [78, 35], [88, 54], [70, 18], [52, 25], [35, 30], [20, 22], [36, 55], [58, 68], [80, 40]][index] || [50, 50],
}));

// Новая учебная программа: числа становятся персонажами, а результат виден как действие над ними.
const numericBasicSpecs = [
  ["add", "Сложение агентов", "Сложи два числа: 1 + 1 = 2.", "a = 1\nb = 1", 2, "result = a + b", "На каждом входе работает числовой агент."],
  ["subtract", "Разность сигналов", "Вычти второй сигнал из первого.", "a = 9\nb = 4", 5, "result = a - b", "Вычитание оставляет разницу между двумя агентами."],
  ["multiply", "Умножение пары", "Умножь два числа и передай их общий заряд.", "a = 3\nb = 4", 12, "result = a * b", "Два агента объединяют свои значения в произведение."],
  ["divide", "Деление потока", "Раздели первый сигнал на второй.", "a = 8\nb = 2", 4, "result = a / b", "Деление превращает пару входов в один новый сигнал."],
  ["square", "Квадратный цех", "Возведи каждое число в квадрат.", "numbers = [1, 2, 3, 4]", [1, 4, 9, 16], "result = [n ** 2 for n in numbers]", "Каждый агент берёт своё число и создаёт его квадрат."],
  ["double", "Удвоитель", "Удвой каждый числовой сигнал.", "numbers = [2, 4, 6]", [4, 8, 12], "result = [n * 2 for n in numbers]", "У каждого агента появляется усиленная копия значения."],
  ["sum", "Сумма команды", "Собери три числа в один общий результат.", "numbers = [2, 5, 7]", 14, "result = sum(numbers)", "Рабочие передают числа в общий аккумулятор."],
  ["maximum", "Самый высокий", "Оставь число с максимальным значением.", "numbers = [4, 12, 7]", 12, "result = max(numbers)", "Агенты сравнивают высоту своих сигналов."],
  ["minimum", "Самый низкий", "Найди минимальное число в группе.", "numbers = [8, 3, 5]", 3, "result = min(numbers)", "Группа выстраивается и выбирает самый тихий сигнал."],
  ["remainder", "Остаток деления", "Найди остаток после деления 17 на 5.", "a = 17\nb = 5", 2, "result = a % b", "Делитель забирает полные группы, а остаток остаётся у агента."],
  ["power", "Степенной реактор", "Возведи 2 в третью степень.", "base = 2\nexponent = 3", 8, "result = base ** exponent", "Один агент усиливает значение несколько раз."],
  ["absolute", "Модуль сигнала", "Убери знак минус у числового сигнала.", "number = -7", 7, "result = abs(number)", "Агент переворачивается на положительную сторону шкалы."],
  ["even", "Чётный сканер", "Проверь, является ли 14 чётным.", "number = 14", true, "result = number % 2 == 0", "Сканер проверяет, делится ли число на два без остатка."],
  ["average", "Среднее значение", "Найди среднее двух сигналов.", "a = 6\nb = 10", 8, "result = (a + b) / 2", "Два агента сходятся в одной средней точке."],
  ["compare", "Сравнение чисел", "Проверь, больше ли 9, чем 6.", "a = 9\nb = 6", true, "result = a > b", "Два агента сравнивают высоту и поднимают флаг ответа."],
];

const numericAdvancedSpecs = [
  ["advanced-sum-loop", "Сумма без sum", "Сложи числа циклом, не используя готовую функцию sum.", "numbers = [3, 5, 7, 9]", 24],
  ["advanced-factorial", "Факториальная цепочка", "Вычисли 5! с помощью цикла.", "number = 5", 120],
  ["advanced-even-list", "Команда чётных", "Оставь из потока только чётные числа.", "numbers = [1, 4, 7, 8, 10]", [4, 8, 10]],
  ["advanced-running", "Накопитель", "Построй список накопленных сумм.", "numbers = [2, 3, 4]", [2, 5, 9]],
  ["advanced-differences", "Разность соседей", "Найди разницы между соседними числами.", "numbers = [10, 7, 3]", [-3, -4]],
  ["advanced-count", "Счётчик цели", "Посчитай, сколько раз встречается число 3.", "numbers = [3, 1, 3, 4, 3]", 3],
  ["advanced-closest", "Ближайший сигнал", "Найди число, ближайшее к 10.", "numbers = [3, 8, 14, 20]", 8],
  ["advanced-digits", "Сумма цифр", "Сложи цифры числа 2026.", "number = 2026", 10],
  ["advanced-rotate", "Числовой поворот", "Перенеси первый элемент списка в конец.", "numbers = [1, 2, 3, 4]", [2, 3, 4, 1]],
  ["advanced-pairs", "Пары агентов", "Собери суммы соседних пар.", "numbers = [1, 2, 3, 4]", [3, 7]],
];

const numericAdvancedHints = {
  "advanced-sum-loop": ["total = 0", "for n in numbers:"],
  "advanced-factorial": ["result = 1", "for n in range(1, number + 1):"],
  "advanced-even-list": ["for n in numbers", "if n % 2 == 0"],
  "advanced-running": ["running = 0", "result.append(running)"],
  "advanced-differences": ["numbers[i + 1]", "numbers[i + 1] - numbers[i]"],
  "advanced-count": ["count = 0", "if n == 3:"],
  "advanced-closest": ["min(numbers", "key=lambda n: abs(n - 10)"],
  "advanced-digits": ["str(number)", "sum(int(d) for d in"] ,
  "advanced-rotate": ["numbers[1:]", "numbers[:1]"],
  "advanced-pairs": ["range(0, len(numbers), 2)", "numbers[i] + numbers[i + 1]"],
};

function createNumericLevel([id, title, mission, initial, expected, solution, insight], index, advanced = false) {
  const inputValues = [...initial.matchAll(/-?\d+(?:\.\d+)?/g)].map((match) => Number(match[0]));
  const starter = `${initial}\n\n# Напиши решение ниже\n`;
  return {
    id, index: String(index).padStart(2, "0"), title, short: advanced ? "Numbers / advanced" : "Numbers / lab",
    mission, description: mission, levelHint: advanced ? "Напиши решение самостоятельно и посмотри, как агенты проходят вычисления." : "Измени выражение result и наблюдай, как числа превращаются в новый результат.",
    goal: `result == ${JSON.stringify(expected)}`, constraint: advanced ? "Самостоятельно · Python" : "Python", input: inputValues, expected,
    inputType: "числа · рабочие агенты", starter, hint: mission, hints: numericAdvancedHints[id] || (solution ? ["result =", solution.replace(/^result\s*=\s*/, "")] : ["result = ..."]), insight: insight || "Каждое промежуточное значение можно увидеть на сцене.",
    sceneType: "number", actions: ["Агенты получают числа", "Выполняют твою операцию", "Собирают результат"],
    run: () => ({ result: expected, states: ["input", "operation", "result"] }),
  };
}

const numericBasicLevels = numericBasicSpecs.map((spec, index) => createNumericLevel(spec, index + 1));
const numericAdvancedLevels = numericAdvancedSpecs.map((spec, index) => createNumericLevel([...spec, undefined, "Рабочие выполняют самостоятельный числовой алгоритм."], index + BASIC_COUNT + 1, true));
levels.splice(0, levels.length, ...expeditionLevels);
const difficultyNames = { easy: "Лёгкий", medium: "Средний", hard: "Сложный" };
const difficultyFor = (index) => levels[index].difficulty;
const EXPEDITION_COUNT = expeditionLevels.length;
const ADVANCED_START = 0;
const ADVANCED_END = EXPEDITION_COUNT;
const ROUTE_START = 0;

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

const pythonKeywords = new Set(["and", "as", "assert", "async", "await", "break", "class", "continue", "def", "elif", "else", "for", "from", "if", "import", "in", "is", "lambda", "not", "or", "pass", "raise", "return", "try", "while", "with", "yield"]);
const pythonBuiltins = new Set(["bool", "dict", "enumerate", "float", "int", "len", "list", "max", "min", "print", "range", "set", "sorted", "str", "sum", "tuple", "zip"]);

// Подсветка остаётся локальной: она не исполняет код и не добавляет зависимость к игре.
function highlightPythonLine(line) {
  const tokens = [];
  let cursor = 0;

  const push = (text, className = "") => tokens.push({ text, className });

  while (cursor < line.length) {
    const current = line[cursor];
    if (/\s/.test(current)) {
      const start = cursor;
      while (cursor < line.length && /\s/.test(line[cursor])) cursor += 1;
      push(line.slice(start, cursor));
      continue;
    }
    if (current === "#") {
      push(line.slice(cursor), "syntax-comment");
      break;
    }
    if (current === "\"" || current === "'") {
      const quote = current;
      const start = cursor;
      cursor += 1;
      while (cursor < line.length) {
        if (line[cursor] === "\\") cursor += 2;
        else if (line[cursor] === quote) { cursor += 1; break; }
        else cursor += 1;
      }
      push(line.slice(start, cursor), "syntax-string");
      continue;
    }
    if (/\d/.test(current)) {
      const start = cursor;
      while (cursor < line.length && /[\d.]/.test(line[cursor])) cursor += 1;
      push(line.slice(start, cursor), "syntax-number");
      continue;
    }
    if (/[A-Za-z_]/.test(current)) {
      const start = cursor;
      while (cursor < line.length && /[A-Za-z0-9_]/.test(line[cursor])) cursor += 1;
      const word = line.slice(start, cursor);
      push(word, pythonKeywords.has(word) ? "syntax-keyword" : pythonBuiltins.has(word) ? "syntax-builtin" : "syntax-name");
      continue;
    }
    const operator = line.slice(cursor, cursor + 2);
    if (["==", "!=", "<=", ">=", "//", "**", "+=", "-=", "*=", "/="].includes(operator)) {
      push(operator, "syntax-operator");
      cursor += 2;
      continue;
    }
    push(current, "=+-*/%<>!&|^~".includes(current) ? "syntax-operator" : "syntax-punctuation");
    cursor += 1;
  }

  return tokens;
}

function HighlightedCode({ code, activeLine, errorLine, issueLines = [] }) {
  return (
    <pre className="code-highlight" aria-hidden="true">
      {code.split("\n").map((line, index) => (
        <span className={`code-highlight-line ${activeLine === index + 1 ? "active-line" : ""} ${errorLine === index + 1 || issueLines.includes(index + 1) ? "error-line" : ""}`} key={`${index}-${line}`}>
          {highlightPythonLine(line).map((token, tokenIndex) => <span className={token.className} key={`${index}-${tokenIndex}`}>{token.text}</span>)}
          {index < code.split("\n").length - 1 ? "\n" : ""}
        </span>
      ))}
    </pre>
  );
}

function buildTrace(level, result, fallback, executionTrace = []) {
  const states = fallback.states || ["input", "transform", "result"];
  // Для сложных уровней подписи трейсинга задаются рядом с их учебной задачей.
  const defaultCopy = {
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
  const copy = level.traceCopy || defaultCopy || states.map((name, index) => [index === 0 ? "Вход" : index === states.length - 1 ? "Результат" : "Преобразование", name, "промежуточное состояние"]);

  return states.map((_, index) => {
    let value = index === states.length - 1 ? result : index === 0 ? level.input : "…";
    if (level.id === "reverse" && index === 1) value = ["syntax", "trace", "paradox", "compiler"];
    if (level.id === "anagram" && index > 0) value = index < 3 ? ["e", "i", "l", "n", "s", "t"] : true;
    if (level.id === "search" && index === 1) value = "True";
    const [label, code, helper] = copy[index] || ["Шаг", "…", "промежуточное состояние"];
    if (label === "Результат") value = result;
    return { label, code, helper, value, line: executionTrace[index]?.line || index + 1 };
  });
}

function resultExpression(code) {
  const lines = code.split("\n");
  for (let index = lines.length - 1; index >= 0; index -= 1) {
    const match = lines[index].match(/^\s*result\s*=\s*(.+)$/);
    if (match) return match[1].trim();
  }
  return "твоя операция";
}

function numericTraceValue(locals) {
  const values = Object.values(locals || {}).map((raw) => normalizePythonValue(raw));
  return values.find((value) => typeof value === "number" || Array.isArray(value)) || "…";
}

function buildNumericTrace(level, result, executionTrace = [], code = "", includeResult = true) {
  const lines = code.split("\n");
  const trace = [{ label: "Вход", code: "input", helper: "числовые агенты получили значения", value: level.input, line: 1 }];
  const seenLines = new Set();

  executionTrace.forEach((entry) => {
    const line = Number(entry.line) || 1;
    if (seenLines.has(line) || line > lines.length) return;
    seenLines.add(line);
    const source = lines[line - 1]?.trim();
    if (!source || source.startsWith("#")) return;
    trace.push({ label: "Операция", code: source, helper: `агенты выполняют строку ${line}`, value: numericTraceValue(entry.locals), line });
  });

  if (includeResult) {
    trace.push({ label: "Результат", code: "result", helper: "агенты собрали новый числовой ответ", value: result, line: findResultLine(code) || lines.length });
  }
  return trace;
}

function buildNumericErrorTrace(level, message, errorLine, executionTrace = [], code = "") {
  const trace = buildNumericTrace(level, null, executionTrace, code, false);
  trace.push({ label: "Сбой", code: errorLine ? `line ${errorLine}` : "runtime", helper: message, value: "агенты остановились", line: errorLine || trace.at(-1)?.line || 1 });
  return trace;
}

function movementState(commands) {
  let x = 0;
  let y = 0;
  let heading = 0;
  const visited = [[x, y]];
  const directions = ["E", "N", "W", "S"];
  const delta = [[1, 0], [0, 1], [-1, 0], [0, -1]];

  commands.forEach((command) => {
    if (command === "left") heading = (heading + 3) % 4;
    if (command === "right") heading = (heading + 1) % 4;
    if (command === "forward" || command === "back") {
      const direction = command === "back" ? (heading + 2) % 4 : heading;
      x += delta[direction][0];
      y += delta[direction][1];
      visited.push([x, y]);
    }
  });

  return { x, y, heading, direction: directions[heading], visited };
}

function movementCommandLines(code) {
  return code.split("\n").reduce((lines, line, index) => {
    if (/^\s*(forward|left|right|back)\(\s*\)\s*$/.test(line)) lines.push(index + 1);
    return lines;
  }, []);
}

function buildMovementTrace(level, result, executionSteps = [], code = "") {
  const commands = executionSteps.length ? executionSteps.map((step) => step.command) : Array.isArray(result) ? result : [];
  const commandLines = movementCommandLines(code);
  const start = movementState([]);
  const trace = [{
    label: "Старт",
    code: "ready()",
    helper: "работник ждёт первую команду",
    value: "x=0 · y=0 · E",
    line: 1,
    movement: { ...start, command: "start" },
  }];

  commands.forEach((command, index) => {
    const state = movementState(commands.slice(0, index + 1));
    const isTurn = command === "left" || command === "right";
    trace.push({
      label: isTurn ? "Поворот" : "Шаг",
      code: `${command}()`,
      helper: isTurn ? `направление ${state.direction}` : `клетка x=${state.x}, y=${state.y}`,
      value: `x=${state.x} · y=${state.y} · ${state.direction}`,
      line: commandLines[index] || 1,
      movement: { ...state, command },
    });
  });

  const finish = movementState(commands);
  trace.push({
    label: "Результат",
    code: "result",
    helper: JSON.stringify(level.expected) === JSON.stringify(result) ? "маршрут совпал с целью" : "маршрут нужно поправить",
    value: result,
    line: findResultLine(code) || commandLines.at(-1) || 1,
    movement: { ...finish, command: "result" },
  });
  return trace;
}

// Небольшие маршруты объясняют смысл обычных задач: рабочий не просто идёт, а проходит свою операционную схему.
const visualRoutePatterns = {
  reverse: ["forward", "forward", "right"],
  anagram: ["forward", "left", "forward", "right"],
  search: ["forward", "forward"],
  sum: ["forward", "forward", "forward"],
  filter: ["forward", "right", "forward"],
  unique: ["forward", "left", "forward"],
  peak: ["forward", "forward", "right"],
  counter: ["forward", "left", "left"],
  sort: ["forward", "right", "forward"],
  length: ["forward", "forward"],
  minimum: ["forward", "left", "forward"],
  squares: ["forward", "forward", "right"],
  palindrome: ["forward", "left", "forward"],
  frequency: ["forward", "right", "left", "forward"],
  flatten: ["forward", "forward", "right", "forward"],
};

function visualCommandsFor(level, count) {
  const pattern = visualRoutePatterns[level.id] || ["forward", "right", "forward", "left"];
  return Array.from({ length: count }, (_, index) => pattern[index % pattern.length]);
}

function buildErrorTrace(level, message, errorLine, executionTrace = []) {
  return [
    { label: "Вход", code: "input", helper: "данные загружены", value: level.input, line: executionTrace[0]?.line || 1 },
    { label: "Сбой", code: errorLine ? `line ${errorLine}` : "runtime", helper: message, value: "execution stopped", line: errorLine || executionTrace.at(-1)?.line || 1 },
  ];
}

// Неверный ответ не указывает однозначно на ошибку; выделяем последнее присваивание result как место для проверки.
function findResultLine(code) {
  const lines = code.split("\n");
  for (let index = lines.length - 1; index >= 0; index -= 1) {
    if (/^\s*result\s*(?:=(?!=)|\+=|-=|\*=|\/=|%=)/.test(lines[index])) return index + 1;
  }
  return null;
}

function expectedFor(level) {
  return level.expected;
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
            <small>STEP {String(index + 1).padStart(2, "0")} · LINE {String(item.line || index + 1).padStart(2, "0")}</small>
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

function WorkerFigure({ className = "stage-worker", style }) {
  return (
    <div className={className} style={style} aria-hidden="true">
      <span className="worker-shadow"></span>
      <span className="worker-head"><i></i><i></i></span>
      <span className="worker-body"></span>
      <span className="worker-leg worker-leg-left"></span>
      <span className="worker-leg worker-leg-right"></span>
      <span className="worker-arm worker-arm-left"></span>
      <span className="worker-arm worker-arm-right"></span>
    </div>
  );
}

function ExecutionStage({ level, trace, traceIndex, isPlaying, hasResult, success, runtimeError, errorLine, result, code }) {
  const step = Math.min(traceIndex, Math.max(0, trace.length - 1));
  const hasError = Boolean(runtimeError);
  const routeMode = level.execution === "movement";
  const numericMode = level.sceneType === "number";
  const adventureMode = level.sceneType === "adventure";
  // Клеточная карта нужна только для маршрутов; числовые агенты работают на чистой сцене.
  const shouldShowPath = !numericMode && (routeMode || trace.length > 0);
  const visualCommands = routeMode ? level.expected : visualCommandsFor(level, Math.max(trace.length - 1, 1));
  const movement = trace[step]?.movement || (shouldShowPath ? { ...movementState(visualCommands.slice(0, step)), command: visualCommands[step - 1] || "start" } : { x: 0, y: 0, heading: 0, direction: "E", visited: [[0, 0]], command: "start" });
  const target = shouldShowPath ? movementState(visualCommands) : null;
  const replicateMode = level.sceneType === "replicate";
  const actorsVisible = numericMode || (replicateMode && trace.length > 0 && step >= 1);
  const actorValues = level.input.slice(0, 5);
  const operation = resultExpression(code);
  const numberSummary = level.id === "add" ? `${level.input[0]} + ${level.input[1]} = ${hasResult && !runtimeError ? result : "?"}` : level.id === "square" ? "каждый агент: число² → новый агент" : `${operation} → ${hasResult && !runtimeError ? formatValue(result) : "?"}`;
  const action = hasError ? `Работник остановился на строке ${errorLine || "?"}` : routeMode ? trace[step]?.helper || "Сцена готова к запуску" : level.actions?.[step] || "Сцена готова к запуску";
  const tokens = level.input.slice(0, 6);

  return (
    <div className={`execution-stage stage-${level.id} stage-${level.sceneType || "process"} ${routeMode ? "stage-route" : ""} ${shouldShowPath ? "stage-show-path" : ""} ${actorsVisible ? "stage-has-actors" : ""} stage-step-${step} ${isPlaying ? "is-playing" : ""} ${hasError ? "is-error" : hasResult ? (success ? "is-success" : "is-check") : ""} ${routeMode && hasResult && !success && !hasError && !isPlaying && step === trace.length - 1 ? "hero-fallen" : ""}`}>
      <div className="stage-toolbar">
        <div><span className="stage-live-dot"></span><strong>{hasError ? "СЦЕНА ОСТАНОВЛЕНА" : "ЖИВАЯ СЦЕНА"}</strong></div>
        <span>{hasError ? "ERROR" : trace.length ? `ШАГ ${String(step + 1).padStart(2, "0")} / ${trace.length}` : "ОЖИДАНИЕ"}</span>
      </div>
      <div className="stage-room" aria-label={routeMode ? "Клеточная карта маршрута рабочего" : "Визуализация выполнения Python"}>
        {adventureMode && <div className="dungeon-decor" aria-hidden="true"><span className="dungeon-arch"></span><span className="dungeon-torch torch-left">✦</span><span className="dungeon-torch torch-right">✦</span><span className="dungeon-banner">✧</span><span className="dungeon-column column-left"></span><span className="dungeon-column column-right"></span><span className="dungeon-crates"><i></i><i></i></span><span className="dungeon-vines"></span><span className="dungeon-stones"><i></i><i></i><i></i></span></div>}
        {shouldShowPath ? adventureMode ? <div className="adventure-map" aria-hidden="true">
          {Array.from({ length: 45 }, (_, index) => {
            const x = index % 9 - 4;
            const y = 2 - Math.floor(index / 9);
            const visited = movement.visited.some(([visitedX, visitedY]) => visitedX === x && visitedY === y);
            return <span className={`adventure-tile ${visited ? "visited" : ""}`} style={{ "--cell-x": x, "--cell-y": y }} key={`${x}-${y}`}></span>;
          })}
          {movement.visited.map(([x, y], index) => <span className="adventure-path-node" style={{ "--cell-x": x, "--cell-y": y }} key={`path-${x}-${y}-${index}`}></span>)}
          <span className="adventure-hazard hazard-one">◆</span>
          <span className="adventure-hazard hazard-two">◆</span>
          <span className="adventure-crystal" style={{ "--target-x": target.x, "--target-y": target.y }}>✦</span>
          <span className="adventure-portal" style={{ "--cell-x": 0, "--cell-y": 0 }}>◎</span>
        </div> : <div className="route-board" aria-hidden="true">
          {Array.from({ length: 45 }, (_, index) => {
            const x = index % 9 - 4;
            const y = 2 - Math.floor(index / 9);
            const visited = movement.visited.some(([visitedX, visitedY]) => visitedX === x && visitedY === y);
            return <span className={`route-cell ${visited ? "visited" : ""}`} style={{ "--cell-x": x, "--cell-y": y }} key={`${x}-${y}`}></span>;
          })}
          <span className="route-target" style={{ "--target-x": target.x, "--target-y": target.y }}>★</span>
        </div> : <div className="stage-grid"></div>}
        <div className="stage-window"><span></span><span></span><span></span></div>
        <div className="stage-label stage-label-input">{adventureMode ? "BASE" : "INPUT"}</div>
        <div className="stage-label stage-label-output">{adventureMode ? "CRYSTAL" : "OUTPUT"}</div>
        <div className={`stage-shelf ${routeMode ? "route-hidden" : ""}`}>
          {tokens.map((token, index) => <span className={`stage-token token-${index}`} style={{ "--token-index": index }} key={`${token}-${index}`}>{String(token)}</span>)}
        </div>
        <div className={`stage-conveyor ${routeMode ? "route-hidden" : ""}`}><span></span><span></span><span></span><span></span></div>
        <div className="stage-output-box"><span className="output-arrow">{adventureMode ? "✦" : "↓"}</span><small>{hasError ? "FAULT" : adventureMode ? "GOAL" : "RESULT"}</small><strong>{hasError ? "ERR" : hasResult ? (success ? "OK" : "CHECK") : "?"}</strong></div>
        {actorsVisible ? <div className="stage-actors" aria-label={`Рабочие обрабатывают ${actorValues.length} элемента`}>
          {actorValues.map((value, index) => <div className="stage-actor" style={{ "--actor-index": index }} key={`${String(value)}-${index}`}>
            <span className="number-badge">{String(value)}</span>
            <span className="actor-task">{level.id === "square" ? `${value}² → ${Number(value) ** 2}` : numericMode ? operation : `item ${index + 1}`}</span>
            <WorkerFigure className="stage-worker" />
          </div>)}
        </div> : <WorkerFigure className="stage-worker" style={shouldShowPath ? { "--route-x": movement.x, "--route-y": movement.y, "--route-angle": `${movement.heading * 90}deg` } : undefined} />}
        {numericMode && <div className="stage-number-result">{numberSummary}</div>}
        {routeMode && hasResult && !success && !hasError && !isPlaying && step === trace.length - 1 && <div className="fallen-message" role="status">✕ Маршрут не совпал — попробуй ещё раз</div>}
        <div className={`stage-signal ${routeMode ? "route-hidden" : ""}`}><span></span><b></b><i></i></div>
        <div className="stage-code-chip"><span>PYTHON 3.11</span><strong>{hasError ? `line ${errorLine || "?"}` : trace.length ? trace[step]?.code : "ready()"}</strong></div>
      </div>
      <div className="stage-caption"><span>{action}</span><small>{hasError ? runtimeError : shouldShowPath ? `команда: ${movement.command || "ожидание"} · направление ${movement.direction}` : hasResult ? (success ? "Ответ совпал с целью" : "Проверь результат") : "Запусти решение, чтобы начать"}</small></div>
    </div>
  );
}

const worlds = [
  { name: "Подземелье искр", description: "Первые шаги и повороты в древних залах.", start: 0, end: 5, color: "#f6bd68" },
  { name: "Кристальные острова", description: "Мосты, кристаллы и маршруты среди руин.", start: 5, end: 10, color: "#8ff0d3" },
  { name: "Звёздный портал", description: "Новые испытания для опытного путешественника.", start: 10, end: 14, color: "#bfa3ff" },
];
const heroes = [{ id: "ember", name: "Искра", color: "#ff9272" }, { id: "aqua", name: "Волна", color: "#71d9d4" }, { id: "violet", name: "Луна", color: "#bd9bfa" }, { id: "forest", name: "Лист", color: "#a8d778" }, { id: "sun", name: "Сол", color: "#f4c769" }, { id: "rose", name: "Роза", color: "#f399b6" }, { id: "sky", name: "Небо", color: "#8abff5" }, { id: "silver", name: "Страж", color: "#c2cbd3" }];

function ExpeditionMap({ levels, completed, activeIndex, onSelectLevel, worldIndex, setWorldIndex, hero, setHero }) {
  const world = worlds[worldIndex];
  const completedCount = levels.filter((_, index) => index >= world.start && index < world.end && completed.has(index)).length;
  return (
    <section className="map-screen" aria-label="Карта кодовой экспедиции">
      <div className="map-topline"><span>Карта экспедиции</span><span>Путешествие с Python</span></div>
      <header className="map-header">
        <div><p className="map-kicker">Мир {worldIndex + 1} из {worlds.length}</p><h1>{world.name}</h1><p>{world.description}</p></div>
        <div className="map-progress"><span>Пройдено в этом мире</span><strong>{completedCount} / {world.end - world.start}</strong><div><i style={{ width: `${(completedCount / (world.end - world.start)) * 100}%` }} /></div></div>
      </header>
      <nav className="world-switcher" aria-label="Выбор мира">{worlds.map((item, index) => <button key={item.name} aria-pressed={worldIndex === index} onClick={() => setWorldIndex(index)}><span>0{index + 1}</span> {item.name}</button>)}</nav>
      <div className="hero-picker"><strong>Твой герой</strong><div>{heroes.map((item) => <button key={item.id} aria-pressed={hero === item.id} onClick={() => setHero(item.id)}><span style={{ color: item.color }}>●</span> {item.name}</button>)}</div><div className="hero-preview" aria-label={`Выбран герой: ${heroes.find((item) => item.id === hero)?.name || "Искра"}`}><WorkerFigure className="preview-worker" /><span>Выбран: <b>{heroes.find((item) => item.id === hero)?.name || "Искра"}</b></span></div></div>
      <div className="map-canvas" style={{ "--world-accent": world.color }}>
        <div className="world-landscape" aria-hidden="true"><span className="landscape-mountain mountain-one"></span><span className="landscape-mountain mountain-two"></span><span className="landscape-tower tower-one"></span><span className="landscape-tower tower-two"></span><span className="landscape-gate">✦</span><span className="landscape-label">КРАЙ НЕИЗВЕДАННОГО</span></div>
        <div className="map-skyline skyline-left" aria-hidden="true"></div>
        <div className="map-skyline skyline-right" aria-hidden="true"></div>
        <div className="map-lava" aria-hidden="true"><span></span><span></span><span></span></div>
        <div className="map-crystal-cluster crystal-cluster-a" aria-hidden="true">◆ ◆</div>
        <div className="map-crystal-cluster crystal-cluster-b" aria-hidden="true">◆ ◆ ◆</div>
        <div className="map-ruin ruin-one" aria-hidden="true"><i></i><i></i><i></i></div>
        <div className="map-ruin ruin-two" aria-hidden="true"><i></i><i></i><i></i></div>
        <div className="map-path" aria-hidden="true"></div>
        <div className="map-compass" aria-hidden="true"><span>N</span><b>◆</b><small>SECTOR 01</small></div>
        {levels.map((item, index) => index >= world.start && index < world.end && (
          <button className={`map-level-node ${completed.has(index) ? "completed" : ""} ${activeIndex === index ? "active" : ""}`} style={{ "--map-x": `${item.mapPosition[0]}%`, "--map-y": `${item.mapPosition[1]}%` }} key={item.id} onClick={() => onSelectLevel(index)} aria-label={`Открыть уровень ${item.index}: ${item.title}`}>
            <span className="node-pulse"></span><strong>{item.index}</strong><small>{item.title}</small>{completed.has(index) && <em>✓</em>}
          </button>
        ))}
        {activeIndex >= world.start && activeIndex < world.end && <div className="map-character-marker" style={{ "--map-x": `${levels[activeIndex]?.mapPosition?.[0] || 12}%`, "--map-y": `${levels[activeIndex]?.mapPosition?.[1] || 70}%` }} aria-hidden="true"><span>◆</span></div>}
      </div>
      <footer className="map-footer"><div><strong>Выбери миссию</strong><small>Нажми на точку маршрута, чтобы начать</small></div></footer>
    </section>
  );
}

function App() {
  const [worldIndex, setWorldIndex] = useState(0);
  const [hero, setHero] = useState(() => localStorage.getItem("compiler-hero") || "ember");
  useEffect(() => { localStorage.setItem("compiler-hero", hero); }, [hero]);
  const [levelIndex, setLevelIndex] = useState(0);
  const [mode, setMode] = useState("solve");
  const [code, setCode] = useState(levels[0].starter);
  const [attempts, setAttempts] = useState({});
  const [best, setBest] = useState({});
  const [completed, setCompleted] = useState(() => {
    try { const saved = JSON.parse(localStorage.getItem("compiler-paradox-expedition-v1") || "[]"); return new Set(Array.isArray(saved) ? saved.filter((n) => Number.isInteger(n) && n >= 0 && n < levels.length) : []); } catch { return new Set(); }
  });
  const [campaign, setCampaign] = useState("expedition");
  const [difficulty, setDifficulty] = useState("all");
  const [victoryOpen, setVictoryOpen] = useState(false);
  const [victoryPending, setVictoryPending] = useState(false);
  const victoryRef = useRef(null);
  const [hintOpen, setHintOpen] = useState(false);
  const [hintIndex, setHintIndex] = useState(0);
  const [mapOpen, setMapOpen] = useState(true);
  const [sceneView, setSceneView] = useState(false);
  const [trace, setTrace] = useState([]);
  const [traceIndex, setTraceIndex] = useState(0);
  const [result, setResult] = useState(null);
  const [hasResult, setHasResult] = useState(false);
  const [success, setSuccess] = useState(false);
  const [runtimeError, setRuntimeError] = useState("");
  const [errorLine, setErrorLine] = useState(null);
  const [syntaxIssue, setSyntaxIssue] = useState(null);
  const [nameIssues, setNameIssues] = useState([]);
  const [selectedCommand, setSelectedCommand] = useState("forward");
  const [resultLine, setResultLine] = useState(null);
  const [activeLine, setActiveLine] = useState(null);
  const [traceStatus, setTraceStatus] = useState("ожидание исполнения");
  const [traceTime, setTraceTime] = useState("-- ms");
  const [isRunning, setIsRunning] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [playbackDelay, setPlaybackDelay] = useState(900);
  const [helpOpen, setHelpOpen] = useState(false);
  const [engineReady, setEngineReady] = useState(false);
  const [engineLabel, setEngineLabel] = useState("Python engine / loading");
  const [toast, showToast] = useToast();
  const dialogRef = useRef(null);
  const pyodideRef = useRef(null);
  const pyodidePromiseRef = useRef(null);
  const editorRef = useRef(null);
  const highlightRef = useRef(null);
  const level = levels[levelIndex];
  const campaignStart = 0;
  const campaignEnd = levels.length;
  const campaignCompleted = Array.from({ length: campaignEnd - campaignStart }, (_, i) => completed.has(campaignStart + i)).filter(Boolean).length;
  const campaignTitle = "ПОДЗЕМЕЛЬЕ КОДА";

  useEffect(() => { try { localStorage.setItem("compiler-paradox-expedition-v1", JSON.stringify([...completed])); } catch { /* Игра работает и без сохранения. */ } }, [completed]);

  const lineNumbers = useMemo(() => code.split("\n").map((_, index) => String(index + 1).padStart(2, "0")), [code]);
  const expected = expectedFor(level);
  const golfScore = mode === "golf" ? code.length : "--";
  const hintList = level.hints?.length ? level.hints : [level.hint || "Разбей задачу на небольшие шаги."];
  const commands = { forward: "Сделать один шаг вперёд по направлению взгляда.", left: "Повернуть налево на 90° без движения.", right: "Повернуть направо на 90° без движения.", back: "Сделать один шаг назад, не разворачиваясь." };

  useEffect(() => {
    setSyntaxIssue(null);
    setNameIssues([]);
    if (!engineReady || !pyodideRef.current) return undefined;
    const timer = setTimeout(() => {
      try {
        const check = `import ast, builtins, json\n__source = ${JSON.stringify(code)}\n__issues = []\ntry:\n    __tree = ast.parse(__source, filename="solution.py")\n    __known = set(dir(builtins)) | {"forward", "left", "right", "back", "moves", "trace_steps", "__name__"}\n    for __node in ast.walk(__tree):\n        if isinstance(__node, ast.Name) and isinstance(__node.ctx, (ast.Store, ast.Del)):\n            __known.add(__node.id)\n        elif isinstance(__node, (ast.FunctionDef, ast.AsyncFunctionDef, ast.ClassDef)):\n            __known.add(__node.name)\n        elif isinstance(__node, ast.arg):\n            __known.add(__node.arg)\n        elif isinstance(__node, (ast.Import, ast.ImportFrom)):\n            __known.update(alias.asname or alias.name.split('.')[0] for alias in __node.names if alias.name != '*')\n    for __node in ast.walk(__tree):\n        if isinstance(__node, ast.Name) and isinstance(__node.ctx, ast.Load) and __node.id not in __known:\n            __issues.append({"line": __node.lineno, "message": "Возможно, неизвестное имя: " + __node.id, "kind": "name"})\nexcept SyntaxError as e:\n    __issues.append({"line": e.lineno, "message": e.msg, "kind": "syntax"})\njson.dumps(__issues)`;
        const issues = JSON.parse(String(pyodideRef.current.runPython(check)));
        setSyntaxIssue(issues.find((issue) => issue.kind === "syntax") || null);
        setNameIssues(issues.filter((issue) => issue.kind === "name"));
      } catch { setSyntaxIssue(null); setNameIssues([]); }
    }, 200);
    return () => clearTimeout(timer);
  }, [code, engineReady]);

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
    // Автопроигрывание держит сцену и карточки трейса на одном шаге.
    if (!isPlaying || !trace.length) return undefined;
    if (traceIndex >= trace.length - 1) {
      setIsPlaying(false);
      return undefined;
    }
    const timer = setTimeout(() => setTraceIndex((current) => current + 1), playbackDelay);
    return () => clearTimeout(timer);
  }, [isPlaying, trace, traceIndex, playbackDelay]);

  useEffect(() => {
    setActiveLine(trace[traceIndex]?.line || null);
  }, [trace, traceIndex]);

  useEffect(() => {
    if (victoryPending && trace.length && traceIndex === trace.length - 1 && !isPlaying) {
      setVictoryPending(false);
      setVictoryOpen(true);
    }
  }, [victoryPending, trace, traceIndex, isPlaying]);

  useEffect(() => {
    const dialog = victoryRef.current;
    if (!dialog) return;
    if (victoryOpen && !dialog.open) dialog.showModal();
    if (!victoryOpen && dialog.open) dialog.close();
  }, [victoryOpen]);

  const selectLevel = (nextIndex) => {
    setVictoryPending(false);
    setVictoryOpen(false);
    setLevelIndex(nextIndex);
    setMapOpen(false);
    setCode(levels[nextIndex].starter);
    setTrace([]);
    setTraceIndex(0);
    setHasResult(false);
    setSuccess(false);
    setRuntimeError("");
    setErrorLine(null);
    setResultLine(null);
    setActiveLine(null);
    setResult(null);
    setTraceStatus("ожидание исполнения");
    setTraceTime("-- ms");
    setIsPlaying(false);
    setHintOpen(false);
    setHintIndex(0);
  };

  // Pyodide исполняет пользовательский код только в браузере; сервер получает лишь статические файлы.
  const getPythonResult = async (pythonCode, movementMode = false) => {
    if (!window.loadPyodide) throw new Error("engine unavailable");
    const pyodide = pyodideRef.current || await (pyodidePromiseRef.current || window.loadPyodide({ indexURL: PYODIDE_URL }));
    if (!pyodide) throw new Error("engine unavailable");
    pyodideRef.current = pyodide;
    const routeRuntime = `moves = []\ntrace_steps = []\n\ndef forward():\n    moves.append("forward")\n    trace_steps.append({"command": "forward", "moves": moves[:]})\n\ndef left():\n    moves.append("left")\n    trace_steps.append({"command": "left", "moves": moves[:]})\n\ndef right():\n    moves.append("right")\n    trace_steps.append({"command": "right", "moves": moves[:]})\n\ndef back():\n    moves.append("back")\n    trace_steps.append({"command": "back", "moves": moves[:]})`;
    const routeRuntimePayload = movementMode ? JSON.stringify(routeRuntime) : "None";
    const wrapped = `__trace = []\ndef __capture(frame, event, arg):\n    if event == "line" and frame.f_code.co_filename == "<string>":\n        __trace.append({"line": frame.f_lineno, "locals": {k: repr(v) for k, v in frame.f_locals.items() if not k.startswith("__") and k != "__trace"}})\n    return __capture\nimport json\nimport sys\nimport traceback\n__env = {"__name__": "__main__"}\n__route_runtime = ${routeRuntimePayload}\nif __route_runtime is not None:\n    exec(__route_runtime, __env)\n__error = None\n__error_line = None\ntry:\n    sys.settrace(__capture)\n    exec(${JSON.stringify(pythonCode)}, __env)\n    if ${movementMode ? "True" : "False"} and "result" not in __env:\n        __env["result"] = __env.get("moves", [])\nexcept Exception as error:\n    __error = f"{type(error).__name__}: {error}"\n    __frames = traceback.extract_tb(error.__traceback__)\n    __error_line = getattr(error, "lineno", None) or (__frames[-1].lineno if __frames else None)\nfinally:\n    sys.settrace(None)\n__payload = {"result": repr(__env.get("result")) if __error is None else "None", "error": __error, "errorLine": __error_line, "trace": __trace}\njson.dumps(__payload)`;
    const raw = await pyodide.runPythonAsync(wrapped);
    const payload = JSON.parse(String(raw));
    return { value: normalizePythonValue(payload.result), error: payload.error || "", errorLine: payload.errorLine, trace: payload.trace || [] };
  };

  const runCode = async () => {
    setVictoryPending(false);
    setVictoryOpen(false);
    const started = performance.now();
    setAttempts((current) => ({ ...current, [levelIndex]: (current[levelIndex] || 0) + 1 }));
    setIsRunning(true);

    let nextResult = null;
    let executionError = "";
    let executionErrorLine = null;
    let executionTrace = [];
    let backend = "fallback";
    try {
      const execution = await getPythonResult(code, level.execution === "movement");
      nextResult = execution.value;
      executionError = execution.error;
      executionErrorLine = execution.errorLine;
      executionTrace = execution.trace;
      backend = "python";
    } catch {
      if (level.execution !== "movement" && code.trim() === level.starter.trim()) nextResult = level.run().result;
      else {
        executionError = "Демо-режим: код не удалось выполнить";
        backend = "error";
      }
    }

    const elapsed = Math.max(1, Math.round(performance.now() - started));
    const passed = !executionError && JSON.stringify(nextResult) === JSON.stringify(expected);
    const fallback = level.run();
    setResult(nextResult);
    setHasResult(true);
    setSuccess(passed);
    setRuntimeError(executionError);
    setErrorLine(executionErrorLine);
    setResultLine(!executionError && !passed ? findResultLine(code) : null);
    const nextTrace = executionError
      ? level.sceneType === "number"
        ? buildNumericErrorTrace(level, executionError, executionErrorLine, executionTrace, code)
        : buildErrorTrace(level, executionError, executionErrorLine, executionTrace)
      : level.execution === "movement"
        ? buildMovementTrace(level, nextResult, [], code)
        : level.sceneType === "number"
          ? buildNumericTrace(level, nextResult, executionTrace, code)
          : buildTrace(level, nextResult, fallback, executionTrace);
    const initialTraceIndex = executionError ? nextTrace.length - 1 : 0;
    setTrace(nextTrace);
    setTraceIndex(initialTraceIndex);
    setActiveLine(nextTrace[initialTraceIndex]?.line || null);
    setTraceStatus(executionError ? `Выполнение остановлено · ${executionError}` : passed ? "Решение принято · ответ совпал" : "Нужно поправить код · ответ не совпал");
    setTraceTime(`${elapsed} ms`);
    setIsPlaying(!executionError);

    if (passed) {
      setVictoryPending(true);
      setCompleted((current) => new Set(current).add(levelIndex));
      setBest((current) => ({ ...current, [levelIndex]: current[levelIndex] ? Math.min(current[levelIndex], elapsed) : elapsed }));
      showToast("Уровень пройден");
    }
    if (executionError) showToast("Код остановлен: исправь ошибку");
    if (!passed && !executionError && backend === "error") showToast("Проверь синтаксис и значение result");
    setIsRunning(false);
  };

  const updateCode = (nextCode) => {
    setVictoryPending(false);
    setCode(nextCode);
    setRuntimeError("");
    setErrorLine(null);
    setResultLine(null);
    setActiveLine(null);
    setHasResult(false);
    setSuccess(false);
    setResult(null);
    setTrace([]);
    setTraceIndex(0);
    setIsPlaying(false);
    setTraceStatus("код изменён · ждём запуска");
    setTraceTime("-- ms");
  };

  const handleEditorScroll = (event) => {
    if (!highlightRef.current) return;
    highlightRef.current.scrollTop = event.currentTarget.scrollTop;
    highlightRef.current.scrollLeft = event.currentTarget.scrollLeft;
  };

  const handleEditorKeyDown = (event) => {
    if (event.key === "Tab") {
      event.preventDefault();
      const editor = editorRef.current;
      const start = editor.selectionStart;
      editor.setRangeText("    ", start, editor.selectionEnd, "end");
      updateCode(editor.value);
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

  const previousTrace = () => {
    setIsPlaying(false);
    setTraceIndex((current) => Math.max(0, current - 1));
  };

  const togglePlayback = () => {
    if (!trace.length) return;
    if (traceIndex >= trace.length - 1) setTraceIndex(0);
    setIsPlaying((playing) => !playing);
  };

  const resetLevel = () => selectLevel(levelIndex);
  const showNextHint = () => {
    setHintOpen(true);
    setHintIndex((current) => hintOpen ? (current + 1) % hintList.length : 0);
  };
  const progress = `${campaignCompleted} / ${campaignEnd - campaignStart}`;
  const attemptsValue = String(attempts[levelIndex] || 0).padStart(2, "0");
  const bestValue = best[levelIndex] ? `${best[levelIndex]}` : "--";

  return (
    <div className={`app-shell hero-${hero}`} style={{ "--hero-color": heroes.find((item) => item.id === hero)?.color || heroes[0].color }}>
      <header className="topbar">
        <a className="brand" href="#top" aria-label="Парадокс компилятора">
          <span className="brand-mark">&#123; &#125;</span>
          <span><b>ПАРАДОКС</b><small>КОМПИЛЯТОРА</small></span>
        </a>
        <div className="topbar-center"><span className="eyebrow">Подземелье 01</span><span className="slash">/</span><span>{mapOpen ? "Карта экспедиции" : level.title}</span></div>
        <div className="top-actions"><span className="engine-pill"><i className={engineReady ? "ready" : ""}></i><span>{engineLabel}</span></span>{!mapOpen && <button className="map-toggle" onClick={() => setMapOpen(true)}>← Карта</button>}<button className="icon-button" onClick={() => setHelpOpen(true)} title="О проекте" aria-label="О проекте">?</button></div>
      </header>

      <main id="top">
        {mapOpen ? <ExpeditionMap levels={levels} completed={completed} activeIndex={levelIndex} onSelectLevel={selectLevel} worldIndex={worldIndex} setWorldIndex={setWorldIndex} hero={hero} setHero={setHero} /> : <div className={`workspace ${sceneView ? "workspace-scene-view" : ""}`}>
        <aside className="level-rail">
          <div className="rail-heading"><span>{campaignTitle}</span><span className="rail-count">{campaignEnd - campaignStart}</span></div>
          <nav id="level-list" aria-label="Выбор уровня">
            {levels.map((item, index) => index >= campaignStart && index < campaignEnd && (difficulty === "all" || difficultyFor(index) === difficulty) && <button className={`level-button ${index === levelIndex ? "active" : ""} ${completed.has(index) ? "completed" : ""}`} key={item.id} onClick={() => selectLevel(index)}><span className="level-number">{item.index}</span><span><strong>{item.title}</strong><small>{difficultyNames[difficultyFor(index)]} · {item.short}</small></span></button>)}
          </nav>
          <div className="rail-footer"><span className="signal-dot"></span><span>Пройдено<br /><b>{progress}</b> уровней</span></div>
        </aside>

        <section className="main-column">
          <div className="view-switcher" aria-label="Вид уровня"><button type="button" aria-pressed={!sceneView} onClick={() => setSceneView(false)}>Обычный вид</button><button type="button" aria-pressed={sceneView} onClick={() => setSceneView(true)}>Большая сцена</button></div>
          <section className="level-intro">
            <div className="intro-copy">
              <div className="kicker"><span>МИССИЯ {level.index}</span> / КОДОВАЯ ЭКСПЕДИЦИЯ</div>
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
            <div className="how-step"><span>02</span><strong>Напиши</strong><small>команды для героя</small></div>
            <div className="how-step"><span>03</span><strong>Запусти</strong><small>и смотри на карту</small></div>
          </section>

          <div className="campaign-controls" aria-label="Управление уровнями">
            <button onClick={() => setMapOpen(true)}>← Карта экспедиции</button>
            <span>СЛОЖНОСТЬ</span>
            {[['all', 'Все'], ['easy', 'Лёгкий'], ['medium', 'Средний'], ['hard', 'Сложный']].map(([value, label]) => <button key={value} className={difficulty === value ? 'selected' : ''} aria-pressed={difficulty === value} onClick={() => setDifficulty(value)}>{label}</button>)}
            <button onClick={() => selectLevel(campaignStart + (levelIndex - campaignStart + campaignEnd - campaignStart - 1) % (campaignEnd - campaignStart))}>← Назад</button>
            <button onClick={() => selectLevel(campaignStart + (levelIndex - campaignStart + 1) % (campaignEnd - campaignStart))}>Далее →</button>
          </div>

          <section className="control-row"><div className="mode-switch" role="tablist" aria-label="Режим игры"><button className={`mode-button ${mode === "solve" ? "active" : ""}`} onClick={() => setMode("solve")} role="tab" aria-selected={mode === "solve"}>ОБУЧЕНИЕ</button><button className={`mode-button ${mode === "golf" ? "active" : ""}`} onClick={() => setMode("golf")} role="tab" aria-selected={mode === "golf"}>ГОЛЬФ <span>⌘</span></button></div><div className="control-actions"><button className="text-button" onClick={showNextHint}><span className="button-icon">✦</span> Подсказка <small>{hintIndex + 1}/{hintList.length}</small></button><button className="text-button" onClick={resetLevel}><span className="button-icon">↺</span> Сбросить</button><button className="run-button" onClick={runCode} disabled={isRunning}><span className="play-icon">{isRunning ? "◌" : "▶"}</span> {isRunning ? "Запускаю…" : level.execution === "movement" ? "Запустить героя" : "Проверить решение"} <kbd>Ctrl ↵</kbd></button></div></section>
          {hintOpen && <section className="hint-card" role="status"><div><span className="hint-label">ПОДСКАЗКА {String(hintIndex + 1).padStart(2, "0")} · БЕЗ ЛИМИТА</span><strong>{level.execution === "movement" ? "Фрагмент команды для героя" : "Фрагмент решения"}</strong></div><code>{hintList[hintIndex]}</code><button onClick={showNextHint}>Следующий фрагмент →</button></section>}
          {level.execution === "movement" && <section className="command-guide" aria-label="Справочник команд"><div><span className="hint-label">СПРАВОЧНИК ГЕРОЯ</span><strong>Команды Python</strong><p>Выбери команду, чтобы узнать, что она делает.</p><div className="command-tabs">{Object.keys(commands).map((command) => <button key={command} aria-pressed={selectedCommand === command} onClick={() => setSelectedCommand(command)}><code>{command}()</code></button>)}</div></div><div className="command-detail"><strong>{selectedCommand}()</strong><p>{commands[selectedCommand]}</p><small>Без параметров · один вызов — одно действие</small></div></section>}

          <section className="lab-grid">
            <article className="editor-panel panel"><div className="panel-header"><div className="panel-title"><span className="panel-index">01</span><span>ТВОЙ КОД</span></div><span className="file-badge">solution.py</span></div><div className="editor-tip" role="status"><span className="tip-icon">⌘</span><span>{runtimeError && errorLine ? `Ошибка Python: проверь строку ${errorLine}.` : syntaxIssue ? `Синтаксическая ошибка, строка ${syntaxIssue.line}: ${syntaxIssue.message}` : nameIssues.length ? `Строка ${nameIssues[0].line}: ${nameIssues[0].message}` : level.execution === "movement" ? "Напиши команды героя. Служебные функции появятся во время запуска." : resultLine ? `Ответ не совпал. Проверь присваивание result в строке ${resultLine}; причина может быть и в другом месте.` : hasResult && !success ? "Ответ не совпал. Проверь вычисления и переменную result." : <>Напиши решение сам. Нажми «Подсказка», если нужен фрагмент кода.</>}</span></div><div className="editor-wrap"><div className="line-numbers" aria-hidden="true">{lineNumbers.map((line, index) => <div className={`${activeLine === index + 1 ? "active-line-number" : ""} ${errorLine === index + 1 || resultLine === index + 1 || syntaxIssue?.line === index + 1 || nameIssues.some((issue) => issue.line === index + 1) ? "error-line-number" : ""}`} key={`${line}-${index}`}>{line}</div>)}</div><div className="code-editor-surface"><HighlightedCode code={code} activeLine={activeLine} errorLine={errorLine || resultLine || syntaxIssue?.line} issueLines={nameIssues.map((issue) => issue.line)} /><textarea id="code-editor" ref={editorRef} value={code} onChange={(event) => updateCode(event.target.value)} onScroll={handleEditorScroll} onKeyDown={handleEditorKeyDown} spellCheck="false" aria-label="Редактор Python" /></div></div><div className="editor-footer"><span><i className="tiny-dot"></i> Python 3.11 <b className="editor-mode-label">SYNTAX LIVE</b></span><span>{code.length} символов</span></div></article>
            <article className="input-panel panel"><div className="panel-header"><div className="panel-title"><span className="panel-index">02</span><span>ИСПОЛНЕНИЕ</span></div><span className={`live-label ${runtimeError ? "error-label" : ""}`}>{runtimeError ? "ERROR" : "LIVE"}</span></div><ExecutionStage level={level} trace={trace} traceIndex={traceIndex} isPlaying={isPlaying} hasResult={hasResult} success={success} runtimeError={runtimeError} errorLine={errorLine} result={result} code={code} /><div className="input-caption"><span>{level.inputType}</span><span>{runtimeError ? "герой остановился на ошибке" : "герой выполняет твой код"}</span></div></article>
          </section>

          <section className="trace-panel panel"><div className="panel-header trace-header"><div className="panel-title"><span className="panel-index">03</span><span>КАК ИЗМЕНИЛИСЬ ДАННЫЕ</span></div><div className="trace-tools"><span aria-live="polite">{trace.length ? `Шаг ${Math.min(traceIndex + 1, trace.length)} / ${trace.length}` : "Сначала запусти героя"}</span></div></div><div className="playback-controls" aria-label="Управление выполнением"><button onClick={previousTrace} disabled={!trace.length || traceIndex === 0} aria-label="Предыдущий шаг">← Шаг</button><button onClick={togglePlayback} disabled={!trace.length} aria-label={isPlaying ? "Поставить на паузу" : traceIndex >= trace.length - 1 ? "Повторить выполнение" : "Продолжить выполнение"}>{isPlaying ? "Ⅱ Пауза" : traceIndex >= trace.length - 1 && trace.length ? "↻ Повторить" : "▶ Продолжить"}</button><button onClick={stepTrace} disabled={!trace.length || traceIndex >= trace.length - 1} aria-label="Следующий шаг">Шаг →</button><label>Скорость <select value={playbackDelay} onChange={(event) => setPlaybackDelay(Number(event.target.value))}><option value={1500}>Медленно</option><option value={900}>Обычно</option><option value={450}>Быстро</option></select></label></div><div className="trace-canvas"><TraceCanvas trace={trace} traceIndex={traceIndex} /></div><div className="trace-footer"><span>{traceStatus}</span><span>{traceTime}</span></div></section>

          <section className="bottom-grid"><article className={`result-panel panel ${hasResult ? (runtimeError ? "result-runtime-error" : success ? "result-success" : "result-error") : ""}`}><div className="panel-header"><div className="panel-title"><span className="panel-index">04</span><span>{runtimeError ? "РАЗБОР СБОЯ" : "РЕЗУЛЬТАТ МИССИИ"}</span></div><span className={`result-badge ${hasResult ? (runtimeError ? "runtime-error" : success ? "success" : "error") : ""}`}>{hasResult ? (runtimeError ? "ОШИБКА" : success ? "ГОТОВО" : "ЕЩЁ РАЗ") : "ЖДЁМ"}</span></div><div className="result-content">{runtimeError ? <><strong>Python остановился на строке {errorLine || "?"}</strong><br /><code className="error-message">{runtimeError}</code><span className="result-placeholder">Исправь отмеченную строку и запусти героя снова.</span></> : hasResult ? <><strong>{success ? "Миссия завершена" : "Герой не дошёл до цели"}</strong><br /><span className="result-placeholder">маршрут {success ? "совпадает с картой" : "нужно изменить"}</span></> : <span className="result-placeholder">Напиши команды и нажми <b>«Запустить героя»</b></span>}</div></article><article className="insight-panel panel"><div className="panel-header"><div className="panel-title"><span className="panel-index">05</span><span>{runtimeError ? "ЧТО СЛОМАЛОСЬ" : "ПОДСКАЗКА К МИССИИ"}</span></div><span className="spark">{runtimeError ? "!" : "✳"}</span></div><div className="insight-content">{runtimeError ? "Герой дошёл до проблемной строки и остановился. Проверь имя команды, скобки и порядок действий." : hasResult && !success ? "Сцена выполнила программу, но конечная координата не совпала с целью карты." : level.insight}</div></article></section>
        </section>

        <aside className="stats-column"><div className="stats-heading"><span>ТВОЙ ПРОГРЕСС</span><span className="pulse"></span></div><div className="progress-card"><div className="progress-card-top"><span>УРОВНИ</span><strong>{progress}</strong></div><div className="progress-bar"><span style={{ width: `${(campaignCompleted / (campaignEnd - campaignStart)) * 100}%` }} /></div><small>Каждый уровень — один новый приём Python</small></div><div className="stat-card"><span>ПОПЫТКИ</span><strong>{attemptsValue}</strong><small>на этом уровне</small></div><div className="stat-card"><span>ЛУЧШЕЕ ВРЕМЯ</span><strong>{bestValue}</strong><small>миллисекунд</small></div><div className="stat-card"><span>СИМВОЛЫ</span><strong>{golfScore}</strong><small>{mode === "golf" ? "цель: минимальный код" : "включи режим «Гольф»"}</small></div><div className="quote-card"><span className="quote-mark">“</span><p>Сначала пойми данные. Потом напиши код.</p><span className="quote-author">— правило лаборатории</span></div></aside>
        </div>}
      </main>

      <dialog className="victory-dialog" ref={victoryRef} onCancel={() => setVictoryOpen(false)} aria-labelledby="victory-title"><button className="dialog-close" onClick={() => setVictoryOpen(false)} aria-label="Закрыть окно победы">×</button><div className="victory-stars" aria-hidden="true">✦ ★ ✦</div><span className="victory-overline">МИССИЯ ВЫПОЛНЕНА</span><h2 id="victory-title">Победа!</h2><p>Герой прошёл миссию «{level.title}».</p><div className="victory-loot"><div><span>✦</span><strong>Кристалл</strong><small>цель достигнута</small></div><div><span>⚑</span><strong>Прогресс</strong><small>{campaignCompleted} / {campaignEnd - campaignStart} миссий</small></div></div><div className="victory-actions"><button onClick={() => { setVictoryOpen(false); setMapOpen(true); }}>На карту</button>{levelIndex < levels.length - 1 && <button className="victory-next" onClick={() => selectLevel(levelIndex + 1)}>Следующая миссия →</button>}</div></dialog>
      <dialog ref={dialogRef} onCancel={() => setHelpOpen(false)}><button className="dialog-close" onClick={() => setHelpOpen(false)} aria-label="Закрыть">×</button><span className="kicker">О ПРОЕКТЕ</span><h2>Парадокс компилятора</h2><p>Кодовая экспедиция, где настоящий Python управляет героем. Пиши команды, открывай узлы карты и наблюдай, как каждая строка превращается в действие.</p><div className="dialog-note"><span>TIP</span> Используй Ctrl + Enter, чтобы запускать героя быстрее.</div></dialog>
      <div className={`toast ${toast ? "show" : ""}`} role="status">{toast}</div>
    </div>
  );
}

export default App;
