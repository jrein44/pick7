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
      <main className="max-w-sm mx-auto p-6 mt-20 text-center">
        <h1 className="text-2xl font-bold mb-6">🔒 Admin Login</h1>
        <input
          type="password"
          value={pw}
          onChange={(e) => setPw(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && login()}
          placeholder="Enter password"
          className="border rounded-lg px-4 py-2 w-full mb-3"
        />
        {pwError && <p className="text-red-500 text-sm mb-3">{pwError}</p>}
        <button
          onClick={login}
          className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700"
        >
          Login
        </button>
      </main>
    );

  return (
    <main className="max-w-3xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-1 text-center">⚙️ Admin Panel</h1>
      <p className="text-center text-gray-500 mb-6">
        Manage picks and update results
      </p>

      <div className="flex gap-2 mb-8 border-b">
        <button
          onClick={() => setTab("pending")}
          className={`px-4 py-2 font-semibold border-b-2 transition-colors ${
            tab === "pending"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-gray-500"
          }`}
        >
          Submissions{" "}
          {pending.length > 0 && (
            <span className="ml-1 bg-red-500 text-white text-xs px-1.5 py-0.5 rounded-full">
              {pending.length}
            </span>
          )}
        </button>
        <button
          onClick={() => setTab("teams")}
          className={`px-4 py-2 font-semibold border-b-2 transition-colors ${
            tab === "teams"
              ? "border-blue-600 text-blue-600"
              : "border-transparent text-gray-500"
          }`}
        >
          Teams
        </button>
      </div>

      {tab === "pending" && (
        <div>
          {pending.length === 0 && confirmed.length === 0 && (
            <p className="text-center text-gray-400">No submissions yet.</p>
          )}

          {pending.length > 0 && (
            <div className="mb-8">
              <h2 className="text-lg font-bold mb-3 text-orange-600">
                ⏳ Pending ({pending.length})
              </h2>
              <div className="space-y-4">
                {pending.map((p) => (
                  <div
                    key={p.id}
                    className="border border-orange-200 rounded-lg p-4 bg-orange-50"
                  >
                    {editingId === p.id ? (
                      <div>
                        <input
                          value={editName}
                          onChange={(e) => setEditName(e.target.value)}
                          className="border rounded px-3 py-1 mb-3 w-full font-semibold"
                        />
                        <p className="text-sm font-medium mb-2">
                          {editPicks.length}/7 selected
                        </p>
                        {regions.map((region) => (
                          <div key={region} className="mb-3">
                            <p className="text-xs font-bold text-gray-500 mb-1">
                              {region}
                            </p>
                            <div className="grid grid-cols-2 gap-1">
                              {teams
                                .filter((t) => t.region === region)
                                .map((team) => (
                                  <button
                                    key={team.id}
                                    onClick={() => toggleEditPick(team.id)}
                                    className={`text-left text-xs px-2 py-1 rounded border ${
                                      editPicks.includes(team.id)
                                        ? "bg-blue-600 text-white border-blue-600"
                                        : "bg-white border-gray-200"
                                    }`}
                                  >
                                    #{team.seed} {team.name}
                                  </button>
                                ))}
                            </div>
                          </div>
                        ))}
                        <div className="flex gap-2 mt-3">
                          <button
                            onClick={saveEdit}
                            disabled={saving === p.id}
                            className="bg-blue-600 text-white px-4 py-1.5 rounded text-sm hover:bg-blue-700 disabled:opacity-50"
                          >
                            Save
                          </button>
                          <button
                            onClick={() => setEditingId(null)}
                            className="bg-gray-200 text-gray-700 px-4 py-1.5 rounded text-sm hover:bg-gray-300"
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div>
                        <div className="flex justify-between items-center mb-2">
                          <span className="font-semibold text-lg">
                            {p.name}
                          </span>
                          <div className="flex gap-2 items-center">
                            <button
                              onClick={() => startEdit(p)}
                              className="text-xs bg-gray-200 text-gray-700 px-3 py-1 rounded hover:bg-gray-300"
                            >
                              Edit
                            </button>
                            <button
                              onClick={() => confirmParticipant(p)}
                              disabled={saving === p.id}
                              className="text-xs bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 disabled:opacity-50"
                            >
                              ✓ Confirm & Pay
                            </button>
                            {pendingDelete === p.id ? (
                              <span className="flex gap-1">
                                <button
                                  onClick={() => deleteParticipant(p)}
                                  disabled={saving === p.id}
                                  className="text-xs bg-red-500 text-white px-2 py-1 rounded disabled:opacity-50"
                                >
                                  Sure?
                                </button>
                                <button
                                  onClick={() => setPendingDelete(null)}
                                  className="text-xs bg-gray-300 text-gray-700 px-2 py-1 rounded"
                                >
                                  No
                                </button>
                              </span>
                            ) : (
                              <button
                                onClick={() => setPendingDelete(p.id)}
                                className="text-xs bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {p.picks.map((pick, j) => {
                            const team = getTeam(pick);
                            return (
                              <span
                                key={j}
                                className="text-xs bg-white border px-2 py-0.5 rounded-full"
                              >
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
            </div>
          )}

          {confirmed.length > 0 && (
            <div>
              <h2 className="text-lg font-bold mb-3 text-green-600">
                ✅ Confirmed ({confirmed.length})
              </h2>
              <div className="space-y-3">
                {confirmed.map((p) => (
                  <div
                    key={p.id}
                    className="border border-green-200 rounded-lg p-4 bg-green-50"
                  >
                    <div className="flex justify-between items-center mb-2">
                      <span className="font-semibold">{p.name}</span>
                      <div className="flex gap-2">
                        <button
                          onClick={() => startEdit(p)}
                          className="text-xs bg-gray-200 text-gray-700 px-3 py-1 rounded hover:bg-gray-300"
                        >
                          Edit
                        </button>
                        <button
                          onClick={() => unconfirm(p)}
                          disabled={saving === p.id}
                          className="text-xs bg-orange-400 text-white px-3 py-1 rounded hover:bg-orange-500 disabled:opacity-50"
                        >
                          Unconfirm
                        </button>
                      </div>
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {p.picks.map((pick, j) => {
                        const team = getTeam(pick);
                        return (
                          <span
                            key={j}
                            className="text-xs bg-white border px-2 py-0.5 rounded-full"
                          >
                            (#{team.seed}) {team.name}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {tab === "teams" && (
        <div>
          {regions.map((region) => (
            <div key={region} className="mb-8">
              <h2 className="text-lg font-bold mb-3 border-b pb-1">
                {region} Region
              </h2>
              <div className="space-y-2">
                {teams
                  .filter((t) => t.region === region)
                  .map((team) => (
                    <div
                      key={team.id}
                      className={`flex items-center justify-between p-3 rounded-lg border ${
                        !team.alive
                          ? "opacity-40 bg-gray-50"
                          : team.final_four
                          ? "bg-yellow-50 border-yellow-300"
                          : "bg-white"
                      }`}
                    >
                      <div>
                        <span className="font-semibold">
                          #{team.seed} {team.name}
                        </span>
                        <span className="ml-3 text-sm text-gray-500">
                          {team.wins} win{team.wins !== 1 ? "s" : ""}
                        </span>
                        {team.final_four && (
                          <span className="ml-2 text-xs bg-yellow-200 text-yellow-800 px-2 py-0.5 rounded-full">
                            Final Four
                          </span>
                        )}
                        {!team.alive && (
                          <span className="ml-2 text-xs bg-gray-200 text-gray-600 px-2 py-0.5 rounded-full">
                            Eliminated
                          </span>
                        )}
                      </div>
                      <div className="flex gap-2">
                        <button
                          onClick={() => addWin(team)}
                          disabled={!team.alive || saving === team.id}
                          className="text-xs bg-green-600 text-white px-3 py-1 rounded hover:bg-green-700 disabled:opacity-40"
                        >
                          +Win
                        </button>
                        <button
                          onClick={() => toggleFinalFour(team)}
                          disabled={saving === team.id}
                          className={`text-xs px-3 py-1 rounded ${
                            team.final_four
                              ? "bg-yellow-400 hover:bg-yellow-500 text-yellow-900"
                              : "bg-yellow-100 hover:bg-yellow-200 text-yellow-800"
                          }`}
                        >
                          F4
                        </button>
                        {team.alive ? (
                          <button
                            onClick={() => eliminate(team)}
                            disabled={saving === team.id}
                            className="text-xs bg-red-500 text-white px-3 py-1 rounded hover:bg-red-600 disabled:opacity-40"
                          >
                            Eliminate
                          </button>
                        ) : (
                          <button
                            onClick={() => restore(team)}
                            disabled={saving === team.id}
                            className="text-xs bg-gray-400 text-white px-3 py-1 rounded hover:bg-gray-500"
                          >
                            Restore
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
