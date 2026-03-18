"use client";

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

interface Team {
  id: string;
  name: string;
  seed: number;
  region: string;
  wins: number;
  alive: boolean;
  final_four: boolean;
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

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [pw, setPw] = useState("");
  const [pwError, setPwError] = useState("");
  const [teams, setTeams] = useState<Team[]>([]);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [saving, setSaving] = useState<string | null>(null);
  const [pendingDelete, setPendingDelete] = useState<string | null>(null);
  const [tab, setTab] = useState<"pending" | "teams">("pending");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editPicks, setEditPicks] = useState<string[]>([]);
  const [editName, setEditName] = useState("");

  const login = () => {
    if (pw === PASSWORD) setAuthed(true);
    else setPwError("Incorrect password.");
  };

  useEffect(() => {
    if (!authed) return;
    supabase
      .from("teams")
      .select("*")
      .order("seed")
      .then(({ data }) => setTeams(data || []));
    fetchParticipants();
  }, [authed]);

  const fetchParticipants = async () => {
    const { data } = await supabase
      .from("participants")
      .select(
        `id, name, confirmed, picks(team_id, team:teams(id, name, seed, region, wins, alive, final_four))`
      )
      .order("created_at");
    setParticipants(data || []);
  };

  const confirmParticipant = async (p: Participant) => {
    setSaving(p.id);
    await supabase
      .from("participants")
      .update({ confirmed: true })
      .eq("id", p.id);
    await fetchParticipants();
    setSaving(null);
  };

  const unconfirm = async (p: Participant) => {
    setSaving(p.id);
    await supabase
      .from("participants")
      .update({ confirmed: false })
      .eq("id", p.id);
    await fetchParticipants();
    setSaving(null);
  };

  const deleteParticipant = async (p: Participant) => {
    setPendingDelete(null);
    setSaving(p.id);
    await supabase.from("participants").delete().eq("id", p.id);
    await fetchParticipants();
    setSaving(null);
  };

  const startEdit = (p: Participant) => {
    setEditingId(p.id);
    setEditName(p.name);
    setEditPicks(p.picks.map((pick) => pick.team_id));
  };

  const saveEdit = async () => {
    if (!editingId) return;
    if (editPicks.length !== 7) return alert("Must have exactly 7 picks.");
    setSaving(editingId);
    await supabase
      .from("participants")
      .update({ name: editName })
      .eq("id", editingId);
    await supabase.from("picks").delete().eq("participant_id", editingId);
    await supabase
      .from("picks")
      .insert(
        editPicks.map((team_id) => ({ participant_id: editingId, team_id }))
      );
    setEditingId(null);
    await fetchParticipants();
    setSaving(null);
  };

  const toggleEditPick = (id: string) => {
    if (editPicks.includes(id)) setEditPicks(editPicks.filter((p) => p !== id));
    else if (editPicks.length < 7) setEditPicks([...editPicks, id]);
  };

  const addWin = async (team: Team) => {
    setSaving(team.id);
    await supabase
      .from("teams")
      .update({ wins: team.wins + 1 })
      .eq("id", team.id);
    setTeams(
      teams.map((t) => (t.id === team.id ? { ...t, wins: t.wins + 1 } : t))
    );
    setSaving(null);
  };

  const eliminate = async (team: Team) => {
    setSaving(team.id);
    await supabase.from("teams").update({ alive: false }).eq("id", team.id);
    setTeams(teams.map((t) => (t.id === team.id ? { ...t, alive: false } : t)));
    setSaving(null);
  };

  const restore = async (team: Team) => {
    setSaving(team.id);
    await supabase.from("teams").update({ alive: true }).eq("id", team.id);
    setTeams(teams.map((t) => (t.id === team.id ? { ...t, alive: true } : t)));
    setSaving(null);
  };

  const toggleFinalFour = async (team: Team) => {
    setSaving(team.id);
    await supabase
      .from("teams")
      .update({ final_four: !team.final_four })
      .eq("id", team.id);
    setTeams(
      teams.map((t) =>
        t.id === team.id ? { ...t, final_four: !t.final_four } : t
      )
    );
    setSaving(null);
  };

  const getTeam = (pick: Pick): Team =>
    Array.isArray(pick.team) ? pick.team[0] : pick.team;

  const pending = participants.filter((p) => !p.confirmed);
  const confirmed = participants.filter((p) => p.confirmed);
  const regions = ["East", "West", "South", "Midwest"];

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
              Admin Login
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
        .admin-container { max-width: 750px; margin: 0 auto; padding: 1.5rem; }
        .tab-bar { display: flex; gap: 0; border-bottom: 2px solid #1e3a5f; margin-bottom: 1.5rem; }
        .tab-btn { padding: 0.75rem 1.5rem; font-family: 'Barlow Condensed', sans-serif; font-weight: 700; font-size: 1rem; text-transform: uppercase; letter-spacing: 0.05em; border: none; background: none; cursor: pointer; border-bottom: 3px solid transparent; margin-bottom: -2px; transition: all 0.2s; color: #475569; }
        .tab-btn.active { color: #f97316; border-bottom-color: #f97316; }
        .badge { background: #ef4444; color: white; font-size: 0.7rem; padding: 0.15rem 0.4rem; border-radius: 10px; margin-left: 0.4rem; }
        .section-label { font-family: 'Barlow Condensed', sans-serif; font-size: 0.8rem; letter-spacing: 0.15em; text-transform: uppercase; margin-bottom: 1rem; }
        .section-label.pending { color: #f97316; }
        .section-label.confirmed { color: #22c55e; }
        .participant-card { border-radius: 10px; padding: 1rem 1.25rem; margin-bottom: 0.75rem; }
        .participant-card.pending { border: 1px solid #f97316; background: #111f35; }
        .participant-card.confirmed { border: 1px solid #22c55e; background: #111f35; }
        .card-header { display: flex; justify-content: space-between; align-items: center; margin-bottom: 0.75rem; flex-wrap: wrap; gap: 0.5rem; }
        .card-name { font-family: 'Barlow Condensed', sans-serif; font-size: 1.2rem; font-weight: 700; color: white; text-transform: uppercase; }
        .card-actions { display: flex; gap: 0.4rem; align-items: center; flex-wrap: wrap; }
        .btn-edit { font-size: 0.75rem; background: #1e3a5f; color: #94a3b8; padding: 0.3rem 0.75rem; border: 1px solid #2d5a8e; border-radius: 6px; cursor: pointer; font-family: 'Barlow', sans-serif; transition: background 0.2s; }
        .btn-edit:hover { background: #2d5a8e; }
        .btn-confirm { font-size: 0.75rem; background: #16a34a; color: white; padding: 0.3rem 0.75rem; border: none; border-radius: 6px; cursor: pointer; font-family: 'Barlow', sans-serif; font-weight: 600; }
        .btn-confirm:hover { background: #15803d; }
        .btn-unconfirm { font-size: 0.75rem; background: #ea580c; color: white; padding: 0.3rem 0.75rem; border: none; border-radius: 6px; cursor: pointer; font-family: 'Barlow', sans-serif; }
        .btn-delete { font-size: 0.75rem; background: #dc2626; color: white; padding: 0.3rem 0.75rem; border: none; border-radius: 6px; cursor: pointer; font-family: 'Barlow', sans-serif; }
        .btn-sure { font-size: 0.75rem; background: #dc2626; color: white; padding: 0.3rem 0.6rem; border: none; border-radius: 6px; cursor: pointer; font-family: 'Barlow', sans-serif; }
        .btn-no { font-size: 0.75rem; background: #334155; color: #94a3b8; padding: 0.3rem 0.6rem; border: none; border-radius: 6px; cursor: pointer; font-family: 'Barlow', sans-serif; }
        .picks-list { display: flex; flex-wrap: wrap; gap: 0.4rem; }
        .pick-pill { font-size: 0.75rem; background: #1e3a5f; border: 1px solid #2d5a8e; padding: 0.2rem 0.6rem; border-radius: 20px; color: #cbd5e1; }
        .team-row { display: flex; align-items: center; justify-content: space-between; padding: 0.75rem 1rem; background: #111f35; border: 1px solid #1e3a5f; border-radius: 8px; margin-bottom: 0.5rem; }
        .team-row.eliminated { opacity: 0.4; }
        .team-row.final-four { border-color: #f97316; background: #1a2a40; }
        .team-info { display: flex; align-items: center; gap: 0.75rem; }
        .team-name { font-weight: 600; color: white; font-size: 0.9rem; }
        .team-wins { color: #64748b; font-size: 0.85rem; }
        .tag { font-size: 0.65rem; padding: 0.15rem 0.5rem; border-radius: 4px; }
        .tag-ff { background: rgba(249,115,22,0.2); color: #f97316; border: 1px solid rgba(249,115,22,0.3); }
        .tag-elim { background: rgba(100,116,139,0.2); color: #64748b; border: 1px solid rgba(100,116,139,0.3); }
        .team-btns { display: flex; gap: 0.4rem; }
        .btn-win { font-size: 0.7rem; background: #16a34a; color: white; padding: 0.25rem 0.6rem; border: none; border-radius: 5px; cursor: pointer; }
        .btn-win:disabled { opacity: 0.4; cursor: not-allowed; }
        .btn-f4 { font-size: 0.7rem; background: rgba(249,115,22,0.2); color: #f97316; border: 1px solid rgba(249,115,22,0.3); padding: 0.25rem 0.6rem; border-radius: 5px; cursor: pointer; }
        .btn-f4.active { background: #f97316; color: white; }
        .btn-elim { font-size: 0.7rem; background: #dc2626; color: white; padding: 0.25rem 0.6rem; border: none; border-radius: 5px; cursor: pointer; }
        .btn-restore { font-size: 0.7rem; background: #475569; color: white; padding: 0.25rem 0.6rem; border: none; border-radius: 5px; cursor: pointer; }
        .region-label { font-family: 'Barlow Condensed', sans-serif; font-size: 0.8rem; letter-spacing: 0.15em; text-transform: uppercase; color: #f97316; margin-bottom: 0.75rem; margin-top: 1.5rem; padding-bottom: 0.5rem; border-bottom: 1px solid #1e3a5f; }
        .edit-input { background: #0a1628; border: 1px solid #f97316; border-radius: 6px; padding: 0.5rem 0.75rem; color: white; font-family: 'Barlow', sans-serif; font-size: 1rem; width: 100%; box-sizing: border-box; margin-bottom: 1rem; outline: none; }
        .edit-team-btn { text-align: left; font-size: 0.75rem; padding: 0.3rem 0.6rem; border-radius: 5px; cursor: pointer; border: 1px solid #1e3a5f; background: #0a1628; color: #94a3b8; font-family: 'Barlow', sans-serif; transition: all 0.15s; }
        .edit-team-btn.selected { background: #f97316; border-color: #f97316; color: white; }
        .empty { text-align: center; color: #475569; padding: 3rem 0; }
      `}</style>
      <div className="admin-app">
        <div className="admin-hero">
          <div className="admin-title">
            Admin <span>Panel</span>
          </div>
          <div
            style={{
              color: "#64748b",
              fontSize: "0.9rem",
              marginTop: "0.25rem",
            }}
          >
            Manage picks and update results
          </div>
        </div>

        <div className="admin-container">
          <div className="tab-bar">
            <button
              onClick={() => setTab("pending")}
              className={`tab-btn ${tab === "pending" ? "active" : ""}`}
            >
              Submissions
              {pending.length > 0 && (
                <span className="badge">{pending.length}</span>
              )}
            </button>
            <button
              onClick={() => setTab("teams")}
              className={`tab-btn ${tab === "teams" ? "active" : ""}`}
            >
              Teams
            </button>
          </div>

          {tab === "pending" && (
            <div>
              {pending.length === 0 && confirmed.length === 0 && (
                <div className="empty">No submissions yet.</div>
              )}

              {pending.length > 0 && (
                <div style={{ marginBottom: "2rem" }}>
                  <div className="section-label pending">
                    ⏳ Pending ({pending.length})
                  </div>
                  {pending.map((p) => (
                    <div key={p.id} className="participant-card pending">
                      {editingId === p.id ? (
                        <div>
                          <input
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="edit-input"
                          />
                          <div
                            style={{
                              fontSize: "0.8rem",
                              color: "#94a3b8",
                              marginBottom: "0.75rem",
                            }}
                          >
                            {editPicks.length}/7 selected
                          </div>
                          {regions.map((region) => (
                            <div
                              key={region}
                              style={{ marginBottom: "0.75rem" }}
                            >
                              <div
                                style={{
                                  fontSize: "0.7rem",
                                  color: "#f97316",
                                  textTransform: "uppercase",
                                  letterSpacing: "0.1em",
                                  marginBottom: "0.4rem",
                                }}
                              >
                                {region}
                              </div>
                              <div
                                style={{
                                  display: "grid",
                                  gridTemplateColumns: "1fr 1fr",
                                  gap: "0.3rem",
                                }}
                              >
                                {teams
                                  .filter((t) => t.region === region)
                                  .map((team) => (
                                    <button
                                      key={team.id}
                                      onClick={() => toggleEditPick(team.id)}
                                      className={`edit-team-btn ${
                                        editPicks.includes(team.id)
                                          ? "selected"
                                          : ""
                                      }`}
                                    >
                                      #{team.seed} {team.name}
                                    </button>
                                  ))}
                              </div>
                            </div>
                          ))}
                          <div
                            style={{
                              display: "flex",
                              gap: "0.5rem",
                              marginTop: "0.75rem",
                            }}
                          >
                            <button
                              onClick={saveEdit}
                              disabled={saving === p.id}
                              className="btn-confirm"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="btn-no"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <div className="card-header">
                            <div className="card-name">{p.name}</div>
                            <div className="card-actions">
                              <button
                                onClick={() => startEdit(p)}
                                className="btn-edit"
                              >
                                Edit
                              </button>
                              <button
                                onClick={() => confirmParticipant(p)}
                                disabled={saving === p.id}
                                className="btn-confirm"
                              >
                                ✓ Confirm & Pay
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
                      )}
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
                    <div key={p.id} className="participant-card confirmed">
                      {editingId === p.id ? (
                        <div>
                          <input
                            value={editName}
                            onChange={(e) => setEditName(e.target.value)}
                            className="edit-input"
                          />
                          <div
                            style={{
                              fontSize: "0.8rem",
                              color: "#94a3b8",
                              marginBottom: "0.75rem",
                            }}
                          >
                            {editPicks.length}/7 selected
                          </div>
                          {regions.map((region) => (
                            <div
                              key={region}
                              style={{ marginBottom: "0.75rem" }}
                            >
                              <div
                                style={{
                                  fontSize: "0.7rem",
                                  color: "#f97316",
                                  textTransform: "uppercase",
                                  letterSpacing: "0.1em",
                                  marginBottom: "0.4rem",
                                }}
                              >
                                {region}
                              </div>
                              <div
                                style={{
                                  display: "grid",
                                  gridTemplateColumns: "1fr 1fr",
                                  gap: "0.3rem",
                                }}
                              >
                                {teams
                                  .filter((t) => t.region === region)
                                  .map((team) => (
                                    <button
                                      key={team.id}
                                      onClick={() => toggleEditPick(team.id)}
                                      className={`edit-team-btn ${
                                        editPicks.includes(team.id)
                                          ? "selected"
                                          : ""
                                      }`}
                                    >
                                      #{team.seed} {team.name}
                                    </button>
                                  ))}
                              </div>
                            </div>
                          ))}
                          <div
                            style={{
                              display: "flex",
                              gap: "0.5rem",
                              marginTop: "0.75rem",
                            }}
                          >
                            <button
                              onClick={saveEdit}
                              disabled={saving === p.id}
                              className="btn-confirm"
                            >
                              Save
                            </button>
                            <button
                              onClick={() => setEditingId(null)}
                              className="btn-no"
                            >
                              Cancel
                            </button>
                          </div>
                        </div>
                      ) : (
                        <div>
                          <div className="card-header">
                            <div className="card-name">{p.name}</div>
                            <div className="card-actions">
                              <button
                                onClick={() => startEdit(p)}
                                className="btn-edit"
                              >
                                Edit
                              </button>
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
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "teams" && (
            <div>
              {regions.map((region) => (
                <div key={region}>
                  <div className="region-label">{region} Region</div>
                  {teams
                    .filter((t) => t.region === region)
                    .map((team) => (
                      <div
                        key={team.id}
                        className={`team-row ${
                          !team.alive
                            ? "eliminated"
                            : team.final_four
                            ? "final-four"
                            : ""
                        }`}
                      >
                        <div className="team-info">
                          <span className="team-name">
                            #{team.seed} {team.name}
                          </span>
                          <span className="team-wins">{team.wins}W</span>
                          {team.final_four && (
                            <span className="tag tag-ff">F4</span>
                          )}
                          {!team.alive && (
                            <span className="tag tag-elim">Out</span>
                          )}
                        </div>
                        <div className="team-btns">
                          <button
                            onClick={() => addWin(team)}
                            disabled={!team.alive || saving === team.id}
                            className="btn-win"
                          >
                            +Win
                          </button>
                          <button
                            onClick={() => toggleFinalFour(team)}
                            disabled={saving === team.id}
                            className={`btn-f4 ${
                              team.final_four ? "active" : ""
                            }`}
                          >
                            F4
                          </button>
                          {team.alive ? (
                            <button
                              onClick={() => eliminate(team)}
                              disabled={saving === team.id}
                              className="btn-elim"
                            >
                              Eliminate
                            </button>
                          ) : (
                            <button
                              onClick={() => restore(team)}
                              disabled={saving === team.id}
                              className="btn-restore"
                            >
                              Restore
                            </button>
                          )}
                        </div>
                      </div>
                    ))}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
}
