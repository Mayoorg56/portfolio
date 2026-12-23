import { ImageResponse } from 'next/og';

export const alt = 'Mayoor C N — Engineering Portfolio';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: 72,
          background: '#09090B',
          color: '#FAFAFA',
          borderTop: '4px solid #C5A059',
        }}
      >
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 16,
          }}
        >
          <div
            style={{
              width: 52,
              height: 52,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: 10,
              background: '#141419',
              border: '1.5px solid #C5A059',
              color: '#D4B475',
              fontSize: 18,
              fontWeight: 700,
            }}
          >
            MCN
          </div>
          <div style={{ fontSize: 20, color: '#D4B475', fontWeight: 600 }}>
            Executive Engineering Portfolio
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <div style={{ fontSize: 66, fontWeight: 700, letterSpacing: -1.5 }}>
            Mayoor C N
          </div>
          <div style={{ fontSize: 28, color: '#A1A1AA' }}>
            Electronics &amp; Communication Engineering · Web Development · AI Tools
          </div>
        </div>

        <div style={{ fontSize: 18, color: '#C5A059' }}>
          Mangaluru, India · Projects, Certifications &amp; Curriculum Vitae
        </div>
      </div>
    ),
    { ...size },
  );
}
