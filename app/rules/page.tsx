import Link from "next/link";

export default function RulesPage() {
  return (
    <main className="max-w-2xl mx-auto p-6">
      <h1 className="text-3xl font-bold mb-2 text-center">🏀 Pick 7 Rules</h1>
      <p className="text-center text-gray-500 mb-8">March Madness 2026</p>

      <div className="space-y-6 text-gray-700">
        <div className="border rounded-lg p-5">
          <h2 className="font-bold text-lg mb-2">How it works</h2>
          <p>
            Each person picks <strong>7 teams</strong> from the full 64-team
            tournament field before the first round begins. First Four (play-in)
            games do not count.
          </p>
        </div>

        <div className="border rounded-lg p-5">
          <h2 className="font-bold text-lg mb-2">Scoring</h2>
          <p>
            For every win your team earns in the tournament, you get points
            equal to their <strong>seed number</strong>.
          </p>
          <ul className="mt-3 space-y-1 text-sm">
            <li>
              🏆 1-seed win = <strong>1 point</strong>
            </li>
            <li>
              🏆 5-seed win = <strong>5 points</strong>
            </li>
            <li>
              🏆 12-seed win = <strong>12 points</strong>
            </li>
          </ul>
          <p className="mt-3 text-sm text-gray-500">
            Higher seeds are riskier but worth more — a 12-seed Cinderella run
            can be massive!
          </p>
        </div>

        <div className="border rounded-lg p-5">
          <h2 className="font-bold text-lg mb-2">The Final Four Rule</h2>
          <p>
            At least{" "}
            <strong>one of your 7 teams must make the Final Four</strong> or you
            are disqualified. This rule is enforced after the fact —
            there&apos;s no restriction on which teams you can pick upfront, but
            choose wisely!
          </p>
        </div>

        <div className="border rounded-lg p-5">
          <h2 className="font-bold text-lg mb-2">Winning</h2>
          <p>
            The person with the <strong>most points</strong> at the end of the
            tournament wins. Picks and scores are hidden until games begin on
            March 19.
          </p>
        </div>

        <div className="border rounded-lg p-5">
          <h2 className="font-bold text-lg mb-2">Entry</h2>
          <p>
            Submit your picks using the form and pay the entry fee to be
            confirmed. Unconfirmed picks will not appear on the leaderboard. $70
            can be sent to Jess Reinhardt @jrein44 on Venmo{" "}
          </p>
        </div>
      </div>

      <div className="mt-10 text-center space-x-4">
        <Link
          href="/picks"
          className="inline-block bg-blue-600 text-white px-6 py-2 rounded-lg hover:bg-blue-700"
        >
          Submit Picks
        </Link>
        <Link
          href="/"
          className="inline-block text-gray-400 text-sm hover:text-gray-600"
        >
          Leaderboard
        </Link>
      </div>
    </main>
  );
}
