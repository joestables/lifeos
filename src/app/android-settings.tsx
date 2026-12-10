import { DownloadIcon, SmartphoneIcon } from 'lucide-react'
import { CardRow } from '@/components/lifeos'
import { Button } from '@/components/ui/button'
import { Card, CardTitle } from '@/components/ui/card'
import { useAppVersion } from '@/native/platform'

/**
 * Settings → Android app (AND-001 2, patterns.md#the-android-app): its
 * version and, when a newer APK is ready, Install. Only inside the app.
 */
export function AndroidAppCard() {
  const app = useAppVersion()
  if (!app) return null
  return (
    <Card className="gap-0 px-2 py-1.5">
      <div className="px-3 pt-2 pb-1">
        <CardTitle>Android app</CardTitle>
      </div>
      <CardRow icon={<SmartphoneIcon />} label="Version" value={app.version} />
      {app.ready && (
        <CardRow icon={<DownloadIcon />} label="Update ready" value={app.ready}>
          <Button variant="outline" size="sm" onClick={app.install}>
            Install
          </Button>
        </CardRow>
      )}
    </Card>
  )
}
