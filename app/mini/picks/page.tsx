"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

interface Team {
  id: string;
  name: string;
  seed: number;
  region: string;
}

const PICKS_OPEN = new Date("2026-03-22T00:00:00-04:00");
const PICKS_CLOSE = new Date("2026-03-26T12:00:00-04:00");

export default function MiniPicksPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const now = new Date();
  const isOpen = now >= PICKS_OPEN && now < PICKS_CLOSE;

  useEffect(() => {
    supabase
      .from("teams")
      .select("*")
      .eq("alive", true)
      .order("seed")
      .then(({ data }) => setTeams(data || []));
  }, []);

  const toggleTeam = (id: string) => {
    if (selected.includes(id)) setSelected(selected.filter((s) => s !== id));
    else if (selected.length < 5) setSelected([...selected, id]);
  };

  const handleSubmit = async () => {
    setError("");
    if (!name.trim()) return setError("Please enter your name.");
    if (selected.length !== 5)
      return setError("You must select exactly 5 teams.");
    setLoading(true);
    const { data: participant, error: pErr } = await supabase
      .from("mini_participants")
      .insert({ name: name.trim() })
      .select()
      .single();
    if (pErr) {
      setError("Error saving. Try again.");
      setLoading(false);
      return;
    }
    const { error: pickErr } = await supabase
      .from("mini_picks")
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

  if (!isOpen)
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
            <div style={{ fontSize: "3rem", marginBottom: "1rem" }}>
              {now < PICKS_OPEN ? "⏳" : "🔒"}
            </div>
            <div
              style={{
                fontFamily: "Barlow Condensed, sans-serif",
                fontSize: "2.5rem",
                fontWeight: 900,
                textTransform: "uppercase",
                marginBottom: "0.75rem",
              }}
            >
              {now < PICKS_OPEN ? (
                <>
                  Picks Open <span style={{ color: "#f97316" }}>Soon</span>
                </>
              ) : (
                <>
                  Picks Are <span style={{ color: "#f97316" }}>Closed</span>
                </>
              )}
            </div>
            <p style={{ color: "#94a3b8", marginBottom: "2rem" }}>
              {now < PICKS_OPEN
                ? "Picks open after Round 1 is complete on Saturday March 22."
                : "The Round of 32 has tipped off — submissions are closed."}
            </p>
            <Link
              href="/mini"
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
              Good luck, {name}!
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
                Your 5 Teams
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
            <p
              style={{
                fontSize: "0.85rem",
                color: "#475569",
                marginBottom: "1.5rem",
              }}
            >
              Pending confirmation.
            </p>
            <Link
              href="/mini"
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

  const regions = ["East", "West", "South", "Midwest"];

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
        .name-section { margin: 1.5rem 0; }
        .name-label { font-family: 'Barlow Condensed', sans-serif; font-size: 0.8rem; letter-spacing: 0.15em; text-transform: uppercase; color: #f97316; margin-bottom: 0.5rem; display: block; }
        .name-input { background: #111f35; border: 1px solid #1e3a5f; border-radius: 8px; padding: 0.75rem 1rem; color: white; font-size: 1rem; font-family: 'Barlow', sans-serif; width: 100%; max-width: 360px; box-sizing: border-box; transition: border-color 0.2s; outline: none; }
        .name-input:focus { border-color: #f97316; }
        .name-input::placeholder { color: #64748b; }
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
        .error-msg { color: #f87171; font-size: 0.9rem; margin-bottom: 1rem; padding: 0.75rem 1rem; background: rgba(239,68,68,0.1); border: 1px solid rgba(239,68,68,0.2); border-radius: 8px; }
        .submit-btn { width: 100%; background: #f97316; color: white; font-family: 'Barlow Condensed', sans-serif; font-weight: 700; font-size: 1.1rem; letter-spacing: 0.08em; text-transform: uppercase; padding: 1rem; border: none; border-radius: 10px; cursor: pointer; transition: background 0.2s; }
        .submit-btn:hover { background: #ea6c0a; }
        .submit-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .info-banner { background: #111f35; border: 1px solid #1e3a5f; border-radius: 10px; padding: 1rem 1.25rem; margin-bottom: 1.5rem; color: #94a3b8; font-size: 0.9rem; line-height: 1.6; }
        .info-banner strong { color: #f97316; }
      `}</style>
      <div className="picks-app">
        <div className="picks-hero">
          <div className="picks-title">
            Pick <span>5</span>
          </div>
          <div className="picks-sub">
            Round of 32 and beyond · Only surviving teams shown
          </div>
        </div>

        <div className="picks-container">
          <div className="info-banner">
            Pick <strong>5 teams</strong> still alive after Round 1. Points =
            seed × wins <strong>from Round of 32 onward</strong>. Must have a
            Final Four team or you&apos;re disqualified!
          </div>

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

          <div className="picks-counter">
            <span className="picks-counter-label">Select 5 Teams</span>
            <span
              className={`picks-counter-num ${
                selected.length === 5 ? "done" : ""
              }`}
            >
              {selected.length}/5
            </span>
          </div>

          {regions.map((region) => {
            const regionTeams = teams.filter((t) => t.region === region);
            if (regionTeams.length === 0) return null;
            return (
              <div key={region} className="region-section">
                <div className="region-title">{region} Region</div>
                <div className="teams-grid">
                  {regionTeams.map((team) => (
                    <button
                      key={team.id}
                      onClick={() => toggleTeam(team.id)}
                      className={`team-btn ${
                        selected.includes(team.id) ? "selected" : ""
                      }`}
                    >
                      <span className="team-seed">#{team.seed}</span>
                      {team.name}
                    </button>
                  ))}
                </div>
              </div>
            );
          })}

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
              href="/mini"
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
