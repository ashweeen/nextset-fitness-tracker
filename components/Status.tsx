export default function Status({ message }: { message: { ok: boolean; text: string } | null }) {
  return (
    <p role="status" className={`min-h-5 text-sm ${message?.ok ? 'text-done' : 'text-missed'}`}>
      {message?.text}
    </p>
  );
}
