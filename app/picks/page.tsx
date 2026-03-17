"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { supabase } from "../lib/supabase";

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
      .then(({ data }) => {
        setTeams(data || []);
      });
  }, []);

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

  if (submitted)
    return (
      <main className="max-w-xl mx-auto p-6 text-center">
        <h1 className="text-3xl font-bold mb-2">🎉 Picks Submitted!</h1>
        <p className="text-gray-600 mb-6">Good luck, {name}!</p>
        <div className="text-left border rounded-lg p-4 mb-4">
          <h2 className="font-semibold mb-3 text-center">Your 7 Teams</h2>
          <div className="space-y-2">
            {teams
              .filter((t) => selected.includes(t.id))
              .sort((a, b) => a.seed - b.seed)
              .map((team) => (
                <div
                  key={team.id}
                  className="flex items-center justify-between px-3 py-2 bg-gray-50 rounded-lg border"
                >
                  <span>
                    <span className="font-bold text-gray-400">
                      #{team.seed}
                    </span>{" "}
                    {team.name}
                  </span>
                  <span className="text-xs text-gray-400">{team.region}</span>
                </div>
              ))}
          </div>
        </div>
        <p className="text-sm text-gray-400 mb-6">
          Your picks are pending until payment is confirmed.
        </p>
        <Link
          href="/"
          className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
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
        Pick 7 teams. Points = seed × wins.
      </p>

      {/* Rules collapsible */}
      <div className="mb-4 border rounded-lg overflow-hidden">
        <button
          onClick={() => setRulesOpen(!rulesOpen)}
          className="w-full flex justify-between items-center px-4 py-3 bg-gray-50 hover:bg-gray-100 font-semibold text-left"
        >
          <span>📋 Rules</span>
          <span className="text-gray-400">{rulesOpen ? "▲" : "▼"}</span>
        </button>
        {rulesOpen && (
          <div className="px-4 py-4 text-sm text-gray-700 space-y-3 border-t">
            <p>
              Pick <strong>7 teams</strong> from the tournament field.
            </p>
            <p>
              For every win, you earn points equal to the team&apos;s{" "}
              <strong>seed number</strong>. A 12-seed win = 12 points!
            </p>
            <p>
              At least{" "}
              <strong>one of your 7 teams must make the Final Four</strong> or
              you&apos;re disqualified.
            </p>
            <p>
              The person with the <strong>most points</strong> at the end wins.
            </p>
            <p>For entry send $70 to @jrein44 on venmo.</p>
            <Link href="/rules" className="text-blue-600 hover:underline">
              Full rules →
            </Link>
          </div>
        )}
      </div>

      {/* Bracket preview collapsible */}
      <div className="mb-6 border rounded-lg overflow-hidden">
        <button
          onClick={() => setBracketOpen(!bracketOpen)}
          className="w-full flex justify-between items-center px-4 py-3 bg-gray-50 hover:bg-gray-100 font-semibold text-left"
        >
          <span>🗂️ Bracket Preview</span>
          <span className="text-gray-400">{bracketOpen ? "▲" : "▼"}</span>
        </button>
        {bracketOpen && (
          <div className="border-t">
            {regions.map((region) => (
              <div key={region} className="border-b last:border-b-0">
                <button
                  onClick={() =>
                    setOpenRegion(openRegion === region ? null : region)
                  }
                  className="w-full flex justify-between items-center px-4 py-2 hover:bg-gray-50 text-left"
                >
                  <span className="font-semibold text-sm">{region} Region</span>
                  <span className="text-gray-400 text-xs">
                    {openRegion === region ? "▲" : "▼"}
                  </span>
                </button>
                {openRegion === region && (
                  <div className="px-4 pb-3 space-y-1">
                    {MATCHUPS[region].map(([s1, s2], i) => {
                      const topTeams = getTeamBySeeds(region, s1);
                      const botTeams = getTeamBySeeds(region, s2);
                      return (
                        <div
                          key={i}
                          className="flex items-center text-sm py-1 border-b last:border-b-0"
                        >
                          <div className="flex-1">
                            {topTeams.map((t) => (
                              <span
                                key={t.id}
                                className={`mr-1 ${
                                  t.play_in ? "text-orange-600" : ""
                                }`}
                              >
                                <span className="font-bold text-gray-400">
                                  ({t.seed})
                                </span>{" "}
                                {t.name}
                                {t.play_in ? "*" : ""}
                              </span>
                            ))}
                          </div>
                          <span className="text-gray-300 mx-2">vs</span>
                          <div className="flex-1 text-right">
                            {botTeams.map((t) => (
                              <span
                                key={t.id}
                                className={`ml-1 ${
                                  t.play_in ? "text-orange-600" : ""
                                }`}
                              >
                                {t.name}
                                {t.play_in ? "*" : ""}{" "}
                                <span className="font-bold text-gray-400">
                                  ({t.seed})
                                </span>
                              </span>
                            ))}
                          </div>
                        </div>
                      );
                    })}
                    <p className="text-xs text-orange-500 mt-1">
                      * play-in team
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Name input */}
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
