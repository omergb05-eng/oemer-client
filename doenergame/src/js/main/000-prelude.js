(function(){
  // ╔══════════════════════════════════════════════════════════════════════╗
  // ║  ONLINE-FUNKTIONEN (Admin-Panel, Live-Events, Nachrichten)            ║
  // ║  Hier deine Firebase-Daten einfügen (Anleitung Schritt 4).            ║
  // ║  Leer lassen = Spiel läuft ganz normal nur offline.                   ║
  // ╚══════════════════════════════════════════════════════════════════════╝
  const ONLINE_CONFIG = {
    apiKey: "AIzaSyAmhT4tIoNprzzvYrn8_fHcKhlMLbhFYXQ",
    authDomain: "donergame-defc0.firebaseapp.com",
    projectId: "donergame-defc0",
    appId: "1:208584665161:web:487377802c4c6dd800f798",
    databaseURL: "https://donergame-defc0-default-rtdb.europe-west1.firebasedatabase.app"
  };
  let adminGifts = [], p2pLog = [], saveFlagged = false;
  let mpState = {kw:'', kn:0, boost:{inf:0, mus:0}, duelLog:[]};