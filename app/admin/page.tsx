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

const PASSWORD = "pick7admin";

export default function AdminPage() {
  const [authed, setAuthed] = useState(false);
  const [pw, setPw] = useState("");
  const [pwError, setPwError] = useState("");
  const [teams, setTeams] = useState<Team[]>([]);
  const [saving, setSaving] = useState<string | null>(null);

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
      .then(({ data }) => {
        setTeams(data || []);
      });
  }, [authed]);

  const addWin = async (team: Team) => {
    setSaving(team.id);
    const { error } = await supabase
      .from("teams")
      .update({ wins: team.wins + 1 })
      .eq("id", team.id);
    if (!error)
      setTeams(
        teams.map((t) => (t.id === team.id ? { ...t, wins: t.wins + 1 } : t))
      );
    setSaving(null);
  };

  const eliminate = async (team: Team) => {
    setSaving(team.id);
    const { error } = await supabase
      .from("teams")
      .update({ alive: false })
      .eq("id", team.id);
    if (!error)
      setTeams(
        teams.map((t) => (t.id === team.id ? { ...t, alive: false } : t))
      );
    setSaving(null);
  };

  const toggleFinalFour = async (team: Team) => {
    setSaving(team.id);
    const { error } = await supabase
      .from("teams")
      .update({ final_four: !team.final_four })
      .eq("id", team.id);
    if (!error)
      setTeams(
        teams.map((t) =>
          t.id === team.id ? { ...t, final_four: !t.final_four } : t
        )
      );
    setSaving(null);
  };

  const restore = async (team: Team) => {
    setSaving(team.id);
    const { error } = await supabase
      .from("teams")
      .update({ alive: true })
      .eq("id", team.id);
    if (!error)
      setTeams(
        teams.map((t) => (t.id === team.id ? { ...t, alive: true } : t))
      );
    setSaving(null);
  };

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

  const regions = ["East", "West", "South", "Midwest"];

  return (
    <main className="max-w-3xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-1 text-center">⚙️ Admin Panel</h1>
      <p className="text-center text-gray-500 mb-8">
        Update wins, eliminations, and Final Four teams
      </p>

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
    </main>
  );
}
