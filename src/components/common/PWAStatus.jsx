import { useEffect, useState } from 'react'
import { Download, RefreshCw, Wifi, WifiOff, X } from 'lucide-react'
import { useRegisterSW } from 'virtual:pwa-register/react'

export default function PWAStatus() {
  const [online, setOnline] = useState(navigator.onLine)
  const [installEvent, setInstallEvent] = useState(null)
  const [dismissedInstall, setDismissedInstall] = useState(false)
  const { needRefresh: [needRefresh], updateServiceWorker } = useRegisterSW()

  useEffect(() => {
    const onlineHandler = () => setOnline(true)
    const offlineHandler = () => setOnline(false)
    const installHandler = (event) => { event.preventDefault(); setInstallEvent(event) }
    window.addEventListener('online', onlineHandler)
    window.addEventListener('offline', offlineHandler)
    window.addEventListener('beforeinstallprompt', installHandler)
    return () => { window.removeEventListener('online', onlineHandler); window.removeEventListener('offline', offlineHandler); window.removeEventListener('beforeinstallprompt', installHandler) }
  }, [])

  const install = async () => { if (!installEvent) return; await installEvent.prompt(); setInstallEvent(null) }

  return <>
    {!online && <div role="status" className="fixed inset-x-3 bottom-3 z-[70] mx-auto flex max-w-xl items-center gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-900 shadow-lg"><WifiOff size={18} className="shrink-0" /><span>You are offline. Cached pages remain available; submitting exams and saving results requires a connection.</span></div>}
    {online && needRefresh && <div role="status" className="fixed inset-x-3 bottom-3 z-[70] mx-auto flex max-w-xl items-center gap-3 rounded-xl border border-blue-200 bg-blue-50 px-4 py-3 text-sm font-semibold text-blue-950 shadow-lg"><RefreshCw size={18} className="shrink-0" /><span className="flex-1">A new NOVAPREP version is ready.</span><button type="button" onClick={() => updateServiceWorker(true)} className="rounded-lg bg-blue-700 px-3 py-2 text-xs font-bold text-white hover:bg-blue-800">Update</button></div>}
    {online && installEvent && !dismissedInstall && !needRefresh && <div role="status" className="fixed inset-x-3 bottom-3 z-[60] mx-auto flex max-w-xl items-center gap-3 rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-semibold text-slate-900 shadow-lg"><Download size={18} className="shrink-0 text-royal" /><span className="flex-1">Install NOVAPREP for faster access and offline study resources.</span><button type="button" onClick={install} className="rounded-lg bg-royal px-3 py-2 text-xs font-bold text-white hover:bg-blue-800">Install</button><button type="button" onClick={() => setDismissedInstall(true)} className="rounded-lg p-1 text-slate-500 hover:bg-slate-100" aria-label="Dismiss install prompt"><X size={16} /></button></div>}
    {!online && <div className="sr-only"><Wifi aria-label="Offline status" /></div>}
  </>
}
