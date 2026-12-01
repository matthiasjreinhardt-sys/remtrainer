// Spielmodul "Bubblesort" (Informatik 11): Grundidee des Algorithmus, einen
// einzelnen Durchgang nachvollziehen, eine Python-Implementierung lesen, und
// (Profi) mehrere Durchgaenge bzw. die Gesamtzahl der Vertauschungen.
//
// Alle Hilfsnamen sind mit "bs" praefigiert, um Namenskollisionen mit
// anderen module-*.js-Dateien zu vermeiden (gemeinsamer globaler Scope).

window.Game = window.Game || {};
Game.modules = Game.modules || {};

function bsPickPoolItem(pool) {
  const item = Game.Questions.pickRandom(pool);
  return { kind: "code", mode: "mc", prompt: item.prompt, code: item.code || null, options: Game.Questions.shuffle(item.options) };
}

function bsArraysEqual(a, b) {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

function bsRandomDistinctList(n, min, max) {
  const pool = [];
  for (let v = min; v <= max; v++) pool.push(v);
  return Game.Questions.shuffle(pool).slice(0, n);
}

// Simuliert EINEN Durchgang (von links nach rechts, benachbarte Elemente
// vergleichen und bei Bedarf vertauschen) und gibt das Ergebnis zurueck.
function bsSimulatePass(arr) {
  const a = arr.slice();
  for (let i = 0; i < a.length - 1; i++) {
    if (a[i] > a[i + 1]) {
      [a[i], a[i + 1]] = [a[i + 1], a[i]];
    }
  }
  return a;
}

function bsCountTotalSwaps(arr) {
  const a = arr.slice();
  let total = 0;
  let changed = true;
  while (changed) {
    changed = false;
    for (let i = 0; i < a.length - 1; i++) {
      if (a[i] > a[i + 1]) {
        [a[i], a[i + 1]] = [a[i + 1], a[i]];
        total++;
        changed = true;
      }
    }
  }
  return total;
}

function bsBuildUniqueOptions(correctList, candidateLists, fallbackSourceList) {
  const seen = new Set([correctList.join(",")]);
  const wrong = [];
  for (const c of candidateLists) {
    const key = c.join(",");
    if (seen.has(key)) continue;
    seen.add(key);
    wrong.push(c);
    if (wrong.length >= 3) break;
  }
  let guard = 0;
  while (wrong.length < 3 && guard < 20) {
    const alt = Game.Questions.shuffle(fallbackSourceList);
    const key = alt.join(",");
    if (!seen.has(key)) {
      seen.add(key);
      wrong.push(alt);
    }
    guard++;
  }
  const options = [
    { value: correctList.join(", "), correct: true },
    ...wrong.map((w) => ({ value: w.join(", "), correct: false })),
  ];
  return Game.Questions.shuffle(options);
}

// --- Thema 1: Grundidee von Bubblesort ---

const bsKonzeptPool = [
  {
    prompt: "Was macht Bubblesort grundsätzlich, um eine Liste zu sortieren?",
    options: [
      { value: "Es vergleicht benachbarte Elemente und vertauscht sie, wenn sie in der falschen Reihenfolge stehen", correct: true },
      { value: "Es sucht immer das kleinste Element und setzt es an den Anfang", correct: false },
      { value: "Es teilt die Liste immer in der Mitte und sortiert die Hälften getrennt", correct: false },
      { value: "Es fügt Elemente nacheinander in eine bereits sortierte Teilliste ein", correct: false },
    ],
  },
  {
    prompt: "Woher hat Bubblesort seinen Namen?",
    options: [
      { value: "Große Elemente 'steigen' wie Luftblasen bei jedem Durchgang ans Ende der Liste", correct: true },
      { value: "Weil die sortierte Liste am Ende wie aufgeblasen aussieht", correct: false },
      { value: "Weil der Algorithmus von einer Person namens Bubble erfunden wurde", correct: false },
      { value: "Weil er besonders schnell ist", correct: false },
    ],
  },
  {
    prompt: "Was gilt nach einem vollständigen Durchgang durch die Liste (ohne weitere Optimierung) garantiert?",
    options: [
      { value: "Das größte Element steht an der letzten Stelle", correct: true },
      { value: "Die ganze Liste ist bereits sortiert", correct: false },
      { value: "Das kleinste Element steht vorne", correct: false },
      { value: "Es gibt keine Garantie", correct: false },
    ],
  },
  {
    prompt: "Wann ist eine Liste mit Bubblesort fertig sortiert?",
    options: [
      { value: "Wenn in einem kompletten Durchgang keine Vertauschung mehr nötig war", correct: true },
      { value: "Nach genau einem Durchgang", correct: false },
      { value: "Wenn das erste Element das kleinste ist", correct: false },
      { value: "Nie - Bubblesort läuft immer unendlich weiter", correct: false },
    ],
  },
  {
    prompt: "Wie viele Vergleiche werden in einem einzelnen Durchgang durch eine Liste mit n Elementen (ohne Optimierung) höchstens durchgeführt?",
    options: [
      { value: "n − 1", correct: true },
      { value: "n", correct: false },
      { value: "n²", correct: false },
      { value: "n / 2", correct: false },
    ],
  },
];

function bsPickGrundideeFrage() {
  return bsPickPoolItem(bsKonzeptPool);
}

// --- Thema 2: Einen Durchgang nachvollziehen ---

function bsMakeEinDurchgang() {
  let list;
  let result;
  let fullySorted;
  let attempts = 0;
  do {
    list = bsRandomDistinctList(5, 1, 9);
    result = bsSimulatePass(list);
    fullySorted = list.slice().sort((a, b) => a - b);
    attempts++;
  } while (attempts < 10 && bsArraysEqual(result, fullySorted));

  const descending = list.slice().sort((a, b) => b - a);
  const partial = list.slice();
  if (partial[0] > partial[1]) [partial[0], partial[1]] = [partial[1], partial[0]];

  const options = bsBuildUniqueOptions(result, [fullySorted, descending, partial, list], list);

  return {
    kind: "code",
    mode: "mc",
    prompt: `Liste: [${list.join(", ")}]. Wie sieht die Liste nach EINEM Durchgang von Bubblesort aus (von links nach rechts jeweils benachbarte Elemente vergleichen, bei Bedarf vertauschen)?`,
    code: null,
    options,
  };
}

// --- Thema 3: Code lesen (Python-Implementierung) ---

const BS_CODE_FULL = `def bubblesort(liste):
    n = len(liste)
    for i in range(n - 1):
        for j in range(n - 1 - i):
            if liste[j] > liste[j + 1]:
                liste[j], liste[j + 1] = liste[j + 1], liste[j]
    return liste`;

const bsCodePool = [
  {
    prompt: "Was gibt dieser Code aus?",
    code: `${BS_CODE_FULL}\n\nprint(bubblesort([5, 2, 8, 1, 9]))`,
    options: [
      { value: "[1, 2, 5, 8, 9]", correct: true },
      { value: "[5, 2, 8, 1, 9]", correct: false },
      { value: "[9, 8, 5, 2, 1]", correct: false },
      { value: "Fehler", correct: false },
    ],
  },
  {
    prompt: "Was gibt dieser Code aus?",
    code: `${BS_CODE_FULL}\n\nprint(bubblesort([3, 3, 3]))`,
    options: [
      { value: "[3, 3, 3]", correct: true },
      { value: "Fehler", correct: false },
      { value: "[3, 3]", correct: false },
      { value: "[9, 9, 9]", correct: false },
    ],
  },
  {
    prompt: "Was gibt dieser Code aus?",
    code: `${BS_CODE_FULL}\n\nprint(bubblesort([1, 2, 3, 4]))`,
    options: [
      { value: "[1, 2, 3, 4]", correct: true },
      { value: "[4, 3, 2, 1]", correct: false },
      { value: "[2, 1, 3, 4]", correct: false },
      { value: "Fehler", correct: false },
    ],
  },
  {
    prompt: "Wie oft wird die äußere Schleife (Variable i) bei einer Liste mit 5 Elementen durchlaufen?",
    code: BS_CODE_FULL,
    options: [
      { value: "4-mal (n − 1)", correct: true },
      { value: "5-mal (n)", correct: false },
      { value: "25-mal (n²)", correct: false },
      { value: "1-mal", correct: false },
    ],
  },
  {
    prompt: "Was bewirkt diese Zeile aus dem Code?\nliste[j], liste[j + 1] = liste[j + 1], liste[j]",
    code: null,
    options: [
      { value: "Vertauscht die Werte von liste[j] und liste[j+1]", correct: true },
      { value: "Kopiert liste[j] auf liste[j+1], ohne liste[j] zu verändern", correct: false },
      { value: "Löscht liste[j+1] aus der Liste", correct: false },
      { value: "Vergleicht nur die beiden Elemente, ohne sie zu verändern", correct: false },
    ],
  },
  {
    prompt: "Warum wird die innere Schleife (range(n - 1 - i)) mit jedem Durchgang kürzer?",
    code: null,
    options: [
      {
        value: "Weil nach jedem Durchgang ein weiteres, bereits an seiner richtigen Stelle stehendes Element am Ende nicht mehr verglichen werden muss",
        correct: true,
      },
      { value: "Aus Performance-Gründen, ohne inhaltlichen Grund", correct: false },
      { value: "Das ist ein Fehler im Code", correct: false },
      { value: "Weil die Liste dadurch tatsächlich kürzer wird", correct: false },
    ],
  },
];

function bsPickCodeFrage() {
  return bsPickPoolItem(bsCodePool);
}

// --- Thema 4 (Profi): Mehrere Durchgänge & Gesamtzahl der Vertauschungen ---

function bsMakeMehrereDurchgaenge() {
  const list = bsRandomDistinctList(5, 1, 9);
  const k = Game.Questions.pickRandom([2, 3]);

  let correct = list.slice();
  for (let p = 0; p < k; p++) correct = bsSimulatePass(correct);

  let oneLess = list.slice();
  for (let p = 0; p < k - 1; p++) oneLess = bsSimulatePass(oneLess);

  const oneMore = bsSimulatePass(correct);
  const fullySorted = list.slice().sort((a, b) => a - b);

  const options = bsBuildUniqueOptions(correct, [oneLess, oneMore, fullySorted, list], list);

  return {
    kind: "code",
    mode: "mc",
    prompt: `Liste: [${list.join(", ")}]. Wie sieht die Liste nach ${k} Durchgängen von Bubblesort aus?`,
    code: null,
    options,
  };
}

function bsMakeSwapCount() {
  const list = bsRandomDistinctList(5, 1, 9);
  const correctCount = bsCountTotalSwaps(list);
  const maxPossible = (list.length * (list.length - 1)) / 2;

  const options = Game.Questions.buildOptionsFromCandidates(correctCount, 0, [
    maxPossible,
    Math.max(0, correctCount - 1),
    correctCount + 1,
  ]).map((o) => ({ value: String(o.value), correct: o.correct }));

  return {
    kind: "code",
    mode: "mc",
    prompt: `Liste: [${list.join(", ")}]. Wie viele einzelne Vertauschungen sind insgesamt nötig, um diese Liste mit Bubblesort vollständig zu sortieren?`,
    code: null,
    options,
  };
}

function bsPickProfiFrage() {
  return Game.Questions.pickRandom([bsMakeMehrereDurchgaenge, bsMakeSwapCount])();
}

Game.modules.bubblesort = {
  id: "bubblesort",
  title: "Informatik 11 - Bubblesort",
  subjectTrack: "informatik-11",
  description: "Grundidee, einen Durchgang nachvollziehen, Code lesen, und mehrere Durchgänge / Gesamtzahl der Vertauschungen.",
  levels: [
    {
      id: "grundidee",
      title: "Grundidee von Bubblesort",
      description: "Wie und warum funktioniert der Algorithmus?",
      questionCount: 5,
      pick: bsPickGrundideeFrage,
    },
    {
      id: "durchgang",
      title: "Einen Durchgang nachvollziehen",
      description: "Eine Liste nach einem Durchgang bestimmen.",
      questionCount: 6,
      pick: bsMakeEinDurchgang,
    },
    {
      id: "code",
      title: "Code lesen",
      description: "Eine Python-Implementierung von Bubblesort verstehen.",
      questionCount: 6,
      pick: bsPickCodeFrage,
    },
    {
      id: "profi",
      title: "Profi: Mehrere Durchgänge",
      description: "Mehrere Durchgänge nachvollziehen, Gesamtzahl der Vertauschungen bestimmen.",
      questionCount: 6,
      pick: bsPickProfiFrage,
    },
  ],

  generateQuestions(levelDef) {
    const questions = [];
    for (let i = 0; i < levelDef.questionCount; i++) {
      questions.push(levelDef.pick());
    }
    return questions;
  },
};
