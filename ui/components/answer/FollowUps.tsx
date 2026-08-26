'use client';

/** "Keep going" — follow-up questions from POST /api/suggestions. */
export default function FollowUps({
  items,
  loading,
  onAsk,
}: {
  items: string[];
  loading: boolean;
  onAsk: (q: string) => void;
}) {
  if (!loading && items.length === 0) return null;

  return (
    <>
      <div className="label-mono section-rule">Keep going</div>

      {loading ? (
        <div className="flex flex-col gap-[11px] py-4">
          <div className="shimmer-bar w-[70%]" />
          <div className="shimmer-bar w-[55%]" />
        </div>
      ) : (
        items.map((q) => (
          <button
            key={q}
            onClick={() => onAsk(q)}
            className="row-rule flex items-baseline gap-3 px-1 py-[14px] font-serif text-[16px] leading-[1.4] text-ink hover:text-accent"
          >
            <span className="font-mono text-[11px] text-ink-3">→</span>
            <span className="flex-1 text-pretty">{q}</span>
          </button>
        ))
      )}
    </>
  );
}
