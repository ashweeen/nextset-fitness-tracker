export default function Loading() {
  return (
    <div role="status" aria-label="Loading" className="space-y-4">
      {[1, 2, 3].map((i) => (
        <div key={i} className="card h-28 animate-pulse" />
      ))}
    </div>
  );
}
