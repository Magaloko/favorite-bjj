import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

// SVG eingebettet als data-URL — ImageResponse kann keine lokalen Files fetchen
const logoSvg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 180 180">
  <rect width="180" height="180" fill="#E8000F"/>
  <text
    x="90" y="125"
    font-family="system-ui, sans-serif"
    font-size="96"
    font-weight="900"
    fill="white"
    text-anchor="middle"
    letter-spacing="-2"
  >F</text>
</svg>`

const logoDataUrl = `data:image/svg+xml;base64,${Buffer.from(logoSvg).toString('base64')}`

export default function AppleIcon() {
  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          background: '#E8000F',
        }}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={logoDataUrl} width={180} height={180} alt="Favorite BJJ" />
      </div>
    ),
    { ...size }
  )
}
