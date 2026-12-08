// Spielmodul "Selectionsort" (Informatik 11): Grundidee des Algorithmus,
// einen einzelnen Durchgang nachvollziehen, eine Python-Implementierung
// lesen, und (Profi) mehrere Durchgaenge bzw. die Gesamtzahl der
// Vertauschungen.
//
// Alle Hilfsnamen sind mit "sel" praefigiert, um Namenskollisionen mit
// anderen module-*.js-Dateien zu vermeiden (gemeinsamer globaler Scope).

window.Game = window.Game || {};
Game.modules = Game.modules || {};

function selPickPoolItem(pool) {
  const item = Game.Questions.pickRandom(pool);
  return { kind: "code", mode: "mc", prompt: item.prompt, code: item.code || null, options: Game.Questions.shuffle(item.options) };
}

function selArraysEqual(a, b) {
  return a.length === b.length && a.every((v, i) => v === b[i]);
}

function selRandomDistinctList(n, min, max) {
  const pool = [];
  for (let v = min; v <= max; v++) pool.push(v);
  return Game.Questions.shuffle(pool).slice(0, n);
}

// Simuliert EINEN Durchgang: Minimum im GESAMTEN Array suchen und an
// Position 0 tauschen.
function selSimulatePass(arr) {
  const a = arr.slice();
  let minIndex = 0;
  for (let j = 1; j < a.length; j++) {
    if (a[j] < a[minIndex]) minIndex = j;
  }
  if (minIndex !== 0) [a[0], a[minIndex]] = [a[minIndex], a[0]];
  return a;
}

// Simuliert k vollstaendige Durchgaenge (i = 0 .. k-1): Minimum im Bereich
// [i, Ende] suchen und an Position i tauschen.
function selSimulatePasses(arr, k) {
  const a = arr.slice();
  for (let i = 0; i < k; i++) {
    let minIndex = i;
    for (let j = i + 1; j < a.length; j++) {
      if (a[j] < a[minIndex]) minIndex = j;
    }
    if (minIndex !== i) [a[i], a[minIndex]] = [a[minIndex], a[i]];
  }
  return a;
}

function selCountSwaps(arr) {
  const a = arr.slice();
  let swaps = 0;
  for (let i = 0; i < a.length - 1; i++) {
    let minIndex = i;
    for (let j = i + 1; j < a.length; j++) {
      if (a[j] < a[minIndex]) minIndex = j;
    }
    if (minIndex !== i) {
      [a[i], a[minIndex]] = [a[minIndex], a[i]];
      swaps++;
    }
  }
  return swaps;
}

