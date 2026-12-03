// Spielmodul "Dijkstra-Algorithmus" (Informatik 11): Grundidee (Distanz-
// tabelle, "Besuchen" des naechsten Knotens, Relaxieren von Kanten), dann
// Einzelschritte an zwei durchgerechneten Beispielgraphen nachvollziehen,
// und (Profi) ein dritter, etwas groesserer Graph inkl. Wegrekonstruktion.
//
// Da Dijkstra an einem zufaellig erzeugten Graphen zur Laufzeit zu pruefen
// fehleranfaellig waere, nutzt dieses Modul (anders als z.B. Bubblesort)
// ausschliesslich feste, von Hand durchgerechnete Graphen/Fragenpools.
//
// Alle Hilfsnamen sind mit "dij" praefigiert, um Namenskollisionen mit
// anderen module-*.js-Dateien zu vermeiden (gemeinsamer globaler Scope).

window.Game = window.Game || {};
Game.modules = Game.modules || {};

function dijPickPoolItem(pool) {
  const item = Game.Questions.pickRandom(pool);
  return { kind: "code", mode: "mc", prompt: item.prompt, code: item.code || null, options: Game.Questions.shuffle(item.options) };
}

// --- Thema 1: Grundidee des Dijkstra-Algorithmus ---

const dijKonzeptPool = [
  {
    prompt: "Was berechnet der Dijkstra-Algorithmus?",
    options: [
      { value: "Die kürzesten Wege von einem Startknoten zu allen anderen Knoten (bei nicht-negativen Kantengewichten)", correct: true },
      { value: "Den längsten Weg in einem Graphen", correct: false },
      { value: "Ob ein Graph zusammenhängend ist", correct: false },
      { value: "Die Anzahl der Knoten in einem Graphen", correct: false },
    ],
  },
  {
    prompt: "Was speichert die Distanztabelle bei Dijkstra für jeden Knoten?",
    options: [
      { value: "Die aktuell kürzeste bekannte Entfernung vom Startknoten zu diesem Knoten", correct: true },
      { value: "Die Anzahl der Kanten zu diesem Knoten", correct: false },
      { value: "Den Namen des Knotens", correct: false },
      { value: "Ob der Knoten existiert", correct: false },
    ],
  },
  {
    prompt: "Welcher Knoten wird im nächsten Schritt von Dijkstra 'besucht' (endgültig markiert)?",
    options: [
      { value: "Der noch nicht besuchte Knoten mit der aktuell kleinsten Distanz", correct: true },
      { value: "Ein zufälliger unbesuchter Knoten", correct: false },
      { value: "Der Knoten mit den meisten Nachbarn", correct: false },
      { value: "Immer der Zielknoten", correct: false },
    ],
  },
  {
    prompt: "Was passiert beim 'Relaxieren' einer Kante (u, v) bei Dijkstra?",
    options: [
      { value: "Es wird geprüft, ob der Weg über u zu v kürzer ist als die bisher bekannte Distanz zu v - und falls ja, wird sie aktualisiert", correct: true },
      { value: "Die Kante wird aus dem Graphen entfernt", correct: false },
      { value: "Der Knoten v wird dadurch sofort als besucht markiert", correct: false },
      { value: "Das Kantengewicht wird verringert", correct: false },
    ],
  },
  {
    prompt: "Warum liefert Dijkstra bei negativen Kantengewichten unter Umständen ein falsches Ergebnis?",
    options: [
      { value: "Weil ein bereits besuchter (endgültig markierter) Knoten durch einen späteren negativen Weg doch noch verkürzt werden könnte", correct: true },
      { value: "Weil Dijkstra grundsätzlich keine negativen Zahlen verarbeiten kann", correct: false },
      { value: "Negative Gewichte sind in Graphen gar nicht erlaubt", correct: false },
      { value: "Das ist kein Problem, Dijkstra funktioniert immer korrekt", correct: false },
    ],
  },
  {
    prompt: "Wann endet Dijkstra, wenn die Distanzen zu allen Knoten gesucht werden?",
    options: [
      { value: "Wenn alle Knoten besucht (endgültig markiert) wurden", correct: true },
      { value: "Nach genau einem Schritt", correct: false },
      { value: "Sobald der Startknoten erreicht wird", correct: false },
      { value: "Er endet nie von selbst", correct: false },
    ],
  },
];

function dijPickKonzeptFrage() {
  return dijPickPoolItem(dijKonzeptPool);
}

// --- Thema 2: Einen Schritt nachvollziehen (Graph G1) ---
//
// Knoten: A,B,C,D,E. Kanten: A-B:4, A-C:2, C-B:1, B-D:5, C-D:8, D-E:3, C-E:10
// Start: A. Durchgerechnet: Reihenfolge A,C,B,D,E. Endgueltige Distanzen:
// A=0, B=3, C=2, D=8, E=11.

