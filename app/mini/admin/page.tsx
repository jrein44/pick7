"use client";

import { useEffect, useState } from "react";
import { supabase } from "../../lib/supabase";

interface Team {
  id: string;
  name: string;
  seed: number;
  region: string;
}

interface Pick {
  team_id: string;
  team: Team | Team[];
}

interface Participant {
  id: string;
  name: string;
  confirmed: boolean;
  picks: Pick[];
}

const PASSWORD = "pick7admin";

export default function MiniAdminPage() {
  const [authed, setAuthed] = useState(false);
  const [pw, setPw] = useState("");
  const [pwError, setPwError] = useState("");
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [saving, setSaving] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);

  const login = () => {
    if (pw === PASSWORD) setAuthed(true);
    else setPwError("Incorrect password.");
  };

  useEffect(() => {
    if (!authed) return;
    fetchParticipants();
  }, [authed]);

  const fetchParticipants = async () => {
    const { data } = await supabase
      .from("mini_participants")
      .select(
        `id, name, confirmed, picks:mini_picks(team_id, team:teams(id, name, seed, region))`
      )
      .order("created_at");
    setParticipants(data || []);
  };

  const confirmParticipant = async (p: Participant) => {
    setSaving(p.id);
    await supabase
      .from("mini_participants")
      .update({ confirmed: true })
      .eq("id", p.id);
    await fetchParticipants();
    setSaving(null);
  };

  const unconfirm = async (p: Participant) => {
    setSaving(p.id);
    await supabase
      .from("mini_participants")
      .update({ confirmed: false })
      .eq("id", p.id);
    await fetchParticipants();
    setSaving(null);
  };

  const deleteParticipant = async (p: Participant) => {
    setPendingDelete(null);
    setSaving(p.id);
    await supabase.from("mini_participants").delete().eq("id", p.id);
    await fetchParticipants();
    setSaving(null);
  };

  const getTeam = (pick: Pick): Team =>
    Array.isArray(pick.team) ? pick.team[0] : pick.team;

  const pending = participants.filter((p) => !p.confirmed);
  const confirmed = participants.filter((p) => p.confirmed);

  if (!authed)
    return (
      <>
        <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;900&family=Barlow:wght@400;500;600&display=swap');
        body { background: #0a1628; margin: 0; }
      `}</style>
        <main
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
            style={{ maxWidth: "360px", width: "100%", textAlign: "center" }}
          >
            <div style={{ fontSize: "2rem", marginBottom: "1rem" }}>🔒</div>
            <div
              style={{
                fontFamily: "Barlow Condensed, sans-serif",
                fontSize: "2rem",
                fontWeight: 900,
                textTransform: "uppercase",
                marginBottom: "1.5rem",
              }}
            >
              Mini Admin
            </div>
            <input
              type="password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && login()}
              placeholder="Enter password"
              style={{
                background: "#111f35",
                border: "1px solid #1e3a5f",
                borderRadius: "8px",
                padding: "0.75rem 1rem",
                color: "white",
                fontSize: "1rem",
                width: "100%",
                boxSizing: "border-box",
                marginBottom: "0.75rem",
                outline: "none",
                fontFamily: "Barlow, sans-serif",
              }}
            />
            {pwError && (
              <p
                style={{
                  color: "#f87171",
                  fontSize: "0.9rem",
                  marginBottom: "0.75rem",
                }}
              >
                {pwError}
              </p>
            )}
            <button
              onClick={login}
              style={{
                width: "100%",
                background: "#f97316",
                color: "white",
                fontFamily: "Barlow Condensed, sans-serif",
                fontWeight: 700,
                fontSize: "1rem",
                letterSpacing: "0.05em",
                textTransform: "uppercase",
                padding: "0.75rem",
                border: "none",
                borderRadius: "8px",
                cursor: "pointer",
              }}
            >
              Login
            </button>
          </div>
        </main>
      </>
    );

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;900&family=Barlow:wght@400;500;600&display=swap');
        body { background: #0a1628; margin: 0; }
        .admin-app { font-family: 'Barlow', sans-serif; min-height: 100vh; background: #0a1628; color: white; }
        .admin-hero { background: linear-gradient(135deg, #0a1628 0%, #0d2040 50%, #0a1628 100%); border-bottom: 3px solid #f97316; padding: 2rem 1.5rem 1.5rem; text-align: center; }
        .admin-title { font-family: 'Barlow Condensed', sans-serif; font-size: 2.5rem; font-weight: 900; text-transform: uppercase; }
        .admin-title span { color: #f97316; }
        .container { max-width: 700px; margin: 0 auto; padding: 1.5rem; }
        .section-label { font-family: 'Barlow Condensed', sans-serif; font-size: 0.8rem; letter-spacing: 0.15em; text-transform: uppercase; margin-bottom: 1rem; }
        .section-label.pending { color: #f97316; }
        .section-label.confirmed { color: #22c55e; }
        .card { border-radius: 10px; padding: 1rem 1.25rem; margin-bottom: 0.75rem; }
        .card.pending { border: 1px solid #f97316; background: #111f35; }
        .card.confirmed { border: 1px solid #22c55e; background: #111f35; }
        .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; flex-wrap: wrap; gap: 0.5rem; }
        .card-name { font-family: 'Barlow Condensed', sans-serif; font-size: 1.2rem; font-weight: 700; color: white; text-transform: uppercase; }
        .card-actions { display: flex; gap: 0.4rem; flex-wrap: wrap; }
        .btn-confirm { font-size: 0.75rem; background: #16a34a; color: white; padding: 0.3rem 0.75rem; border: none; border-radius: 6px; cursor: pointer; font-weight: 600; }
        .btn-unconfirm { font-size: 0.75rem; background: #ea580c; color: white; padding: 0.3rem 0.75rem; border: none; border-radius: 6px; cursor: pointer; }
        .btn-delete { font-size: 0.75rem; background: #dc2626; color: white; padding: 0.3rem 0.75rem; border: none; border-radius: 6px; cursor: pointer; }
        .btn-sure { font-size: 0.75rem; background: #dc2626; color: white; padding: 0.3rem 0.6rem; border: none; border-radius: 6px; cursor: pointer; }
        .btn-no { font-size: 0.75rem; background: #334155; color: #94a3b8; padding: 0.3rem 0.6rem; border: none; border-radius: 6px; cursor: pointer; }
        .picks-list { display: flex; flex-wrap: wrap; gap: 0.4rem; }
        .pick-pill { font-size: 0.75rem; background: #1e3a5f; border: 1px solid #2d5a8e; padding: 0.2rem 0.6rem; border-radius: 20px; color: #cbd5e1; }
        .empty { text-align: center; color: #475569; padding: 3rem 0; }
        .nav-links { display: flex; justify-content: center; gap: 1rem; margin-top: 2rem; padding-top: 2rem; border-top: 1px solid #1e3a5f; }
        .btn-ghost { color: #64748b; font-size: 0.85rem; text-decoration: none; padding: 0.5rem 1rem; }
      `}</style>
      <div className="admin-app">
        <div className="admin-hero">
          <div className="admin-title">
            Pick 5 <span>Admin</span>
          </div>
        </div>
        <div className="container">
          {pending.length === 0 && confirmed.length === 0 && (
            <div className="empty">No submissions yet.</div>
          )}

          {pending.length > 0 && (
            <div style={{ marginBottom: "2rem" }}>
              <div className="section-label pending">
                ⏳ Pending ({pending.length})
              </div>
              {pending.map((p) => (
                <div key={p.id} className="card pending">
                  <div className="card-header">
                    <div className="card-name">{p.name}</div>
                    <div className="card-actions">
                      <button
                        onClick={() => confirmParticipant(p)}
                        disabled={saving === p.id}
                        className="btn-confirm"
                      >
                        ✓ Confirm
                      </button>
                      {pendingDelete === p.id ? (
                        <>
                          <button
                            onClick={() => deleteParticipant(p)}
                            disabled={saving === p.id}
                            className="btn-sure"
                          >
                            Sure?
                          </button>
                          <button
                            onClick={() => setPendingDelete(null)}
                            className="btn-no"
                          >
                            No
                          </button>
                        </>
                      ) : (
                        <button
                          onClick={() => setPendingDelete(p.id)}
                          className="btn-delete"
                        >
                          Delete
                        </button>
                      )}
                    </div>
                  </div>
                  <div className="picks-list">
                    {p.picks.map((pick, j) => {
                      const team = getTeam(pick);
                      return (
                        <span key={j} className="pick-pill">
                          (#{team.seed}) {team.name}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          {confirmed.length > 0 && (
            <div>
              <div className="section-label confirmed">
                ✅ Confirmed ({confirmed.length})
              </div>
              {confirmed.map((p) => (
                <div key={p.id} className="card confirmed">
                  <div className="card-header">
                    <div className="card-name">{p.name}</div>
                    <div className="card-actions">
                      <button
                        onClick={() => unconfirm(p)}
                        disabled={saving === p.id}
                        className="btn-unconfirm"
                      >
                        Unconfirm
                      </button>
                    </div>
                  </div>
                  <div className="picks-list">
                    {p.picks.map((pick, j) => {
                      const team = getTeam(pick);
                      return (
                        <span key={j} className="pick-pill">
                          (#{team.seed}) {team.name}
                        </span>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="nav-links">
            <a
              href="/mini"
              style={{
                color: "#f97316",
                textDecoration: "none",
                fontSize: "0.85rem",
              }}
            >
              ← Leaderboard
            </a>
            <a href="/admin" className="btn-ghost">
              Main Admin
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
