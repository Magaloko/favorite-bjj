import { ImageResponse } from 'next/og'

export const size = { width: 180, height: 180 }
export const contentType = 'image/png'

export default function AppleIcon() {
  return new ImageResponse(
    (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src="https://www.favbjj.at/images/apple-touch-icon.png"
        width={180}
        height={180}
        alt="Favorite BJJ"
      />
    ),
    { ...size }
  )
}