const DIJ_G1_CODE = `Knoten: A, B, C, D, E
Kanten (ungerichtet, mit Gewicht):
A - B : 4
A - C : 2
C - B : 1
B - D : 5
C - D : 8
D - E : 3
C - E : 10
Startknoten: A`;

const dijG1Pool = [
  {
    prompt: "Nach der Initialisierung (dist(A)=0, alle anderen ∞): welcher Knoten wird als ERSTER besucht?",
    code: DIJ_G1_CODE,
    options: [
      { value: "A", correct: true },
      { value: "B", correct: false },
      { value: "C", correct: false },
      { value: "D", correct: false },
    ],
  },
  {
    prompt: "Nachdem A besucht wurde: welcher Knoten wird als ZWEITER besucht?",
    code: DIJ_G1_CODE,
    options: [
      { value: "C (Distanz 2, kleiner als B mit 4)", correct: true },
      { value: "B (Distanz 4)", correct: false },
      { value: "D", correct: false },
      { value: "E", correct: false },
    ],
  },
  {
    prompt: "Nachdem A und C besucht wurden: wie lautet die aktuelle Distanz zu B?",
    code: DIJ_G1_CODE,
    options: [
      { value: "3 (über C: 2 + 1, besser als über A: 0 + 4)", correct: true },
      { value: "4 (der veraltete Wert direkt über A)", correct: false },
      { value: "2", correct: false },
      { value: "1", correct: false },
    ],
  },
  {
    prompt: "Nachdem A, C und B besucht wurden: wie lautet die aktuelle Distanz zu D?",
    code: DIJ_G1_CODE,
    options: [
      { value: "8 (über B: 3 + 5, besser als über C: 2 + 8 = 10)", correct: true },
      { value: "10 (der veraltete Wert über C)", correct: false },
      { value: "5", correct: false },
      { value: "13", correct: false },
    ],
  },
  {
    prompt: "Was ist die endgültige kürzeste Distanz von A nach E?",
    code: DIJ_G1_CODE,
    options: [
      { value: "11 (über A-C-B-D-E)", correct: true },
      { value: "12 (der veraltete Wert über C, bevor D verbessert wurde)", correct: false },
      { value: "10", correct: false },
      { value: "3", correct: false },
    ],
  },
  {
    prompt: "In welcher Reihenfolge besucht Dijkstra die Knoten (beginnend bei A)?",
    code: DIJ_G1_CODE,
    options: [
      { value: "A, C, B, D, E", correct: true },
      { value: "A, B, C, D, E", correct: false },
      { value: "A, C, D, B, E", correct: false },
      { value: "A, B, D, C, E", correct: false },
    ],
  },
];

function dijPickG1Frage() {
  return dijPickPoolItem(dijG1Pool);
}

// --- Thema 3: Ein zweites Beispiel (Graph G2) ---
//
// Knoten: A,B,C,D. Kanten: A-B:7, A-C:3, B-C:2, B-D:3, C-D:6
// Start: A. Reihenfolge: A,C,B,D. Endgueltige Distanzen: A=0,B=5,C=3,D=8.

const DIJ_G2_CODE = `Knoten: A, B, C, D
Kanten (ungerichtet, mit Gewicht):
A - B : 7
A - C : 3
B - C : 2
B - D : 3
C - D : 6
Startknoten: A`;

const dijG2Pool = [
  {
    prompt: "Was ist die endgültige kürzeste Distanz von A nach D?",
    code: DIJ_G2_CODE,
    options: [
      { value: "8 (über A-C-B-D: 3 + 2 + 3)", correct: true },
      { value: "9 (über A-C-D: 3 + 6)", correct: false },
      { value: "10 (über A-B-D: 7 + 3)", correct: false },
      { value: "6", correct: false },
    ],
  },
  {
    prompt: "Ist der direkte Weg A→B (Gewicht 7) der kürzeste Weg von A nach B?",
    code: DIJ_G2_CODE,
    options: [
      { value: "Nein, der Weg über C ist kürzer (3 + 2 = 5)", correct: true },
      { value: "Ja, der direkte Weg ist der kürzeste", correct: false },
      { value: "Beide Wege sind gleich lang", correct: false },
      { value: "Es gibt keinen Weg über C", correct: false },
    ],
  },
  {
    prompt: "In welcher Reihenfolge besucht Dijkstra die Knoten (beginnend bei A)?",
    code: DIJ_G2_CODE,
    options: [
      { value: "A, C, B, D", correct: true },
      { value: "A, B, C, D", correct: false },
      { value: "A, C, D, B", correct: false },
      { value: "A, D, C, B", correct: false },
    ],
  },
  {
    prompt: "Was ist die kürzeste Distanz von A nach C?",
    code: DIJ_G2_CODE,
    options: [
      { value: "3 (die direkte Kante, sie wird nie verbessert)", correct: true },
      { value: "5", correct: false },
      { value: "2", correct: false },
      { value: "7", correct: false },
    ],
  },
  {
    prompt: "Warum wird C vor B besucht, obwohl die Kante A-B (7) in der Liste vor A-C (3) steht?",
    code: DIJ_G2_CODE,
    options: [
      { value: "Weil Dijkstra immer den unbesuchten Knoten mit der kleinsten aktuellen Distanz wählt - C hat mit 3 die kleinere", correct: true },
      { value: "Weil C alphabetisch vor B kommt", correct: false },
      { value: "Die Reihenfolge in der Kantenliste bestimmt die Besuchsreihenfolge", correct: false },
      { value: "Das ist bei Dijkstra zufällig", correct: false },
    ],
  },
];

