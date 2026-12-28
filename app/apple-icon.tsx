import { ImageResponse } from 'next/og';

export const size = { width: 180, height: 180 };
export const contentType = 'image/png';

export default function AppleIcon() {
  const bar = (height: number) => ({ width: 16, height, borderRadius: 8, background: '#000000' });
  return new ImageResponse(
    (
      <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, background: '#b4f22e' }}>
        <div style={bar(56)} />
        <div style={bar(92)} />
        <div style={{ width: 36, height: 16, background: '#000000' }} />
        <div style={bar(92)} />
        <div style={bar(56)} />
      </div>
    ),
    size,
  );
}
