import { ImageResponse } from 'next/og';

export const size = { width: 32, height: 32 };
export const contentType = 'image/png';

export default function Icon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#09090B',
          color: '#D4B475',
          fontSize: 15,
          fontWeight: 700,
          borderRadius: 6,
          border: '1.5px solid #C5A059',
        }}
      >
        M
      </div>
    ),
    { ...size },
  );
}
