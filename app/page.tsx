import { supabase } from "./lib/supabase";

export const revalidate = 0;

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
    .select(`id, name, picks(team:teams(name, seed, wins, alive, final_four))`)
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

  const medals = ["🥇", "🥈", "🥉"];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;900&family=Barlow:wght@400;500;600&display=swap');
        body { background: #0a1628; margin: 0; }
        .app { font-family: 'Barlow', sans-serif; min-height: 100vh; background: #0a1628; color: white; }
        .hero { background: linear-gradient(135deg, #0a1628 0%, #0d2040 50%, #0a1628 100%); border-bottom: 3px solid #f97316; padding: 2.5rem 1.5rem 2rem; text-align: center; position: relative; overflow: hidden; }
        .hero::before { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 0%, rgba(249,115,22,0.15) 0%, transparent 70%); }
        .hero-eyebrow { font-family: 'Barlow Condensed', sans-serif; font-size: 0.85rem; letter-spacing: 0.2em; text-transform: uppercase; color: #f97316; margin-bottom: 0.5rem; position: relative; }
        .hero-title { font-family: 'Barlow Condensed', sans-serif; font-size: clamp(3rem, 8vw, 5rem); font-weight: 900; text-transform: uppercase; line-height: 0.9; letter-spacing: -0.02em; position: relative; }
        .hero-title span { color: #f97316; }
        .hero-sub { color: #cbd5e1; margin-top: 0.75rem; font-size: 0.95rem; position: relative; }
        .alert-banner { background: linear-gradient(90deg, #1e3a5f, #1e4a6f); border: 1px solid #3b82f6; border-radius: 10px; padding: 1rem 1.5rem; text-align: center; color: #93c5fd; font-size: 0.95rem; margin: 1.5rem auto; max-width: 600px; }
        .container { max-width: 700px; margin: 0 auto; padding: 2rem 1.5rem; }
        .section-label { font-family: 'Barlow Condensed', sans-serif; font-size: 0.8rem; letter-spacing: 0.15em; text-transform: uppercase; color: #f97316; margin-bottom: 1rem; }
        .entry { background: #111f35; border: 1px solid #1e3a5f; border-radius: 12px; padding: 1.25rem 1.5rem; margin-bottom: 0.75rem; transition: border-color 0.2s; }
        .entry:hover { border-color: #2d5a8e; }
        .entry.top { border-color: #f97316; background: linear-gradient(135deg, #1a2a40, #111f35); }
        .entry-header { display: flex; align-items: center; justify-content: space-between; margin-bottom: 0.75rem; }
        .entry-rank { font-family: 'Barlow Condensed', sans-serif; font-size: 1.1rem; font-weight: 700; color: #475569; min-width: 2rem; }
        .entry-name { font-family: 'Barlow Condensed', sans-serif; font-size: 1.4rem; font-weight: 700; text-transform: uppercase; letter-spacing: 0.02em; flex: 1; margin-left: 0.5rem; }
        .entry-points { font-family: 'Barlow Condensed', sans-serif; font-size: 1.8rem; font-weight: 900; color: #f97316; }
        .entry-pts-label { font-size: 0.7rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.1em; text-align: right; line-height: 1; }
        .no-ff { font-size: 0.7rem; background: rgba(239,68,68,0.15); color: #f87171; padding: 0.2rem 0.5rem; border-radius: 4px; border: 1px solid rgba(239,68,68,0.3); margin-left: 0.5rem; }
        .teams { display: flex; flex-wrap: wrap; gap: 0.4rem; }
        .team-pill { font-size: 0.75rem; padding: 0.25rem 0.6rem; border-radius: 20px; border: 1px solid; font-weight: 500; }
        .team-alive { background: rgba(34,197,94,0.1); color: #86efac; border-color: rgba(34,197,94,0.25); }
        .team-unplayed { background: rgba(100,116,139,0.1); color: #94a3b8; border-color: rgba(100,116,139,0.2); }
        .team-ff { background: rgba(249,115,22,0.15); color: #fdba74; border-color: rgba(249,115,22,0.4); }
        .team-dead { background: rgba(100,116,139,0.1); color: #475569; border-color: rgba(100,116,139,0.2); text-decoration: line-through; }
        .empty { text-align: center; color: #475569; padding: 4rem 0; font-size: 1rem; }
        .nav-links { display: flex; justify-content: center; gap: 1rem; margin-top: 2.5rem; padding-top: 2rem; border-top: 1px solid #1e3a5f; }
        .btn-primary { background: #f97316; color: white; font-family: 'Barlow Condensed', sans-serif; font-weight: 700; font-size: 1rem; letter-spacing: 0.05em; text-transform: uppercase; padding: 0.7rem 2rem; border-radius: 8px; text-decoration: none; transition: background 0.2s; }
        .btn-primary:hover { background: #ea6c0a; }
        .btn-ghost { color: #64748b; font-size: 0.85rem; text-decoration: none; padding: 0.7rem 1rem; transition: color 0.2s; }
        .btn-ghost:hover { color: #94a3b8; }
        .rank-medal { font-size: 1.3rem; }
      `}</style>
      <div className="app">
        <div className="hero">
          <div className="hero-eyebrow">March Madness 2026</div>
          <div className="hero-title">
            Pick <span>7</span>
          </div>
          <div className="hero-sub">
            Seed × Wins = Points · Final Four Required
          </div>
        </div>

        <div className="container">
          {!gamesStarted && (
            <div className="alert-banner">
              🗓️ Picks open until March 19 at 12:15 PM ET — scores reveal at
              tip-off! Enter picks below!
            </div>
          )}

          {scored.length === 0 ? (
            <div className="empty">No confirmed picks yet.</div>
          ) : (
            <>
              <div className="section-label">Standings</div>
              {scored.map((p, i) => (
                <div
                  key={p.id}
                  className={`entry ${i === 0 && gamesStarted ? "top" : ""}`}
                >
                  <div className="entry-header">
                    <div className="entry-rank">
                      {i < 3 && gamesStarted ? (
                        <span className="rank-medal">{medals[i]}</span>
                      ) : (
                        `#${i + 1}`
                      )}
                    </div>
                    <div className="entry-name">
                      {p.name}
                      {gamesStarted && !p.hasFinalFour && (
                        <span className="no-ff">No F4 ⚠</span>
                      )}
                    </div>
                    {gamesStarted && (
                      <div style={{ textAlign: "right" }}>
                        <div className="entry-points">{p.points}</div>
                        <div className="entry-pts-label">pts</div>
                      </div>
                    )}
                  </div>
                  {gamesStarted && p.picks && p.picks.length > 0 && (
                    <div className="teams">
                      {p.picks.map((pick: Pick, j: number) => {
                        const team = Array.isArray(pick.team)
                          ? pick.team[0]
                          : pick.team;
                        return (
                          <span
                            key={j}
                            className={`team-pill ${
                              !team.alive
                                ? "team-dead"
                                : team.final_four
                                ? "team-ff"
                                : team.wins > 0
                                ? "team-alive"
                                : "team-unplayed"
                            }`}
                          >
                            ({team.seed}) {team.name}
                            {team.wins > 0 ? ` · ${team.wins}W` : ""}
                          </span>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </>
          )}

          <div className="nav-links">
            <a href="/picks" className="btn-primary">
              Submit Picks
            </a>
            <a href="/rules" className="btn-ghost">
              Rules
            </a>
            <a href="/stats" className="btn-ghost">
              Stats
            </a>
            <a href="/admin" className="btn-ghost">
              Admin
            </a>
          </div>
        </div>
      </div>
    </>
  );
}
