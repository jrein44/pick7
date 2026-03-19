import { supabase } from "../lib/supabase";
import Link from "next/link";

export const revalidate = 0;

export default async function StatsPage() {
  const { data: picks } = await supabase
    .from("picks")
    .select(`team:teams(id, name, seed, region, alive, final_four, wins)`);

  const { data: participants } = await supabase
    .from("participants")
    .select("id, confirmed");

  interface PickRow {
    team: Record<string, unknown> | Record<string, unknown>[];
  }
  const allPicks = (picks || []).map((p: PickRow) =>
    Array.isArray(p.team) ? p.team[0] : p.team
  ) as {
    id: string;
    name: string;
    seed: number;
    region: string;
    alive: boolean;
    final_four: boolean;
  }[];

  // Team frequency
  const teamCounts: Record<
    string,
    {
      name: string;
      seed: number;
      region: string;
      alive: boolean;
      final_four: boolean;
      count: number;
    }
  > = {};
  allPicks.forEach((team) => {
    if (!team) return;
    if (!teamCounts[team.id])
      teamCounts[team.id] = {
        name: team.name,
        seed: team.seed,
        region: team.region,
        alive: team.alive,
        final_four: team.final_four,
        count: 0,
      };
    teamCounts[team.id].count++;
  });
  const teamList = Object.values(teamCounts).sort((a, b) => b.count - a.count);
  const maxCount = teamList[0]?.count || 1;

  // Seed distribution
  const seedCounts: Record<number, number> = {};
  allPicks.forEach((team) => {
    if (!team) return;
    seedCounts[team.seed] = (seedCounts[team.seed] || 0) + 1;
  });
  const maxSeedCount = Math.max(...Object.values(seedCounts), 1);

  // Fun stats
  const totalSubmissions = participants?.length || 0;
  const confirmed = participants?.filter((p) => p.confirmed).length || 0;
  const totalPicks = allPicks.length;
  const uniqueTeams = teamList.length;
  const avgSeed =
    totalPicks > 0
      ? (
          allPicks.reduce((sum, t) => sum + (t?.seed || 0), 0) / totalPicks
        ).toFixed(1)
      : "—";
  const mostPicked = teamList[0];
  const leastPicked = teamList.filter((t) => t.count > 0).slice(-1)[0];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@700;900&family=Barlow:wght@400;500;600&display=swap');
        body { background: #0a1628; margin: 0; }
        .stats-app { font-family: 'Barlow', sans-serif; min-height: 100vh; background: #0a1628; color: white; }
        .hero { background: linear-gradient(135deg, #0a1628 0%, #0d2040 50%, #0a1628 100%); border-bottom: 3px solid #f97316; padding: 2rem 1.5rem 1.5rem; text-align: center; position: relative; overflow: hidden; }
        .hero::before { content: ''; position: absolute; inset: 0; background: radial-gradient(ellipse at 50% 0%, rgba(249,115,22,0.12) 0%, transparent 70%); }
        .hero-title { font-family: 'Barlow Condensed', sans-serif; font-size: clamp(2rem, 6vw, 3.5rem); font-weight: 900; text-transform: uppercase; position: relative; }
        .hero-title span { color: #f97316; }
        .hero-sub { color: #94a3b8; font-size: 0.9rem; margin-top: 0.4rem; position: relative; }
        .container { max-width: 750px; margin: 0 auto; padding: 2rem 1.5rem; }
        .section-label { font-family: 'Barlow Condensed', sans-serif; font-size: 0.8rem; letter-spacing: 0.15em; text-transform: uppercase; color: #f97316; margin-bottom: 1rem; }
        .stat-cards { display: grid; grid-template-columns: repeat(auto-fit, minmax(140px, 1fr)); gap: 0.75rem; margin-bottom: 2.5rem; }
        .stat-card { background: #111f35; border: 1px solid #1e3a5f; border-radius: 10px; padding: 1rem; text-align: center; }
        .stat-value { font-family: 'Barlow Condensed', sans-serif; font-size: 2.2rem; font-weight: 900; color: #f97316; line-height: 1; }
        .stat-label { font-size: 0.75rem; color: #64748b; text-transform: uppercase; letter-spacing: 0.08em; margin-top: 0.35rem; }
        .chart-section { background: #111f35; border: 1px solid #1e3a5f; border-radius: 12px; padding: 1.5rem; margin-bottom: 1.5rem; }
        .bar-row { display: flex; align-items: center; gap: 0.75rem; margin-bottom: 0.6rem; }
        .bar-label { font-size: 0.82rem; color: #cbd5e1; min-width: 140px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
        .bar-label.dead { color: #475569; text-decoration: line-through; }
        .bar-wrap { flex: 1; background: #0a1628; border-radius: 4px; height: 22px; overflow: hidden; }
        .bar-fill { height: 100%; border-radius: 4px; display: flex; align-items: center; justify-content: flex-end; padding-right: 6px; transition: width 0.3s; }
        .bar-fill.alive { background: linear-gradient(90deg, #1e4a6f, #f97316); }
        .bar-fill.dead { background: #1e3a5f; }
        .bar-fill.ff { background: linear-gradient(90deg, #1e4a6f, #eab308); }
        .bar-count { font-size: 0.72rem; font-weight: 700; color: white; }
        .seed-grid { display: grid; grid-template-columns: repeat(8, 1fr); gap: 0.4rem; }
        .seed-col { display: flex; flex-direction: column; align-items: center; gap: 0.3rem; }
        .seed-bar-wrap { width: 100%; background: #0a1628; border-radius: 4px; height: 80px; display: flex; align-items: flex-end; }
        .seed-bar { width: 100%; border-radius: 4px 4px 0 0; background: linear-gradient(180deg, #f97316, #1e4a6f); min-height: 4px; }
        .seed-num { font-family: 'Barlow Condensed', sans-serif; font-size: 0.75rem; color: #64748b; font-weight: 700; }
        .seed-count { font-family: 'Barlow Condensed', sans-serif; font-size: 0.8rem; color: #f97316; font-weight: 700; }
        .nav-links { display: flex; justify-content: center; gap: 1rem; margin-top: 2.5rem; padding-top: 2rem; border-top: 1px solid #1e3a5f; }
        .btn-ghost { color: #64748b; font-size: 0.85rem; text-decoration: none; padding: 0.7rem 1rem; transition: color 0.2s; }
        .btn-ghost:hover { color: #94a3b8; }
        .btn-primary { background: #f97316; color: white; font-family: 'Barlow Condensed', sans-serif; font-weight: 700; font-size: 1rem; letter-spacing: 0.05em; text-transform: uppercase; padding: 0.7rem 2rem; border-radius: 8px; text-decoration: none; }
      `}</style>

      <div className="stats-app">
        <div className="hero">
          <div className="hero-title">
            Pool <span>Stats</span>
          </div>
          <div className="hero-sub">Pick frequency, seed trends, and more</div>
        </div>

        <div className="container">
          {/* Quick stats */}
          <div className="section-label" style={{ marginBottom: "0.75rem" }}>
            Overview
          </div>
          <div className="stat-cards">
            <div className="stat-card">
              <div className="stat-value">{totalSubmissions}</div>
              <div className="stat-label">Total Entries</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{confirmed}</div>
              <div className="stat-label">Confirmed</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{uniqueTeams}</div>
              <div className="stat-label">Teams Picked</div>
            </div>
            <div className="stat-card">
              <div className="stat-value">{avgSeed}</div>
              <div className="stat-label">Avg Seed</div>
            </div>
          </div>

          {mostPicked && (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "1fr 1fr",
                gap: "0.75rem",
                marginBottom: "2.5rem",
              }}
            >
              <div className="stat-card">
                <div
                  style={{
                    fontSize: "0.7rem",
                    color: "#64748b",
                    textTransform: "uppercase",
                    letterSpacing: "0.08em",
                    marginBottom: "0.4rem",
                  }}
                >
                  Most Picked
                </div>
                <div
                  style={{
                    fontFamily: "Barlow Condensed, sans-serif",
                    fontSize: "1.3rem",
                    fontWeight: 900,
                    color: "white",
                  }}
                >
                  {mostPicked.name}
                </div>
                <div style={{ fontSize: "0.8rem", color: "#f97316" }}>
                  {mostPicked.count} picks · #{mostPicked.seed} seed
                </div>
              </div>
              {leastPicked && (
                <div className="stat-card">
                  <div
                    style={{
                      fontSize: "0.7rem",
                      color: "#64748b",
                      textTransform: "uppercase",
                      letterSpacing: "0.08em",
                      marginBottom: "0.4rem",
                    }}
                  >
                    Least Picked
                  </div>
                  <div
                    style={{
                      fontFamily: "Barlow Condensed, sans-serif",
                      fontSize: "1.3rem",
                      fontWeight: 900,
                      color: "white",
                    }}
                  >
                    {leastPicked.name}
                  </div>
                  <div style={{ fontSize: "0.8rem", color: "#94a3b8" }}>
                    {leastPicked.count} pick · #{leastPicked.seed} seed
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Most picked teams */}
          <div className="chart-section">
            <div className="section-label">Most Picked Teams</div>
            {teamList.slice(0, 20).map((team) => (
              <div key={team.name} className="bar-row">
                <div className={`bar-label ${!team.alive ? "dead" : ""}`}>
                  <span style={{ color: "#475569", fontWeight: 700 }}>
                    #{team.seed}
                  </span>{" "}
                  {team.name}
                  {team.final_four && (
                    <span
                      style={{
                        marginLeft: "0.3rem",
                        fontSize: "0.65rem",
                        color: "#eab308",
                      }}
                    >
                      ★F4
                    </span>
                  )}
                </div>
                <div className="bar-wrap">
                  <div
                    className={`bar-fill ${
                      team.final_four ? "ff" : team.alive ? "alive" : "dead"
                    }`}
                    style={{ width: `${(team.count / maxCount) * 100}%` }}
                  >
                    <span className="bar-count">{team.count}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Seed distribution */}
          <div className="chart-section">
            <div className="section-label">Picks by Seed</div>
            <div className="seed-grid">
              {Array.from({ length: 16 }, (_, i) => i + 1).map((seed) => {
                const count = seedCounts[seed] || 0;
                return (
                  <div key={seed} className="seed-col">
                    <div className="seed-count">{count}</div>
                    <div className="seed-bar-wrap">
                      <div
                        className="seed-bar"
                        style={{
                          height: `${
                            maxSeedCount > 0 ? (count / maxSeedCount) * 80 : 0
                          }px`,
                        }}
                      />
                    </div>
                    <div className="seed-num">{seed}</div>
                  </div>
                );
              })}
            </div>
            <div
              style={{
                textAlign: "center",
                fontSize: "0.75rem",
                color: "#475569",
                marginTop: "0.75rem",
              }}
            >
              Seed number
            </div>
          </div>

          <div className="nav-links">
            <Link href="/" className="btn-primary">
              Leaderboard
            </Link>
            <Link href="/picks" className="btn-ghost">
              Submit Picks
            </Link>
            <Link href="/admin" className="btn-ghost">
              Admin
            </Link>
          </div>
        </div>
      </div>
    </>
  );
}
