import { supabase } from "./lib/supabase";

interface Team {
  name: string;
  seed: number;
  wins: number;
  alive: boolean;
  final_four: boolean;
}

interface Pick {
  team: Team | Team[];
}

interface Participant {
  id: string;
  name: string;
  picks?: Pick[];
}

const GAMES_START = new Date("2026-03-19T12:00:00-04:00");

export default async function Leaderboard() {
  const gamesStarted = new Date() >= GAMES_START;

  const { data: participants } = await supabase
    .from("participants")
    .select(
      `
      id,
      name,
      picks (
        team:teams (
          name,
          seed,
          wins,
          alive,
          final_four
        )
      )
    `
    )
    .eq("confirmed", true);

  const scored = (participants || [])
    .map((p: Participant) => {
      const picks = p.picks || [];
      const points = picks.reduce((sum: number, pick: Pick) => {
        const team = Array.isArray(pick.team) ? pick.team[0] : pick.team;
        return sum + team.seed * team.wins;
      }, 0);
      const hasFinalFour = picks.some((pick: Pick) => {
        const team = Array.isArray(pick.team) ? pick.team[0] : pick.team;
        return team.final_four;
      });
      return { ...p, picks, points, hasFinalFour };
    })
    .sort((a, b) => b.points - a.points);

  return (
    <main className="max-w-3xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-1 text-center">
        🏀 Pick 7 Leaderboard
      </h1>
      <p className="text-center text-gray-500 mb-8">March Madness 2026</p>

      {!gamesStarted && (
        <div className="text-center bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
          <p className="text-blue-700 font-semibold">
            🗓️ Games start March 19 — picks will be revealed then!
          </p>
        </div>
      )}

      {scored.length === 0 ? (
        <p className="text-center text-gray-400 mt-20">
          No picks confirmed yet.
        </p>
      ) : (
        <div className="space-y-4">
          {scored.map((p, i) => (
            <div key={p.id} className="border rounded-lg p-4 shadow-sm">
              <div className="flex justify-between items-center mb-2">
                <div className="flex items-center gap-2">
                  <span className="text-xl font-bold text-gray-400">
                    #{i + 1}
                  </span>
                  <span className="text-lg font-semibold">{p.name}</span>
                  {gamesStarted && !p.hasFinalFour && (
                    <span className="text-xs bg-red-100 text-red-600 px-2 py-0.5 rounded-full">
                      No Final Four ⚠️
                    </span>
                  )}
                </div>
                {gamesStarted && (
                  <span className="text-2xl font-bold">{p.points} pts</span>
                )}
              </div>
              {gamesStarted && p.picks.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {p.picks.map((pick: Pick, j: number) => {
                    const team = Array.isArray(pick.team)
                      ? pick.team[0]
                      : pick.team;
                    return (
                      <span
                        key={j}
                        className={`text-sm px-2 py-1 rounded-full border ${
                          !team.alive
                            ? "bg-gray-100 text-gray-400 line-through"
                            : team.final_four
                            ? "bg-yellow-100 text-yellow-800 border-yellow-300"
                            : "bg-green-50 text-green-800 border-green-200"
                        }`}
                      >
                        ({team.seed}) {team.name}
                      </span>
                    );
                  })}
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      <div className="mt-10 text-center space-x-4">
        <a
          href="/picks"
          className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
        >
          Submit Picks
        </a>
        <a
          href="/rules"
          className="inline-block text-gray-500 text-sm hover:text-gray-700"
        >
          Rules
        </a>
        <a
          href="/admin"
          className="inline-block text-gray-400 text-sm hover:text-gray-600"
        >
          Admin
        </a>
      </div>
    </main>
  );
}
