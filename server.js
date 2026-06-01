const express = require('express');
const sqlite3 = require('sqlite3').verbose();
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

// Připojení k databázi (vytvoří soubor tennis_club.db)
let db = new sqlite3.Database('./tennis_club.db');

db.serialize(function() {
  db.run("DROP TABLE IF EXISTS team");
  db.run("DROP TABLE IF EXISTS player");
  
  db.run("CREATE TABLE IF NOT EXISTS team (id TEXT, name TEXT, color TEXT, gender TEXT)");
  db.run("CREATE TABLE IF NOT EXISTS player (id TEXT, name TEXT, gender TEXT, teamId TEXT, wins INTEGER, losses INTEGER, lastMatch TEXT)");

  console.log("Generuji 30 českých týmů a 120 hráčů (4 na každý tým)...");

  let mesta = [
    "Praha", "Brno", "Ostrava", "Plzeň", "Liberec", "Olomouc", "Ústí nad Labem", "České Budějovice", 
    "Hradec Králové", "Pardubice", "Zlín", "Havířov", "Kladno", "Most", "Opava", "Frýdek-Místek", 
    "Karviná", "Jihlava", "Teplice", "Děčín", "Karlovy Vary", "Chrudim", "Přerov", "Mladá Boleslav", 
    "Prostějov", "Třebíč", "Tábor", "Třinec", "Znojmo", "Cheb"
  ];

  // 1. VYGENEROVÁNÍ 30 TÝMŮ
  for (let i = 0; i < mesta.length; i++) {
    let id = "t" + (i + 1);
    let typ = i % 2 === 0 ? "Muži" : "Ženy";
    let name = "TK " + mesta[i] + " (" + typ + ")";
    let color = "hsl(" + (i * 12) + ", 70%, 45%)";
    let gender = i % 2 === 0 ? "M" : "F";
    
    db.run("INSERT INTO team VALUES (?, ?, ?, ?)", [id, name, color, gender]);
  }

  // Seznamy jmen pro generování 4 hráčů na každý tým
  let jmenaMuzi = [
    ["Jan Dvořák", "Tomáš Veselý", "Martin Kučera", "Jakub Novotný"],
    ["Petr Černý", "Ondřej Marek", "Filip Svoboda", "Lukáš Procházka"],
    ["Jan Horák", "David Němec", "Václav Král", "Jaroslav Malý"],
    ["Jiří Urban", "Marek Blažek", "Aleš Kolařík", "Michal Kovář"],
    ["Radek Holub", "Pavel Kříž", "Kamil Hájek", "Roman Beneš"]
  ];

  let jmenaZeny = [
    ["Petra Nová", "Hana Pokorná", "Kateřina Fialová", "Lucie Krejčí"],
    ["Lenka Zemanová", "Anna Kolářová", "Eva Kadlecová", "Jana Soukupová"],
    ["Marie Bartošová", "Veronika Štěpánková", "Barbora Šimková", "Alena Dušková"],
    ["Kristýna Malá", "Adéla Králová", "Monika Horáková", "Nikola Černá"]
  ];

  // 2. VYGENEROVÁNÍ 120 HRÁČŮ (přesně 4 na každý z 30 týmů)
  let mIndex = 0;
  let zIndex = 0;

  for (let i = 0; i < mesta.length; i++) {
    let teamId = "t" + (i + 1);
    let jeMuz = i % 2 === 0;
    let setJmen = jeMuz ? jmenaMuzi[mIndex % jmenaMuzi.length] : jmenaZeny[zIndex % jmenaZeny.length];
    
    if (jeMuz) mIndex++; else zIndex++;

    for (let h = 0; h < 4; h++) {
      let hracId = "p_" + teamId + "_" + h;
      let name = setJmen[h];
      let gender = jeMuz ? "M" : "F";
      
      let wins = Math.floor(Math.random() * 20) + 2;
      let losses = Math.floor(Math.random() * 15) + 1;
      let lastMatch = "2026-05-" + (10 + Math.floor(Math.random() * 7));

      db.run("INSERT INTO player VALUES (?, ?, ?, ?, ?, ?, ?)", [hracId, name, gender, teamId, wins, losses, lastMatch]);
    }
  }
});

// API cesty pro frontend
app.get('/team/list', function(req, res) {
  db.all("SELECT * FROM team", function(err, rows) {
    if (err) res.status(500).send("Chyba databáze");
    else res.json(rows);
  });
});

app.get('/team/getRoster', function(req, res) {
  let teamId = req.query.teamId;
  db.get("SELECT * FROM team WHERE id = ?", [teamId], function(err, team) {
    if (!team) return res.status(404).json({ error: 'Tým nenalezen' });
    db.all("SELECT * FROM player WHERE teamId = ?", [teamId], function(err, players) {
      for (let i = 0; i < players.length; i++) {
        let p = players[i];
        let celkem = p.wins + p.losses;
        p.winRate = celkem > 0 ? Math.round((p.wins / celkem) * 100) : 0;
      }
      players.sort(function(a, b) { return b.wins - a.wins; });
      res.json({ team: team, roster: players });
    });
  });
});

app.post('/player/create', function(req, res) {
  let name = req.body.name;
  let gender = req.body.gender;
  let teamId = req.body.teamId;
  let wins = parseInt(req.body.wins) || 0;
  let losses = parseInt(req.body.losses) || 0;
  let id = "p_" + Date.now();
  let dnes = new Date().toISOString().split('T')[0];

  db.run("INSERT INTO player VALUES (?, ?, ?, ?, ?, ?, ?)", [id, name, gender, teamId, wins, losses, dnes], function(err) {
    if (err) res.status(500).json({ error: err.message });
    else res.json({ success: true });
  });
});

app.post('/match/create', function(req, res) {
  let playerId = req.body.playerId;
  let vysledek = req.body.vysledek;
  let dnes = new Date().toISOString().split('T')[0];

  let sql = vysledek === "Výhra" 
    ? "UPDATE player SET wins = wins + 1, lastMatch = ? WHERE id = ?" 
    : "UPDATE player SET losses = losses + 1, lastMatch = ? WHERE id = ?";

  db.run(sql, [dnes, playerId], function(err) {
    if (err) res.status(500).json({ error: "Chyba zápisu" });
    else res.json({ success: true });
  });
});

app.listen(4000, function() {
  console.log("Server nastartován a naplněn na portu 4000");
});