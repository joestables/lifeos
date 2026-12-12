// Writes the WeatherIcon (Wardrobe.tsx, TDY-008) as Android vector
// drawables, for the Today widget's weather (components.md#todaywidget):
// the sky drawn filled and in colour, each colour the theme's
// (res/values*/colors.xml's lifeos_weather_*, checked by tokens:check).
// Mirrors WeatherIcon's geometry; run after it changes:
//   node scripts/android-weather-icons.mjs
import { writeFileSync } from 'node:fs'
import { dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const CLOUD = 'M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9Z'
const RAYS = [0, 45, 90, 135, 180, 225, 270, 315]
const r2 = (n) => Math.round(n * 1000) / 1000

const fill = (d, colour) => `    <path
        android:pathData="${d}"
        android:fillColor="@color/lifeos_weather_${colour}" />`
const stroke = (d, colour) => `    <path
        android:pathData="${d}"
        android:strokeColor="@color/lifeos_weather_${colour}"
        android:strokeWidth="1.75"
        android:strokeLineCap="round" />`
const circle = (cx, cy, r) =>
  `M${r2(cx - r)} ${cy}a${r} ${r} 0 1 0 ${r2(2 * r)} 0a${r} ${r} 0 1 0 ${r2(-2 * r)} 0Z`
const group = (attrs, body) =>
  `    <group\n${Object.entries(attrs)
    .map(([k, v]) => `        android:${k}="${v}"`)
    .join('\n')}>\n${body.replace(/^/gm, '    ')}\n    </group>`

function sun(cx, cy, r, ray) {
  const rays = RAYS.map((a) => {
    const t = (a * Math.PI) / 180
    const [c, s] = [Math.cos(t), Math.sin(t)]
    return `M${r2(cx + c * (r + 2))} ${r2(cy + s * (r + 2))}L${r2(cx + c * (r + 2 + ray))} ${r2(cy + s * (r + 2 + ray))}`
  }).join('')
  return [fill(circle(cx, cy, r), 'sun'), stroke(rays, 'sun')].join('\n')
}
const cloud = fill(CLOUD, 'cloud')
const high = group({ translateY: '-3.5' }, cloud)
const drop = (x, y) => `M${x} ${y}c-.9 1.3-1.5 2.2-1.5 2.9a1.5 1.5 0 0 0 3 0c0-.7-.6-1.6-1.5-2.9Z`

const SKIES = {
  sun: sun(12, 12, 4.5, 2.5),
  sun_cloud: [
    sun(8.5, 8, 3.25, 1.75),
    group({ translateX: '3.5', translateY: '3.5', scaleX: '0.85', scaleY: '0.85' }, cloud),
  ].join('\n'),
  cloud,
  fog: [high, stroke('M4 18.5L20 18.5M7 22L17 22', 'cloud')].join('\n'),
  drizzle: [high, fill(drop(12, 18), 'rain')].join('\n'),
  rain: [high, fill(drop(8.5, 18) + drop(15.5, 18), 'rain')].join('\n'),
  snow: [
    high,
    fill(circle(7.5, 20, 1.4) + circle(12, 21.5, 1.4) + circle(16.5, 20, 1.4), 'snow'),
  ].join('\n'),
  thunder: [high, fill('M12.5 15.5 9.5 20h2.75l-1.25 3.75 3.75-5.25h-2.75l1.25-3Z', 'sun')].join(
    '\n',
  ),
}

for (const [sky, body] of Object.entries(SKIES)) {
  writeFileSync(
    join(root, `android/app/src/main/res/drawable/ic_sky_${sky}.xml`),
    `<?xml version="1.0" encoding="utf-8"?>
<!-- The WeatherIcon's ${sky.replace('_', ' ')} (TDY-008): written by
     scripts/android-weather-icons.mjs, in the theme's weather colours. -->
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="24dp"
    android:height="24dp"
    android:viewportWidth="24"
    android:viewportHeight="24">
${body}
</vector>
`,
  )
}
console.log(`${Object.keys(SKIES).length} skies written.`)
