import { ImageResponse } from 'next/og'

export const size = { width: 32, height: 32 }
export const contentType = 'image/png'

export default function Icon() {
  return new ImageResponse(
    (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src="https://www.favbjj.at/images/favicon-32x32.png"
        width={32}
        height={32}
        alt="Favorite BJJ"
      />
    ),
    { ...size }
  )
}