function selBuildUniqueOptions(correctList, candidateLists, fallbackSourceList) {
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

// --- Thema 1: Grundidee von Selectionsort ---

const selKonzeptPool = [
  {
    prompt: "Was macht Selectionsort grundsätzlich, um eine Liste zu sortieren?",
    options: [
      { value: "Es sucht in jedem Durchgang das kleinste Element im noch unsortierten Teil und tauscht es an die richtige Position", correct: true },
      { value: "Es vergleicht nur benachbarte Elemente und vertauscht sie bei Bedarf", correct: false },
      { value: "Es teilt die Liste immer in der Mitte und sortiert die Hälften getrennt", correct: false },
      { value: "Es fügt Elemente nacheinander in eine bereits sortierte Teilliste ein", correct: false },
    ],
  },
  {
    prompt: "Was steht nach dem ERSTEN Durchgang von Selectionsort an Position 0?",
    options: [
      { value: "Das kleinste Element der gesamten Liste", correct: true },
      { value: "Das größte Element der gesamten Liste", correct: false },
      { value: "Das Element, das vorher dort stand", correct: false },
      { value: "Das lässt sich nicht sagen", correct: false },
    ],
  },
  {
    prompt: "Wie viele Vertauschungen führt Selectionsort bei einer Liste mit n Elementen höchstens durch?",
    options: [
      { value: "n − 1", correct: true },
      { value: "n · (n − 1) / 2", correct: false },
      { value: "n²", correct: false },
      { value: "0", correct: false },
    ],
  },
  {
    prompt: "Wie viele Vergleiche werden im ERSTEN Durchgang benötigt, um das Minimum in einer Liste mit n Elementen zu finden?",
    options: [
      { value: "n − 1", correct: true },
      { value: "n", correct: false },
      { value: "1", correct: false },
      { value: "n²", correct: false },
    ],
  },
  {
    prompt: "Was unterscheidet Selectionsort grundlegend von Bubblesort?",
    options: [
      {
        value: "Selectionsort sucht aktiv das Minimum und vertauscht höchstens einmal pro Durchgang; Bubblesort vergleicht nur benachbarte Elemente und kann mehrfach pro Durchgang vertauschen",
        correct: true,
      },
      { value: "Es gibt keinen Unterschied, beide Algorithmen laufen identisch ab", correct: false },
      { value: "Selectionsort ist immer langsamer als Bubblesort", correct: false },
      { value: "Bubblesort sucht das Minimum, Selectionsort tut das nicht", correct: false },
    ],
  },
  {
    prompt: "Warum bleibt bei Selectionsort ein Durchgang manchmal ohne Vertauschung?",
    options: [
      { value: "Weil das kleinste Element im noch unsortierten Bereich bereits an der richtigen Stelle steht", correct: true },
      { value: "Das ist ein Fehler im Algorithmus", correct: false },
      { value: "Weil die Liste von Anfang an komplett sortiert war", correct: false },
      { value: "Das passiert bei Selectionsort nie", correct: false },
    ],
  },
];

function selPickKonzeptFrage() {
  return selPickPoolItem(selKonzeptPool);
}

// --- Thema 2: Einen Durchgang nachvollziehen ---

function selMakeEinDurchgang() {
  let list;
  let result;
  let fullySorted;
  let attempts = 0;
  do {
    list = selRandomDistinctList(5, 1, 9);
    result = selSimulatePass(list);
    fullySorted = list.slice().sort((a, b) => a - b);
    attempts++;
  } while (attempts < 10 && selArraysEqual(result, fullySorted));

  const maxIndex = list.indexOf(Math.max(...list));
  const maxToFront = list.slice();
  if (maxIndex !== 0) [maxToFront[0], maxToFront[maxIndex]] = [maxToFront[maxIndex], maxToFront[0]];

  const descending = list.slice().sort((a, b) => b - a);

  const options = selBuildUniqueOptions(result, [maxToFront, fullySorted, descending, list], list);

  return {
    kind: "code",
    mode: "mc",
    prompt: `Liste: [${list.join(", ")}]. Wie sieht die Liste nach EINEM Durchgang von Selectionsort aus (kleinstes Element im gesamten Array suchen und an Position 0 tauschen)?`,
    code: null,
    options,
  };
}

// --- Thema 3: Code lesen (Python-Implementierung) ---

const SEL_CODE_FULL = `def selectionsort(liste):
    n = len(liste)
    for i in range(n - 1):
        min_index = i
        for j in range(i + 1, n):
            if liste[j] < liste[min_index]:
                min_index = j
        liste[i], liste[min_index] = liste[min_index], liste[i]
    return liste`;

const selCodePool = [
  {
    prompt: "Was gibt dieser Code aus?",
    code: `${SEL_CODE_FULL}\n\nprint(selectionsort([5, 2, 8, 1, 9]))`,
    options: [
      { value: "[1, 2, 5, 8, 9]", correct: true },
      { value: "[5, 2, 8, 1, 9]", correct: false },
      { value: "[9, 8, 5, 2, 1]", correct: false },
      { value: "Fehler", correct: false },
    ],
  },
  {
    prompt: "Was gibt dieser Code aus?",
    code: `${SEL_CODE_FULL}\n\nprint(selectionsort([3, 3, 3]))`,
    options: [
      { value: "[3, 3, 3]", correct: true },
      { value: "Fehler", correct: false },
      { value: "[3, 3]", correct: false },
      { value: "[9, 9, 9]", correct: false },
    ],
  },
  {
    prompt: "Was gibt dieser Code aus?",
    code: `${SEL_CODE_FULL}\n\nprint(selectionsort([1, 2, 3, 4]))`,
    options: [
      { value: "[1, 2, 3, 4]", correct: true },
      { value: "[4, 3, 2, 1]", correct: false },
      { value: "[2, 1, 3, 4]", correct: false },
      { value: "Fehler", correct: false },
    ],
  },
  {
    prompt: "Wie oft wird die äußere Schleife (Variable i) bei einer Liste mit 5 Elementen durchlaufen?",
    code: SEL_CODE_FULL,
    options: [
      { value: "4-mal (n − 1)", correct: true },
      { value: "5-mal (n)", correct: false },
      { value: "25-mal (n²)", correct: false },
      { value: "1-mal", correct: false },
    ],
  },
  {
    prompt: "Was speichert die Variable min_index während der inneren Schleife?",
    code: null,
    options: [
      { value: "Den Index des bisher kleinsten gefundenen Elements im unsortierten Bereich", correct: true },
      { value: "Die Anzahl der bisherigen Vertauschungen", correct: false },
      { value: "Immer den Wert von i, unverändert", correct: false },
      { value: "Den Index des größten gefundenen Elements", correct: false },
    ],
  },
  {
    prompt: "Wann verändert die Zeile liste[i], liste[min_index] = liste[min_index], liste[i] tatsächlich die Liste?",
    code: null,
    options: [
      { value: "Nur wenn min_index ungleich i ist", correct: true },
      { value: "Immer, bei jedem Durchgang", correct: false },
      { value: "Nie, diese Zeile hat keine Wirkung", correct: false },
      { value: "Nur beim allerletzten Durchgang", correct: false },
    ],
  },
];

function selPickCodeFrage() {
  return selPickPoolItem(selCodePool);
}

// --- Thema 4 (Profi): Mehrere Durchgänge & Gesamtzahl der Vertauschungen ---

function selMakeMehrereDurchgaenge() {
  const list = selRandomDistinctList(5, 1, 9);
  const k = Game.Questions.pickRandom([2, 3]);

  const correct = selSimulatePasses(list, k);
  const oneLess = selSimulatePasses(list, k - 1);
  const oneMore = selSimulatePasses(list, k + 1);
  const fullySorted = list.slice().sort((a, b) => a - b);

  const options = selBuildUniqueOptions(correct, [oneLess, oneMore, fullySorted, list], list);

  return {
    kind: "code",
    mode: "mc",
    prompt: `Liste: [${list.join(", ")}]. Wie sieht die Liste nach ${k} Durchgängen von Selectionsort aus?`,
    code: null,
    options,
  };
}

function selMakeSwapCount() {
  const list = selRandomDistinctList(5, 1, 9);
  const correctCount = selCountSwaps(list);
  const bubbleStyleMax = (list.length * (list.length - 1)) / 2;

  const options = Game.Questions.buildOptionsFromCandidates(correctCount, 0, [
    bubbleStyleMax,
    list.length - 1,
    Math.max(0, correctCount - 1),
  ]).map((o) => ({ value: String(o.value), correct: o.correct }));

  return {
    kind: "code",
    mode: "mc",
    prompt: `Liste: [${list.join(", ")}]. Wie viele einzelne Vertauschungen führt Selectionsort insgesamt durch, um diese Liste zu sortieren?`,
    code: null,
    options,
  };
}

function selPickProfiFrage() {
  return Game.Questions.pickRandom([selMakeMehrereDurchgaenge, selMakeSwapCount])();
}

Game.modules.selectionsort = {
  id: "selectionsort",
  title: "Informatik 11 - Selectionsort",
  subjectTrack: "informatik-11",
  description: "Grundidee, einen Durchgang nachvollziehen, Code lesen, und mehrere Durchgänge / Gesamtzahl der Vertauschungen.",
  levels: [
    {
      id: "grundidee",
      title: "Grundidee von Selectionsort",
      description: "Wie und warum funktioniert der Algorithmus?",
      questionCount: 6,
      pick: selPickKonzeptFrage,
    },
    {
      id: "durchgang",
      title: "Einen Durchgang nachvollziehen",
      description: "Eine Liste nach einem Durchgang bestimmen.",
      questionCount: 6,
      pick: selMakeEinDurchgang,
    },
    {
      id: "code",
      title: "Code lesen",
      description: "Eine Python-Implementierung von Selectionsort verstehen.",
      questionCount: 6,
      pick: selPickCodeFrage,
    },
    {
      id: "profi",
      title: "Profi: Mehrere Durchgänge",
      description: "Mehrere Durchgänge nachvollziehen, Gesamtzahl der Vertauschungen bestimmen.",
      questionCount: 6,
      pick: selPickProfiFrage,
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
