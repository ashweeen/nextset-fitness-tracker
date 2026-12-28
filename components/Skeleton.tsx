import SlowNotice from './SlowNotice';

/** Loading placeholder shaped like the page that is coming. */
export default function Skeleton({ columns = 2, blocks }: { columns?: 1 | 2; blocks: string[] }) {
  return (
    <div role="status" aria-label="Loading" className="space-y-4">
      <div className="skeleton h-10 w-48" />
      <div className={`grid grid-cols-1 gap-4 ${columns === 2 ? 'md:grid-cols-2' : ''}`}>
        {blocks.map((height, i) => (
          <div key={i} className={`skeleton ${height}`} />
        ))}
      </div>
      <SlowNotice />
    </div>
  );
}
