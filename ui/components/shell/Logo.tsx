/** The cairn: three stacked stones, accent on top. */
export default function Logo({ size = 'md' }: { size?: 'sm' | 'md' }) {
  const stones =
    size === 'sm'
      ? ['h-[6px] w-[6px]', 'h-1 w-[11px]', 'h-1 w-4']
      : ['h-[7px] w-[7px]', 'h-[5px] w-[13px]', 'h-[5px] w-[19px]'];

  return (
    <span className="flex flex-col items-center gap-[2px]" aria-hidden="true">
      <span className={`block rounded-[1px] bg-accent ${stones[0]}`} />
      <span className={`block rounded-[1px] bg-ink ${stones[1]}`} />
      <span className={`block rounded-[1px] bg-ink ${stones[2]}`} />
    </span>
  );
}
