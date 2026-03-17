import Link from "next/link";

export default function RulesPage() {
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
        }}
      >
        <div
          style={{
            background:
              "linear-gradient(135deg, #0a1628 0%, #0d2040 50%, #0a1628 100%)",
            borderBottom: "3px solid #f97316",
            padding: "2rem 1.5rem 1.5rem",
            textAlign: "center",
          }}
        >
          <div
            style={{
              fontFamily: "Barlow Condensed, sans-serif",
              fontSize: "0.85rem",
              letterSpacing: "0.2em",
              textTransform: "uppercase",
              color: "#f97316",
              marginBottom: "0.5rem",
            }}
          >
            March Madness 2026
          </div>
          <div
            style={{
              fontFamily: "Barlow Condensed, sans-serif",
              fontSize: "clamp(2rem, 6vw, 3.5rem)",
              fontWeight: 900,
              textTransform: "uppercase",
            }}
          >
            How to <span style={{ color: "#f97316" }}>Play</span>
          </div>
        </div>

        <div
          style={{
            maxWidth: "600px",
            margin: "0 auto",
            padding: "2rem 1.5rem",
          }}
        >
          {[
            {
              title: "How it works",
              content: (
                <>
                  Each person picks{" "}
                  <strong style={{ color: "#f97316" }}>7 teams</strong> from the
                  full 64-team tournament field before the first round begins.
                  First Four (play-in) games do not count.
                </>
              ),
            },
            {
              title: "Scoring",
              content: (
                <>
                  For every win your team earns, you get points equal to their{" "}
                  <strong style={{ color: "#f97316" }}>seed number</strong>. A
                  1-seed win = 1 point. A 12-seed win = 12 points. High seeds
                  are risky but worth it!
                </>
              ),
            },
            {
              title: "The Final Four Rule",
              content: (
                <>
                  At least{" "}
                  <strong style={{ color: "#f97316" }}>
                    one of your 7 teams must make the Final Four
                  </strong>{" "}
                  or you are disqualified. This is enforced after the fact —
                  there&apos;s no restriction on who you pick upfront, but
                  choose wisely!
                </>
              ),
            },
            {
              title: "Winning",
              content: (
                <>
                  The person with the{" "}
                  <strong style={{ color: "#f97316" }}>most points</strong> at
                  the end of the tournament wins. Picks and scores are hidden
                  until games begin on March 19.
                </>
              ),
            },
            {
              title: "Entry",
              content: (
                <>
                  Submit your picks using the form and pay the entry fee to be
                  confirmed. Unconfirmed picks will not appear on the
                  leaderboard. Entry fee can be sent to Jess Reinhardt, @jrein44
                  on venmo
                </>
              ),
            },
          ].map((rule) => (
            <div
              key={rule.title}
              style={{
                background: "#111f35",
                border: "1px solid #1e3a5f",
                borderRadius: "12px",
                padding: "1.25rem 1.5rem",
                marginBottom: "1rem",
              }}
            >
              <div
                style={{
                  fontFamily: "Barlow Condensed, sans-serif",
                  fontSize: "0.8rem",
                  letterSpacing: "0.15em",
                  textTransform: "uppercase",
                  color: "#f97316",
                  marginBottom: "0.5rem",
                }}
              >
                {rule.title}
              </div>
              <p
                style={{
                  color: "#cbd5e1",
                  margin: 0,
                  lineHeight: 1.7,
                  fontSize: "0.95rem",
                }}
              >
                {rule.content}
              </p>
            </div>
          ))}

          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: "1rem",
              marginTop: "2rem",
              paddingTop: "2rem",
              borderTop: "1px solid #1e3a5f",
            }}
          >
            <Link
              href="/picks"
              style={{
                background: "#f97316",
                color: "white",
                fontFamily: "Barlow Condensed, sans-serif",
                fontWeight: 700,
                fontSize: "1rem",
                letterSpacing: "0.05em",
                textTransform: "uppercase",
                padding: "0.7rem 2rem",
                borderRadius: "8px",
                textDecoration: "none",
              }}
            >
              Submit Picks
            </Link>
            <Link
              href="/"
              style={{
                color: "#64748b",
                fontSize: "0.85rem",
                textDecoration: "none",
                padding: "0.7rem 1rem",
              }}
            >
              Leaderboard
            </Link>
          </div>
        </div>
      </main>
    </>
  );
}
