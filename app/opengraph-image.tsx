import { ImageResponse } from 'next/og'
import { SITE_NAME } from '@/lib/site'

export const alt = 'UniMate: know where to be and what is due'
export const size = { width: 1200, height: 630 }
export const contentType = 'image/png'

const BLOCKS = [
  { left: 0, top: 40, height: 150, color: '#8FD3B6' },
  { left: 0, top: 300, height: 170, color: '#F2B33D' },
  { left: 150, top: 120, height: 220, color: '#A9C4F5' },
  { left: 150, top: 430, height: 120, color: '#F3B3A4' },
  { left: 300, top: 40, height: 150, color: '#8FD3B6' },
  { left: 300, top: 260, height: 210, color: '#CDB6F0' },
]

/** The picture shown when a link to the app is shared. */
export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div style={{ display: 'flex', width: '100%', height: '100%', background: '#0F4F3B', color: '#fff' }}>
        <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', width: 680, padding: 72 }}>
          <div style={{ display: 'flex', fontSize: 40 }}>{SITE_NAME}</div>
          <div style={{ display: 'flex', fontSize: 80, lineHeight: 1.05, letterSpacing: -2 }}>Know where to be and what is due</div>
          <div style={{ display: 'flex', fontSize: 30, color: '#CFE8DD' }}>A free planner for students</div>
        </div>
        <div style={{ display: 'flex', position: 'relative', width: 450, margin: '30px 0' }}>
          {BLOCKS.map((block, index) => (
            <div key={index} style={{ position: 'absolute', left: block.left, top: block.top, width: 138, height: block.height, borderRadius: 14, background: block.color }} />
          ))}
        </div>
      </div>
    ),
    size
  )
}
