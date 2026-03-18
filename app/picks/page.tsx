"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";
const GAMES_START = new Date("2026-03-19T12:15:00-04:00");

interface Team {
  id: string;
  name: string;
  seed: number;
  region: string;
  play_in: boolean;
}

const MATCHUPS: Record<string, [number, number][]> = {
  East: [
    [1, 16],
    [8, 9],
    [5, 12],
    [4, 13],
    [6, 11],
    [3, 14],
    [7, 10],
    [2, 15],
  ],
  West: [
    [1, 16],
    [8, 9],
    [5, 12],
    [4, 13],
    [6, 11],
    [3, 14],
    [7, 10],
    [2, 15],
  ],
  South: [
    [1, 16],
    [8, 9],
    [5, 12],
    [4, 13],
    [6, 11],
    [3, 14],
    [7, 10],
    [2, 15],
  ],
  Midwest: [
    [1, 16],
    [8, 9],
    [5, 12],
    [4, 13],
    [6, 11],
    [3, 14],
    [7, 10],
    [2, 15],
  ],
};

export default function PicksPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [bracketOpen, setBracketOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [openRegion, setOpenRegion] = useState<string | null>(null);

  useEffect(() => {
    supabase
      .from("teams")
      .select("*")
      .order("seed")
      .then(({ data }) => setTeams(data || []));
  }, []);
  const picksClosed = new Date() >= GAMES_START;

  if (picksClosed)
    return (
      <>
        <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;900&family=Barlow:wght@400;500;600&display=swap');
        body { background: #0a1628; margin: 0; }
      `}</style>
        <div
          style={{
            fontFamily: "Barlow, sans-serif",
            minHeight: "100vh",
            background: "#0a1628",
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "2rem",
          }}
        >
          <div style={{ textAlign: "center", maxWidth: "480px" }}>
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🔒</div>
            <div
              style={{
                fontFamily: "Barlow Condensed, sans-serif",
                fontSize: "2.5rem",
                fontWeight: 900,
                textTransform: "uppercase",
                marginBottom: "0.75rem",
              }}
            >
              Picks Are <span style={{ color: "#f97316" }}>Closed</span>
            </div>
            <p style={{ color: "#94a3b8", marginBottom: "2rem" }}>
              The tournament has tipped off — submissions are no longer
              accepted.
            </p>
            <Link
              href="/"
              style={{
                background: "#f97316",
                color: "white",
                fontFamily: "Barlow Condensed, sans-serif",
                fontWeight: 700,
                fontSize: "1rem",
                letterSpacing: "0.05em",
                textTransform: "uppercase",
                padding: "0.75rem 2rem",
                borderRadius: "8px",
                textDecoration: "none",
              }}
            >
              View Leaderboard
            </Link>
          </div>
        </div>
      </>
    );
  const toggleTeam = (id: string) => {
    if (selected.includes(id)) setSelected(selected.filter((s) => s !== id));
    else if (selected.length < 7) setSelected([...selected, id]);
  };

  const handleSubmit = async () => {
    setError("");
    if (!name.trim()) return setError("Please enter your name.");
    if (selected.length !== 7)
      return setError("You must select exactly 7 teams.");
    setLoading(true);
    const { data: participant, error: pErr } = await supabase
      .from("participants")
      .insert({ name: name.trim() })
      .select()
      .single();
    if (pErr) {
      setError("Error saving name. Try again.");
      setLoading(false);
      return;
    }
    const { error: pickErr } = await supabase
      .from("picks")
      .insert(
        selected.map((team_id) => ({ participant_id: participant.id, team_id }))
      );
    if (pickErr) {
      setError("Error saving picks. Try again.");
      setLoading(false);
      return;
    }
    setSubmitted(true);
    setLoading(false);
  };

  const getTeamBySeeds = (region: string, seed: number) =>
    teams.filter((t) => t.region === region && t.seed === seed);

  const regions = ["East", "West", "South", "Midwest"];

  if (submitted)
    return (
      <>
        <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;900&family=Barlow:wght@400;500;600&display=swap');
        body { background: #0a1628; margin: 0; }
      `}</style>
        <div
          style={{
            fontFamily: "Barlow, sans-serif",
            minHeight: "100vh",
            background: "#0a1628",
            color: "white",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "2rem",
          }}
        >
          <div
            style={{ maxWidth: "500px", width: "100%", textAlign: "center" }}
          >
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>🎉</div>
            <div
              style={{
                fontFamily: "Barlow Condensed, sans-serif",
                fontSize: "2.5rem",
                fontWeight: 900,
                textTransform: "uppercase",
                marginBottom: "0.5rem",
              }}
            >
              You&apos;re In!
            </div>
            <div style={{ color: "#94a3b8", marginBottom: "2rem" }}>
              Good luck, {name}! Your picks are pending payment confirmation.
            </div>
            <div
              style={{
                background: "#111f35",
                border: "1px solid #1e3a5f",
                borderRadius: "12px",
                padding: "1.5rem",
                marginBottom: "2rem",
                textAlign: "left",
              }}
            >
              <div
                style={{
                  fontFamily: "Barlow Condensed, sans-serif",
                  fontSize: "0.8rem",
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                  color: "#f97316",
                  marginBottom: "1rem",
                }}
              >
                Your 7 Teams
              </div>
              {teams
                .filter((t) => selected.includes(t.id))
                .sort((a, b) => a.seed - b.seed)
                .map((team) => (
                  <div
                    key={team.id}
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      padding: "0.6rem 0",
                      borderBottom: "1px solid #1e3a5f",
                    }}
                  >
                    <span>
                      <span style={{ color: "#475569", fontWeight: 700 }}>
                        #{team.seed}
                      </span>{" "}
                      {team.name}
                    </span>
                    <span style={{ color: "#475569", fontSize: "0.85rem" }}>
                      {team.region}
                    </span>
                  </div>
                ))}
            </div>
            <Link
              href="/"
              style={{
                background: "#f97316",
                color: "white",
                fontFamily: "Barlow Condensed, sans-serif",
                fontWeight: 700,
                fontSize: "1rem",
                letterSpacing: "0.05em",
                textTransform: "uppercase",
                padding: "0.75rem 2rem",
                borderRadius: "8px",
                textDecoration: "none",
              }}
            >
              View Leaderboard
            </Link>
          </div>
        </div>
      </>
    );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;900&family=Barlow:wght@400;500;600&display=swap');
        body { background: #0a1628; margin: 0; }
        .picks-app { font-family: 'Barlow', sans-serif; min-height: 100vh; background: #0a1628; color: white; }
        .picks-hero { background: linear-gradient(135deg, #0a1628 0%, #0d2040 50%, #0a1628 100%); border-bottom: 3px solid #f97316; padding: 2rem 1.5rem 1.5rem; text-align: center; position: relative; overflow: hidden; }
        .picks-hero::before { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 0%, rgba(249,115,22,0.12) 0%, transparent 70%); }
        .picks-title { font-family: 'Barlow Condensed', sans-serif; font-size: clamp(2rem, 6vw, 3.5rem); font-weight: 900; text-transform: uppercase; letter-spacing: -0.02em; position: relative; }
        .picks-title span { color: #f97316; }
        .picks-sub { color: #94a3b8; font-size: 0.9rem; margin-top: 0.4rem; position: relative; }
        .picks-container { max-width: 700px; margin: 0 auto; padding: 1.5rem; }
        .collapsible { background: #111f35; border: 1px solid #1e3a5f; border-radius: 10px; margin-bottom: 1rem; overflow: hidden; }
        .collapsible-header { display: flex; justify-content: space-between; align-items: center; padding: 0.9rem 1.25rem; cursor: pointer; font-weight: 600; font-size: 0.95rem; transition: background 0.2s; }
        .collapsible-header:hover { background: #162840; }
        .collapsible-content { border-top: 1px solid #1e3a5f; padding: 1.25rem; }
        .rules-list p { color: #94a3b8; font-size: 0.9rem; margin: 0 0 0.75rem; line-height: 1.6; }
        .rules-list p strong { color: #f97316; }
        .bracket-region-btn { display: flex; justify-content: space-between; align-items: center; padding: 0.6rem 0; cursor: pointer; font-family: 'Barlow Condensed', sans-serif; font-size: 0.85rem; letter-spacing: 0.1em; text-transform: uppercase; color: #64748b; transition: color 0.2s; }
        .bracket-region-btn:hover { color: #94a3b8; }
        .matchup { display: flex; align-items: center; justify-content: space-between; padding: 0.4rem 0; border-bottom: 1px solid #1e3a5f; font-size: 0.85rem; color: #cbd5e1; }
        .matchup:last-child { border-bottom: none; }
        .matchup-vs { color: #64748b; font-size: 0.75rem; margin: 0 0.75rem; }
        .play-in-tag { color: #f97316; font-size: 0.7rem; }
        .name-section { margin: 1.5rem 0; }
        .name-label { font-family: 'Barlow Condensed', sans-serif; font-size: 0.8rem; letter-spacing: 0.15em; text-transform: uppercase; color: #f97316; margin-bottom: 0.5rem; display: block; }
        .name-input { background: #111f35; border: 1px solid #1e3a5f; border-radius: 8px; padding: 0.75rem 1rem; color: white; font-size: 1rem; font-family: 'Barlow', sans-serif; width: 100%; max-width: 360px; box-sizing: border-box; transition: border-color 0.2s; outline: none; }
        .name-input:focus { border-color: #f97316; }
        .name-input::placeholder { color: #334155; }
        .picks-counter { display: flex; justify-content: space-between; align-items: center; margin-bottom: 1rem; }
        .picks-counter-label { font-family: 'Barlow Condensed', sans-serif; font-size: 1rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.05em; }
        .picks-counter-num { font-family: 'Barlow Condensed', sans-serif; font-size: 1.2rem; font-weight: 900; color: #f97316; }
        .picks-counter-num.done { color: #22c55e; }
        .region-section { margin-bottom: 1.75rem; }
        .region-title { font-family: 'Barlow Condensed', sans-serif; font-size: 0.8rem; letter-spacing: 0.15em; text-transform: uppercase; color: #f97316; margin-bottom: 0.75rem; padding-bottom: 0.5rem; border-bottom: 1px solid #1e3a5f; }
        .teams-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 0.5rem; }
        .team-btn { background: #111f35; border: 1px solid #1e3a5f; border-radius: 8px; padding: 0.6rem 0.9rem; color: #cbd5e1; font-size: 0.85rem; font-family: 'Barlow', sans-serif; cursor: pointer; text-align: left; transition: all 0.15s; }
        .team-btn:hover { border-color: #f97316; color: white; }
        .team-btn.selected { background: #f97316; border-color: #f97316; color: white; font-weight: 600; }
        .team-seed { font-weight: 700; color: #475569; margin-right: 0.25rem; }
        .team-btn.selected .team-seed { color: rgba(255,255,255,0.7); }
        .play-in-badge { font-size: 0.7rem; opacity: 0.7; margin-left: 0.25rem; }
        .error-msg { color: #f87171; font-size: 0.9rem; margin-bottom: 1rem; padding: 0.75rem 1rem; background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.2); border-radius: 8px; }
        .submit-btn { width: 100%; background: #f97316; color: white; font-family: 'Barlow Condensed', sans-serif; font-weight: 700; font-size: 1.1rem; letter-spacing: 0.08em; text-transform: uppercase; padding: 1rem; border: none; border-radius: 10px; cursor: pointer; transition: background 0.2s; }
        .submit-btn:hover { background: #ea6c0a; }
        .submit-btn:disabled { opacity: 0.5; cursor: not-allowed; }
      `}</style>
      <div className="picks-app">
        <div className="picks-hero">
          <div className="picks-title">
            Submit Your <span>Picks</span>
          </div>
          <div className="picks-sub">
            Choose 7 teams · Points = Seed × Wins · Must have a Final Four team
          </div>
        </div>

        <div className="picks-container">
          {/* Rules */}
          <div className="collapsible">
            <div
              className="collapsible-header"
              onClick={() => setRulesOpen(!rulesOpen)}
            >
              <span>📋 How to Play</span>
              <span style={{ color: "#475569" }}>{rulesOpen ? "▲" : "▼"}</span>
            </div>
            {rulesOpen && (
              <div className="collapsible-content rules-list">
                <p>
                  Pick <strong>7 teams</strong> from the full tournament field.
                </p>
                <p>
                  For every win, earn points equal to the team&apos;s{" "}
                  <strong>seed number</strong>. A 12-seed win = 12 points!
                </p>
                <p>
                  At least{" "}
                  <strong>one of your 7 teams must reach the Final Four</strong>{" "}
                  or you&apos;re disqualified.
                </p>
                <p>
                  The person with the <strong>most points</strong> at the end
                  wins.
                </p>
                <p>
                  Send <strong>$70</strong> to Jess Reinhardt (@jrein44 on
                  venmo) to be confirmed.
                </p>
                <Link
                  href="/rules"
                  style={{ color: "#f97316", fontSize: "0.85rem" }}
                >
                  Full rules →
                </Link>
              </div>
            )}
          </div>

          {/* Bracket preview */}
          <div className="collapsible">
            <div
              className="collapsible-header"
              onClick={() => setBracketOpen(!bracketOpen)}
            >
              <span>🗂️ Bracket Preview</span>
              <span style={{ color: "#475569" }}>
                {bracketOpen ? "▲" : "▼"}
              </span>
            </div>
            {bracketOpen && (
              <div className="collapsible-content" style={{ padding: 0 }}>
                {regions.map((region) => (
                  <div
                    key={region}
                    style={{ borderBottom: "1px solid #1e3a5f" }}
                  >
                    <div
                      className="bracket-region-btn"
                      style={{ padding: "0.6rem 1.25rem" }}
                      onClick={() =>
                        setOpenRegion(openRegion === region ? null : region)
                      }
                    >
                      <span>{region} Region</span>
                      <span>{openRegion === region ? "▲" : "▼"}</span>
                    </div>
                    {openRegion === region && (
                      <div style={{ padding: "0.5rem 1.25rem 1rem" }}>
                        {MATCHUPS[region].map(([s1, s2], i) => {
                          const topTeams = teams.filter(
                            (t) => t.region === region && t.seed === s1
                          );
                          const botTeams = teams.filter(
                            (t) => t.region === region && t.seed === s2
                          );
                          return (
                            <div key={i} className="matchup">
                              <div>
                                {topTeams.map((t) => (
                                  <span key={t.id}>
                                    <span
                                      style={{
                                        color: "#475569",
                                        fontWeight: 700,
                                      }}
                                    >
                                      ({t.seed})
                                    </span>{" "}
                                    {t.name}
                                    {t.play_in && (
                                      <span className="play-in-tag">*</span>
                                    )}
                                  </span>
                                ))}
                              </div>
                              <span className="matchup-vs">vs</span>
                              <div style={{ textAlign: "right" }}>
                                {botTeams.map((t) => (
                                  <span key={t.id}>
                                    {t.name}
                                    {t.play_in && (
                                      <span className="play-in-tag">*</span>
                                    )}{" "}
                                    <span
                                      style={{
                                        color: "#475569",
                                        fontWeight: 700,
                                      }}
                                    >
                                      ({t.seed})
                                    </span>
                                  </span>
                                ))}
                              </div>
                            </div>
                          );
                        })}
                        <div
                          style={{
                            fontSize: "0.75rem",
                            color: "#f97316",
                            marginTop: "0.5rem",
                          }}
                        >
                          * play-in team
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Name */}
          <div className="name-section">
            <label className="name-label">Your Name</label>
            <input
              className="name-input"
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
            />
          </div>

          {/* Counter */}
          <div className="picks-counter">
            <span className="picks-counter-label">Select 7 Teams</span>
            <span
              className={`picks-counter-num ${
                selected.length === 7 ? "done" : ""
              }`}
            >
              {selected.length}/7
            </span>
          </div>

          {/* Teams */}
          {regions.map((region) => (
            <div key={region} className="region-section">
              <div className="region-title">{region} Region</div>
              <div className="teams-grid">
                {teams
                  .filter((t) => t.region === region)
                  .map((team) => (
                    <button
                      key={team.id}
                      onClick={() => toggleTeam(team.id)}
                      className={`team-btn ${
                        selected.includes(team.id) ? "selected" : ""
                      }`}
                    >
                      <span className="team-seed">#{team.seed}</span>
                      {team.name}
                      {team.play_in && (
                        <span className="play-in-badge">(play-in)</span>
                      )}
                    </button>
                  ))}
              </div>
            </div>
          ))}

          {error && <div className="error-msg">{error}</div>}

          <button
            className="submit-btn"
            onClick={handleSubmit}
            disabled={loading}
          >
            {loading ? "Submitting..." : "Submit My Picks"}
          </button>
          <div style={{ textAlign: "center", marginTop: "1.5rem" }}>
            <Link
              href="/"
              style={{
                color: "#64748b",
                fontSize: "0.85rem",
                textDecoration: "none",
              }}
            >
              View Leaderboard →
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
