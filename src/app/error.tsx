"use client";

export default function ErrorBoundary({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div style={{ padding: '2rem', color: '#ff8080', backgroundColor: '#111', height: '100vh', fontFamily: 'monospace' }}>
      <h2>Application Error Debug</h2>
      <p><strong>Message:</strong> {error.message}</p>
      <pre style={{ whiteSpace: 'pre-wrap', fontSize: '12px', marginTop: '1rem', background: '#222', padding: '1rem' }}>{error.stack}</pre>
      <button onClick={() => reset()} style={{ marginTop: '1rem', padding: '0.5rem 1rem', background: 'white', color: 'black', border: 'none', borderRadius: '4px' }}>
        Try again
      </button>
    </div>
  );
}