function dijPickG2Frage() {
  return dijPickPoolItem(dijG2Pool);
}

// --- Thema 4 (Profi): Groesserer Graph (G3) inkl. Wegrekonstruktion ---
//
// Knoten: S,A,B,C,T. Kanten: S-A:1, S-B:4, A-B:2, A-C:5, B-C:1, C-T:3, B-T:7
// Start: S. Reihenfolge: S,A,B,C,T. Kuerzester Weg S->T: S-A-B-C-T, Laenge 7.

const DIJ_G3_CODE = `Knoten: S, A, B, C, T
Kanten (ungerichtet, mit Gewicht):
S - A : 1
S - B : 4
A - B : 2
A - C : 5
B - C : 1
C - T : 3
B - T : 7
Startknoten: S`;

const dijProfiPool = [
  {
    prompt: "Welcher Weg von S nach T ist der kürzeste, und wie lang ist er?",
    code: DIJ_G3_CODE,
    options: [
      { value: "S → A → B → C → T, Länge 7", correct: true },
      { value: "S → B → T, Länge 11", correct: false },
      { value: "S → A → C → T, Länge 9", correct: false },
      { value: "S → B → C → T, Länge 8", correct: false },
    ],
  },
  {
    prompt: "Wie lang ist der kürzeste Weg von S nach T?",
    code: DIJ_G3_CODE,
    options: [
      { value: "7", correct: true },
      { value: "8", correct: false },
      { value: "9", correct: false },
      { value: "11", correct: false },
    ],
  },
  {
    prompt: "In welcher Reihenfolge besucht Dijkstra die Knoten (beginnend bei S)?",
    code: DIJ_G3_CODE,
    options: [
      { value: "S, A, B, C, T", correct: true },
      { value: "S, A, B, T, C", correct: false },
      { value: "S, B, A, C, T", correct: false },
      { value: "S, A, C, B, T", correct: false },
    ],
  },
  {
    prompt: "Welcher Knoten wird als letzter besucht?",
    code: DIJ_G3_CODE,
    options: [
      { value: "T", correct: true },
      { value: "C", correct: false },
      { value: "B", correct: false },
      { value: "A", correct: false },
    ],
  },
  {
    prompt: "Nachdem S, A und B besucht wurden: wie lautet die aktuelle Distanz zu C?",
    code: DIJ_G3_CODE,
    options: [
      { value: "4 (über B: 3 + 1, besser als über A: 1 + 5 = 6)", correct: true },
      { value: "6 (der veraltete Wert über A)", correct: false },
      { value: "5", correct: false },
      { value: "1", correct: false },
    ],
  },
];

function dijPickProfiFrage() {
  const pools = [dijProfiPool, dijG1Pool, dijG2Pool];
  const weights = [0.5, 0.25, 0.25];
  const r = Math.random();
  let acc = 0;
  for (let i = 0; i < pools.length; i++) {
    acc += weights[i];
    if (r < acc) return dijPickPoolItem(pools[i]);
  }
  return dijPickPoolItem(dijProfiPool);
}

Game.modules.dijkstra = {
  id: "dijkstra",
  title: "Informatik 11 - Dijkstra-Algorithmus",
  subjectTrack: "informatik-11",
  description: "Kürzeste-Wege-Algorithmus: Grundidee, Distanztabelle, Besuchsreihenfolge und Relaxieren von Kanten.",
  levels: [
    {
      id: "grundidee",
      title: "Grundidee",
      description: "Distanztabelle, Besuchsreihenfolge, Relaxieren von Kanten.",
      questionCount: 6,
      pick: dijPickKonzeptFrage,
    },
    {
      id: "beispiel1",
      title: "Beispiel 1: Schritt für Schritt",
      description: "Ein Graph mit 5 Knoten, Start bei A.",
      questionCount: 6,
      pick: dijPickG1Frage,
    },
    {
      id: "beispiel2",
      title: "Beispiel 2: Noch ein Graph",
      description: "Ein Graph mit 4 Knoten, Start bei A.",
      questionCount: 5,
      pick: dijPickG2Frage,
    },
    {
      id: "profi",
      title: "Profi: Weg rekonstruieren",
      description: "Größerer Graph mit Start- und Zielknoten, inkl. kürzestem Weg.",
      questionCount: 6,
      pick: dijPickProfiFrage,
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
