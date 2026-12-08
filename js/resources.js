// Zusaetzliche Lernmaterialien (keine Quiz-Module, sondern eigenstaendige
// Seiten/Werkstaetten), die genau wie Game.modules nach subjectTrack
// gefiltert auf der Startseite angezeigt werden - siehe Game.resources in
// renderStart() (main.js).

window.Game = window.Game || {};

Game.resources = [
  {
    id: "algorithmus-werkstatt",
    title: "Algorithmus-Werkstatt",
    description: "Bubblesort, Selectionsort und Dijkstra interaktiv Schritt für Schritt nachvollziehen.",
    subjectTrack: "informatik-11",
    url: "html/Algorithmus-Werkstatt.html",
  },
];
