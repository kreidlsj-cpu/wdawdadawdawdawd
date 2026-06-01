import React, { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, Link, useNavigate } from "react-router-dom";
import axios from "axios";

function App() {
  return (
    <BrowserRouter>
      {/* Horní navigační lišta s klikatelným logem */}
      <div style={{
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "15px 40px",
        background: "#ffffff",
        borderBottom: "1px solid #e2e8f0",
        fontFamily: "sans-serif"
      }}>
        <Link to="/" style={{ display: "flex", alignItems: "center", gap: "8px", textDecoration: "none" }}>
          <span style={{ fontSize: "24px" }}>🏆</span>
          <span style={{ fontSize: "22px", fontWeight: "bold", color: "#0f172a" }}>TennisLog</span>
        </Link>
      </div>

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/team/:teamId" element={<Dashboard />} />
      </Routes>
    </BrowserRouter>
  );
}

// 1. HLAVNÍ (ÚVODNÍ) STRÁNKA — UPRAVENÉ KARTY STATISTIK
function Home() {
  const [vsechnyTymy, setVsechnyTymy] = useState([]);
  const [vsechnyZapasy, setVsechnyZapasy] = useState([]);
  const navigate = useNavigate();

  useEffect(function() {
    axios.get("http://localhost:4000/team/list")
      .then(function(odpoved) {
        setVsechnyTymy(odpoved.data);
        
        let generovaneZapasy = [];
        odpoved.data.forEach(function(team) {
          generovaneZapasy.push({
            id: "global_" + team.id,
            klub: team.name,
            skore: "6-3, 6-4",
            datum: "2026-05-17",
            vysledek: "Výhra doma"
          });
        });
        setVsechnyZapasy(generovaneZapasy.slice(0, 6));
      })
      .catch(function(ch) { console.log("Chyba na hlavní stránce", ch); });
  }, []);

  return (
    <div style={{ background: "#f8fafc", minHeight: "100vh", padding: "40px", fontFamily: "sans-serif" }}>
      
      {/* Uvítací sekce */}
      <div style={{ background: "linear-gradient(135deg, #00a854 0%, #00733b 100%)", borderRadius: "16px", padding: "40px", color: "white", marginBottom: "40px" }}>
        <h1 style={{ margin: "0 0 10px 0", fontSize: "32px" }}>Vítejte v systému TennisLog 🎾</h1>
        <p style={{ margin: 0, opacity: 0.9, fontSize: "18px" }}>Centrální správa, statistiky ligy a přehledy 30 klubů na jednom místě.</p>
      </div>

      {/* Statistiky — Nyní pouze 2 čisté karty */}
      <div style={{ display: "flex", gap: "20px", marginBottom: "40px" }}>
        <div style={{ flex: 1, background: "white", padding: "24px", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
          <span style={{ fontSize: "14px", fontWeight: "bold", color: "#64748b" }}>CELKEM KLUBŮ</span>
          <h2 style={{ margin: "5px 0 0 0", fontSize: "32px", color: "#0f172a" }}>30 Registrovaných</h2>
        </div>
        <div style={{ flex: 1, background: "white", padding: "24px", borderRadius: "12px", border: "1px solid #e2e8f0" }}>
          <span style={{ fontSize: "14px", fontWeight: "bold", color: "#64748b" }}>AKTIVNÍ HRÁČI</span>
          <h2 style={{ margin: "5px 0 0 0", fontSize: "32px", color: "#0f172a" }}>120 v Databázi</h2>
        </div>
      </div>

      <div style={{ display: "flex", gap: "40px" }}>
        {/* LEVÝ PANEL: Výběr klubu */}
        <div style={{ flex: 1 }}>
          <h3 style={{ margin: "0 0 20px 0", color: "#1e293b" }}>🏢 Rychlý přechod na detail klubu</h3>
          <div style={{ background: "white", borderRadius: "12px", border: "1px solid #e2e8f0", padding: "10px", maxHeight: "400px", overflowY: "auto" }}>
            {vsechnyTymy.map(function(t) {
              return (
                <div 
                  key={t.id} 
                  onClick={function() { navigate("/team/" + t.id); }}
                  style={{ display: "flex", alignItems: "center", gap: "12px", padding: "12px 15px", borderRadius: "8px", cursor: "pointer", transition: "0.2s" }}
                  onMouseEnter={function(e) { e.currentTarget.style.background = "#f1f5f9"; }}
                  onMouseLeave={function(e) { e.currentTarget.style.background = "transparent"; }}
                >
                  <div style={{ width: "12px", height: "12px", borderRadius: "50%", background: t.color }}></div>
                  <span style={{ fontWeight: "500", color: "#334155" }}>{t.name}</span>
                </div>
              );
            })}
          </div>
        </div>

        {/* PRAVÝ PANEL: Poslední zápasy */}
        <div style={{ flex: 1 }}>
          <h3 style={{ margin: "0 0 20px 0", color: "#1e293b" }}>📢 Poslední zápasy v lize</h3>
          {vsechnyZapasy.map(function(z) {
            return (
              <div key={z.id} style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "16px", marginBottom: "12px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <h4 style={{ margin: "0 0 4px 0", color: "#0f172a" }}>{z.klub}</h4>
                  <span style={{ fontSize: "13px", color: "#94a3b8" }}>{z.datum}</span>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span style={{ background: "#dcfce7", color: "#15803d", padding: "3px 10px", borderRadius: "20px", fontSize: "12px", fontWeight: "bold" }}>
                    {z.vysledek}
                  </span>
                  <div style={{ fontSize: "14px", fontWeight: "500", color: "#334155", marginTop: "4px" }}>{z.skore}</div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

    </div>
  );
}

// 2. DETAILNÍ PŘEHLED KONKRÉTNÍHO KLUBU
function Dashboard() {
  const navigate = useNavigate();
  const vybranyTeamId = window.location.pathname.split("/").pop() || "t1";

  const [vsechnyTymy, setVsechnyTymy] = useState([]);
  const [data, setData] = useState(null);
  const [vyhledavani, setVyhledavani] = useState("");
  
  const [ukazFormHrac, setUkazFormHrac] = useState(false);
  const [noveJmeno, setNoveJmeno] = useState("");
  const [noveWins, setNoveWins] = useState(0);
  const [noveLosses, setNoveLosses] = useState(0);

  const [ukazFormZapas, setUkazFormZapas] = useState(false);
  const [vybranyHracProZapas, setVybranyHracProZapas] = useState("");
  const [vysledekZapasu, setVysledekZapasu] = useState("Výhra");

  useEffect(function() {
    axios.get("http://localhost:4000/team/list")
      .then(function(odpoved) { setVsechnyTymy(odpoved.data); })
      .catch(function(ch) { console.log("Chyba při načítání týmů", ch); });
  }, []);

  function nacistSoupisku() {
    axios.get("http://localhost:4000/team/getRoster?teamId=" + vybranyTeamId)
      .then(function(odpoved) {
        setData(odpoved.data);
        if (odpoved.data.roster.length > 0) {
          setVybranyHracProZapas(odpoved.data.roster[0].id);
        } else {
          setVybranyHracProZapas("");
        }
      })
      .catch(function(ch) { console.log("Chyba při načítání soupisky", ch); });
  }

  useEffect(function() {
    nacistSoupisku();
  }, [vybranyTeamId]);

  function uložitHráče(e) {
    e.preventDefault();
    let balicek = {
      name: noveJmeno,
      gender: data.team.gender,
      teamId: vybranyTeamId,
      wins: parseInt(noveWins) || 0,
      losses: parseInt(noveLosses) || 0
    };

    axios.post("http://localhost:4000/player/create", balicek)
      .then(function() {
        nacistSoupisku();
        setNoveJmeno("");
        setNoveWins(0);
        setNoveLosses(0);
        setUkazFormHrac(false);
      });
  }

  function uložitZápas(e) {
    e.preventDefault();
    if (!vybranyHracProZapas) return;

    let balicek = {
      playerId: vybranyHracProZapas,
      vysledek: vysledekZapasu
    };

    axios.post("http://localhost:4000/match/create", balicek)
      .then(function() {
        nacistSoupisku();
        setUkazFormZapas(false);
      });
  }

  if (data === null) {
    return <p style={{ padding: "40px", fontFamily: "sans-serif" }}>Načítám data z tenisové databáze...</p>;
  }

  let zapasy = [];
  for (let i = 0; i < data.roster.length; i++) {
    let hrac = data.roster[i];
    zapasy.push({
      id: "z_" + hrac.id,
      jmeno: hrac.name,
      datum: hrac.lastMatch || "2026-05-17",
      vysledek: hrac.wins >= hrac.losses ? "Výhra" : "Prohra",
      skore: hrac.wins >= hrac.losses ? "6-4, 6-3" : "4-6, 3-6"
    });
  }

  let filtrovaniHraci = data.roster.filter(function(h) {
    return h.name.toLowerCase().includes(vyhledavani.toLowerCase());
  });

  let filtrovaneZapasy = zapasy.filter(function(z) {
    return z.jmeno.toLowerCase().includes(vyhledavani.toLowerCase());
  });

  return (
    <div style={{ background: "#f8fafc", minHeight: "100vh", padding: "30px 40px", fontFamily: "sans-serif" }}>
      
      <button 
        onClick={function() { navigate("/"); }}
        style={{ background: "transparent", border: "1px solid #cbd5e1", padding: "8px 14px", borderRadius: "8px", cursor: "pointer", marginBottom: "20px", fontWeight: "500", color: "#475569" }}
      >
        ⬅ Zpět na úvodní přehled
      </button>

      <div style={{ display: "flex", gap: "20px", marginBottom: "30px", alignItems: "center" }}>
        <div style={{ flex: "0 0 320px" }}>
          <label style={{ fontSize: "14px", fontWeight: "bold", color: "#64748b" }}>Zvolit jiný klub:</label>
          <select 
            value={vybranyTeamId} 
            onChange={function(e) { navigate("/team/" + e.target.value); }}
            style={{ width: "100%", padding: "12px", borderRadius: "10px", border: "1px solid #e2e8f0", fontSize: "16px", background: "#fff", outline: "none", marginTop: "5px" }}
          >
            {vsechnyTymy.map(function(t) { return <option key={t.id} value={t.id}>{t.name}</option>; })}
          </select>
        </div>

        <div style={{ flex: 1 }}>
          <label style={{ fontSize: "14px", fontWeight: "bold", color: "#64748b" }}>Vyhledat hráče nebo zápas klubu:</label>
          <input
            type="text"
            placeholder="🔍 Začněte psát jméno..."
            value={vyhledavani}
            onChange={function(e) { setVyhledavani(e.target.value); }}
            style={{ width: "100%", padding: "12px 20px", borderRadius: "10px", border: "1px solid #e2e8f0", fontSize: "16px", boxSizing: "border-box", outline: "none", marginTop: "5px" }}
          />
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: "15px", marginBottom: "30px" }}>
        <div style={{ width: "20px", height: "20px", borderRadius: "50%", background: data.team.color }}></div>
        <h2 style={{ margin: 0, color: "#0f172a" }}>Přehled klubu: {data.team.name}</h2>
      </div>

      <div style={{ display: "flex", gap: "40px" }}>
        {/* LEVÝ SLOUPEC: ZÁPASY */}
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <h3 style={{ margin: 0, color: "#1e293b" }}>📅 Nedávné zápasy ({filtrovaneZapasy.length})</h3>
            <button onClick={function() { setUkazFormZapas(!ukazFormZapas); }} style={{ background: "#00a854", color: "white", border: "none", padding: "10px 16px", borderRadius: "8px", fontWeight: "bold", cursor: "pointer" }}>
              {ukazFormZapas ? "Zavřít" : "+ Přidat zápas"}
            </button>
          </div>

          {ukazFormZapas && (
            <form onSubmit={uložitZápas} style={{ background: "#fff", padding: "20px", borderRadius: "12px", border: "1px solid #e2e8f0", marginBottom: "20px" }}>
              <h4 style={{ margin: "0 0 10px 0" }}>Zaznamenat výsledek</h4>
              <select value={vybranyHracProZapas} onChange={function(e) { setVybranyHracProZapas(e.target.value); }} style={{ width: "100%", padding: "8px", margin: "5px 0 15px 0" }}>
                {data.roster.map(function(h) { return <option key={h.id} value={h.id}>{h.name}</option>; })}
              </select>
              <select value={vysledekZapasu} onChange={function(e) { setVysledekZapasu(e.target.value); }} style={{ width: "100%", padding: "8px", margin: "5px 0 15px 0" }}>
                <option value="Výhra">Výhra</option>
                <option value="Prohra">Prohra</option>
              </select>
              <button type="submit" style={{ background: "#00a854", color: "white", border: "none", padding: "10px 15px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold" }}>Uložit výsledek</button>
            </form>
          )}

          {filtrovaneZapasy.map(function(z) {
            let jeWin = z.vysledek === "Výhra";
            return (
              <div key={z.id} style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "20px", marginBottom: "16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <h4 style={{ margin: "0 0 6px 0", color: "#0f172a", fontSize: "17px" }}>{z.jmeno}</h4>
                  <span style={{ fontSize: "14px", color: "#94a3b8" }}>{z.datum}</span>
                </div>
                <div style={{ textAlign: "right" }}>
                  <span style={{ background: jeWin ? "#dcfce7" : "#fee2e2", color: jeWin ? "#15803d" : "#b91c1c", padding: "4px 12px", borderRadius: "20px", fontSize: "13px", fontWeight: "bold" }}>
                    {z.vysledek}
                  </span>
                  <div style={{ fontSize: "15px", fontWeight: "500", color: "#334155", marginTop: "8px" }}>{z.skore}</div>
                </div>
              </div>
            );
          })}
        </div>

        {/* PRAVÝ SLOUPEC: HRÁČI */}
        <div style={{ flex: 1 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
            <h3 style={{ margin: 0, color: "#1e293b" }}>👥 Aktivní hráči ({filtrovaniHraci.length})</h3>
            <button onClick={function() { setUkazFormHrac(!ukazFormHrac); }} style={{ background: "#00a854", color: "white", border: "none", padding: "10px 16px", borderRadius: "8px", fontWeight: "bold", cursor: "pointer" }}>
              {ukazFormHrac ? "Zavřít" : "+ Nový hráč"}
            </button>
          </div>

          {ukazFormHrac && (
            <form onSubmit={uložitHráče} style={{ background: "#fff", padding: "20px", borderRadius: "12px", border: "1px solid #e2e8f0", marginBottom: "20px" }}>
              <h4 style={{ margin: "0 0 10px 0" }}>Přidat hráče do týmu</h4>
              <input type="text" placeholder="Jméno" value={noveJmeno} onChange={function(e){setNoveJmeno(e.target.value);}} style={{ display: "block", width: "100%", padding: "10px", marginBottom: "12px", borderRadius: "6px", border: "1px solid #cbd5e1", boxSizing: "border-box" }} required />
              <button type="submit" style={{ background: "#00a854", color: "white", border: "none", padding: "10px 15px", borderRadius: "6px", cursor: "pointer", fontWeight: "bold" }}>Uložit hráče</button>
            </form>
          )}

          {filtrovaniHraci.map(function(hrac) {
            return (
              <div key={hrac.id} style={{ background: "white", border: "1px solid #e2e8f0", borderRadius: "12px", padding: "20px", marginBottom: "16px", display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div>
                  <h4 style={{ margin: "0 0 8px 0", color: "#0f172a", fontSize: "17px" }}>{hrac.name}</h4>
                  <div style={{ display: "flex", gap: "12px", fontSize: "14px" }}>
                    <span style={{ color: "#16a34a", fontWeight: "bold" }}>{hrac.wins} V</span>
                    <span style={{ color: "#dc2626", fontWeight: "bold" }}>{hrac.losses} P</span>
                  </div>
                </div>
                <div style={{ fontSize: "14px", color: "#94a3b8" }}>Poslední: {hrac.lastMatch}</div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export default App;