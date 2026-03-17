import Link from "next/link";
("use client");

import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

interface Team {
  id: string;
  name: string;
  seed: number;
  region: string;
  play_in: boolean;
}

export default function PicksPage() {
  const [teams, setTeams] = useState<Team[]>([]);
  const [name, setName] = useState("");
  const [selected, setSelected] = useState<string[]>([]);
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    supabase
      .from("teams")
      .select("*")
      .order("seed")
      .then(({ data }) => {
        setTeams(data || []);
      });
  }, []);

  const toggleTeam = (id: string) => {
    if (selected.includes(id)) {
      setSelected(selected.filter((s) => s !== id));
    } else if (selected.length < 7) {
      setSelected([...selected, id]);
    }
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

    const pickRows = selected.map((team_id) => ({
      participant_id: participant.id,
      team_id,
    }));

    const { error: pickErr } = await supabase.from("picks").insert(pickRows);

    if (pickErr) {
      setError("Error saving picks. Try again.");
      setLoading(false);
      return;
    }

    setSubmitted(true);
    setLoading(false);
  };

  if (submitted)
    return (
      <main className="max-w-xl mx-auto p-6 text-center">
        <h1 className="text-3xl font-bold mb-4">🎉 Picks Submitted!</h1>
        <p className="text-gray-600 mb-6">Good luck, {name}!</p>
        <Link
          href="/"
          className="bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
        >
          View Leaderboard
        </Link>
      </main>
    );

  const regions = ["East", "West", "South", "Midwest"];

  return (
    <main className="max-w-3xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-1 text-center">
        🏀 Submit Your Picks
      </h1>
      <p className="text-center text-gray-500 mb-6">
        Pick 7 teams. Points = seed × wins. You need a Final Four team to win!
      </p>

      <div className="mb-6">
        <label className="block text-sm font-medium mb-1">Your Name</label>
        <input
          type="text"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Enter your name"
          className="border rounded-lg px-4 py-2 w-full max-w-sm"
        />
      </div>

      <div className="mb-4 flex items-center justify-between">
        <span className="font-semibold">Select exactly 7 teams</span>
        <span
          className={`text-sm font-bold ${
            selected.length === 7 ? "text-green-600" : "text-gray-400"
          }`}
        >
          {selected.length}/7 selected
        </span>
      </div>

      {regions.map((region) => (
        <div key={region} className="mb-6">
          <h2 className="text-lg font-bold mb-2 border-b pb-1">
            {region} Region
          </h2>
          <div className="grid grid-cols-2 gap-2">
            {teams
              .filter((t) => t.region === region)
              .map((team) => (
                <button
                  key={team.id}
                  onClick={() => toggleTeam(team.id)}
                  className={`text-left px-3 py-2 rounded-lg border text-sm transition-colors ${
                    selected.includes(team.id)
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-white text-gray-800 border-gray-200 hover:border-blue-400"
                  }`}
                >
                  <span className="font-bold">#{team.seed}</span> {team.name}
                  {team.play_in && (
                    <span className="ml-1 text-xs opacity-70">(play-in)</span>
                  )}
                </button>
              ))}
          </div>
        </div>
      ))}

      {error && <p className="text-red-500 text-sm mb-4">{error}</p>}

      <button
        onClick={handleSubmit}
        disabled={loading}
        className="w-full bg-blue-600 text-white py-3 rounded-lg font-semibold hover:bg-blue-700 disabled:opacity-50"
      >
        {loading ? "Submitting..." : "Submit Picks"}
      </button>
    </main>
  );
}
