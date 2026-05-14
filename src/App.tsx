import { useEffect, useState } from "react"
import AdminDashboard from "@/components/video-hub/AdminDashboard"
import VideoHubV5 from "@/components/video-hub/VideoHubV5"
import VideoHubV6 from "@/components/video-hub/VideoHubV6"
import { VideoHubV3 } from "@/components/video-hub/VideoHubV3"

const tabs = [
  { id: 1, label: "Version 1", sub: "Gamified" },
  { id: 2, label: "Version 2", sub: "YouTube Style" },
  { id: 3, label: "Version 3", sub: "Cyberpunk" },
]

export default function App() {
  const [active, setActive] = useState(2)
  const [isAdminRoute, setIsAdminRoute] = useState(
    window.location.hash === "#/admin" || window.location.pathname === "/admin"
  )

  useEffect(() => {
    const syncRoute = () => {
      setIsAdminRoute(
        window.location.hash === "#/admin" || window.location.pathname === "/admin"
      )
    }

    window.addEventListener("hashchange", syncRoute)
    window.addEventListener("popstate", syncRoute)

    return () => {
      window.removeEventListener("hashchange", syncRoute)
      window.removeEventListener("popstate", syncRoute)
    }
  }, [])

  if (isAdminRoute) {
    return <AdminDashboard />
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      {/* Version Tabs */}
      <div className="sticky top-0 z-[100] bg-[#0f0f0f]/95 backdrop-blur-xl border-b border-white/10">
        <div className="max-w-[1800px] mx-auto px-6">
          <div className="flex items-center gap-8 py-4">
            <span className="text-white font-bold text-xl tracking-tighter">LEARN HUB</span>
            <div className="flex items-center gap-2">
              {tabs.map(tab => (
                <button
                  key={tab.id}
                  onClick={() => setActive(tab.id)}
                  className={`px-4 py-2 rounded-lg text-sm font-semibold transition-all ${
                    active === tab.id ? 'bg-white text-black' : 'text-white/60 hover:text-white hover:bg-white/5'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Content */}
      <div>
        {active === 1 && <VideoHubV5 />}
        {active === 2 && <VideoHubV6 />}
        {active === 3 && <VideoHubV3 />}
      </div>
    </div>
  )
}
