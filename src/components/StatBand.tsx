// Trust band. Deliberately NOT a counter of members/matches: during beta those
// numbers are near zero, and inventing them would be a misleading commercial
// claim under the Consumer Protection Act, 2019 / CCPA Guidelines, 2022.
// Everything stated here is verifiable from the product itself.

type Point = { headline: string; label: string; emoji: string };

const POINTS: Point[] = [
  { headline: "ID on file", label: "Government-ID reference collected at signup", emoji: "🛡️" },
  { headline: "Encrypted", label: "Private 1:1 chat, only after a mutual match", emoji: "🔒" },
  { headline: "8 cities", label: "Live across metro India, more on the way", emoji: "📍" },
  { headline: "DPDP 2023", label: "Export or delete your data at any time", emoji: "📄" },
];

export default function StatBand() {
  return (
    <div className="statband">
      {POINTS.map((p) => (
        <div className="statband__item" key={p.headline}>
          <div className="statband__emoji" aria-hidden>{p.emoji}</div>
          <div className="statband__num">{p.headline}</div>
          <div className="statband__label">{p.label}</div>
        </div>
      ))}
    </div>
  );
}
