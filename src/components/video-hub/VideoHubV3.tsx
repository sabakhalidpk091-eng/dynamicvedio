import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import {
  FlipHorizontal2, Search, Play, Pause, Volume2, VolumeX,
  Maximize, Loader2, ThumbsUp, ThumbsDown, Share2, Download,
  BookmarkPlus, CheckCircle2, FileText, Code, ExternalLink,
  Zap, Sun, Moon
} from "lucide-react"
import { videoData, type VideoItem } from "@/lib/video-data"
import { useVideos } from "@/hooks/use-videos"

// ─── V3 Theme ─────────────────────────────────────────────────────────────────
type V3Theme = "dark" | "light"

const v3Styles = {
  dark: {
    bg: "bg-[#050510]",
    card: "bg-[#0d0d1f] border border-[#1a1a3e]",
    cardHover: "hover:border-cyan-500/40 hover:bg-[#0f0f25]",
    header: "bg-[#050510]/90 backdrop-blur-xl border-b border-[#1a1a3e]",
    text: "text-white",
    muted: "text-cyan-100/50",
    accentGrad: "bg-gradient-to-r from-cyan-400 to-blue-500",
    accentText: "text-cyan-400",
    pill: "bg-[#0d0d1f] border border-[#1a1a3e] text-cyan-200/70",
    pillActive: "bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-transparent",
    input: "bg-[#0d0d1f] border border-[#1a1a3e] text-white placeholder:text-cyan-300/30 focus:border-cyan-500",
    glow: "shadow-[0_0_60px_rgba(6,182,212,0.25)]",
    ring: "ring-2 ring-cyan-400/50 border-cyan-500/40",
    progressBg: "bg-[#1a1a3e]",
    progress: "bg-gradient-to-r from-cyan-400 to-blue-500",
    separator: "border-[#1a1a3e]",
    neonText: "text-cyan-400",
    toggleBg: "bg-[#0d0d1f] border-[#1a1a3e]",
    numBg: "bg-[#1a1a3e]",
  },
  light: {
    bg: "bg-[#f0f9ff]",
    card: "bg-white border border-cyan-100",
    cardHover: "hover:border-cyan-300 hover:bg-cyan-50",
    header: "bg-white/90 backdrop-blur-xl border-b border-cyan-100",
    text: "text-gray-900",
    muted: "text-gray-600",
    accentGrad: "bg-gradient-to-r from-cyan-400 to-blue-500",
    accentText: "text-cyan-600",
    pill: "bg-cyan-50 border border-cyan-200 text-gray-800",
    pillActive: "bg-gradient-to-r from-cyan-500 to-blue-600 text-white border-transparent",
    input: "bg-white border border-cyan-200 text-gray-900 placeholder:text-gray-400 focus:border-cyan-400",
    glow: "shadow-[0_0_40px_rgba(6,182,212,0.15)]",
    ring: "ring-2 ring-cyan-400/60",
    progressBg: "bg-cyan-100",
    progress: "bg-gradient-to-r from-cyan-400 to-blue-500",
    separator: "border-cyan-100",
    neonText: "text-cyan-700",
    toggleBg: "bg-cyan-50 border-cyan-200",
    numBg: "bg-cyan-100",
  }
}

function NeonBadge({ children, color = "cyan", theme }: { children: React.ReactNode, color?: string, theme: V3Theme }) {
  const isDark = theme === "dark"
  const colors: Record<string, string> = {
    cyan: isDark ? "border-cyan-500/40 text-cyan-400 bg-cyan-500/10" : "border-cyan-400 text-cyan-600 bg-cyan-50",
    amber: isDark ? "border-amber-500/40 text-amber-400 bg-amber-500/10" : "border-amber-400 text-amber-600 bg-amber-50",
    rose: isDark ? "border-rose-500/40 text-rose-400 bg-rose-500/10" : "border-rose-400 text-rose-600 bg-rose-50",
    emerald: isDark ? "border-emerald-500/40 text-emerald-400 bg-emerald-500/10" : "border-emerald-400 text-emerald-600 bg-emerald-50",
  }
  return (
    <span className={`px-2.5 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider border ${colors[color]}`}>
      {children}
    </span>
  )
}

// ─── Video Player ─────────────────────────────────────────────────────────────
function V3VideoPlayer({ video, theme }: { video: VideoItem, theme: V3Theme }) {
  const s = v3Styles[theme]
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [progress, setProgress] = useState(0)
  const [currentTime, setCurrentTime] = useState("0:00")
  const [showControls, setShowControls] = useState(false)

  useEffect(() => {
    setIsLoading(true)
    setIsPlaying(false)
    setProgress(0)
    setCurrentTime("0:00")
  }, [video.id])

  const formatTime = (sec: number) => `${Math.floor(sec / 60)}:${Math.floor(sec % 60).toString().padStart(2, "0")}`

  const togglePlay = () => {
    if (!videoRef.current) return
    if (isPlaying) { videoRef.current.pause(); setIsPlaying(false) }
    else { videoRef.current.play(); setIsPlaying(true) }
  }

  const toggleMute = () => {
    if (!videoRef.current) return
    videoRef.current.muted = !isMuted
    setIsMuted(!isMuted)
  }

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!videoRef.current) return
    const rect = e.currentTarget.getBoundingClientRect()
    videoRef.current.currentTime = ((e.clientX - rect.left) / rect.width) * videoRef.current.duration
  }

  const getYoutubeId = (url: string) => {
    if (!url) return null
    const trimmed = url.trim()
    const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?v=)|(shorts\/)|(\?v=)|(\&v=))([^#\&\?]*).*/
    const match = trimmed.match(regExp)
    return (match && match[10].length === 11) ? match[10] : null
  }

  const youtubeId = getYoutubeId(video?.videoUrl || "")
  const isYoutube = Boolean(youtubeId)
  const youtubeEmbedUrl = youtubeId ? `https://www.youtube.com/embed/${youtubeId}` : ""

  return (
    <div className="flex justify-center w-full">
    <div
      className={`relative w-full max-w-3xl aspect-video rounded-xl overflow-hidden ${s.glow} border ${theme === "dark" ? "border-cyan-500/20" : "border-cyan-200"}`}
      onMouseEnter={() => setShowControls(true)}
      onMouseLeave={() => setShowControls(false)}
    >
      {isYoutube ? (
        <iframe
          key={video.id}
          src={youtubeEmbedUrl}
          className="w-full h-full"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          onLoad={() => setIsLoading(false)}
        />
      ) : (
        <video
          ref={videoRef}
          key={video.id}
          src={video.videoUrl}
          className="w-full h-full object-cover"
          onLoadedData={() => setIsLoading(false)}
          onTimeUpdate={() => {
            if (!videoRef.current) return
            setProgress((videoRef.current.currentTime / videoRef.current.duration) * 100)
            setCurrentTime(formatTime(videoRef.current.currentTime))
          }}
          onWaiting={() => setIsLoading(true)}
          onCanPlay={() => setIsLoading(false)}
          onEnded={() => setIsPlaying(false)}
          playsInline
        />
      )}

      {/* Scanline overlay (dark only) */}
      {theme === "dark" && (
        <div className="absolute inset-0 bg-[repeating-linear-gradient(0deg,transparent,transparent_2px,rgba(0,255,255,0.015)_2px,rgba(0,255,255,0.015)_4px)] pointer-events-none" />
      )}

      <AnimatePresence>
        {isLoading && !isYoutube && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 flex items-center justify-center bg-black/50">
            <Loader2 className="w-12 h-12 text-cyan-400 animate-spin" />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Corner decorations */}
      <div className={`absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 ${theme === "dark" ? "border-cyan-400" : "border-cyan-500"}`} />
      <div className={`absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 ${theme === "dark" ? "border-cyan-400" : "border-cyan-500"}`} />
      <div className={`absolute bottom-12 left-3 w-4 h-4 border-b-2 border-l-2 ${theme === "dark" ? "border-cyan-400" : "border-cyan-500"}`} />
      <div className={`absolute bottom-12 right-3 w-4 h-4 border-b-2 border-r-2 ${theme === "dark" ? "border-cyan-400" : "border-cyan-500"}`} />

      <div className="absolute top-4 left-8">
        <span className="px-3 py-1 rounded text-xs font-bold font-mono bg-gradient-to-r from-cyan-400 to-blue-500 text-white uppercase tracking-widest">
          MODULE {video.lessonNumber}/{video.totalLessons}
        </span>
      </div>

      <AnimatePresence>
        {!isYoutube && (showControls || !isPlaying) && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
            className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent flex flex-col justify-end">
            <div className="px-4 mb-2">
              <div className="h-1.5 bg-white/20 rounded-full overflow-hidden cursor-pointer" onClick={handleSeek}>
                <div className="h-full bg-gradient-to-r from-cyan-400 to-blue-500 rounded-full transition-all" style={{ width: `${progress}%` }} />
              </div>
            </div>
            <div className="px-4 pb-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button onClick={togglePlay} className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors">
                  {isPlaying ? <Pause className="w-5 h-5 text-white" /> : <Play className="w-5 h-5 text-white ml-0.5" />}
                </button>
                <button onClick={toggleMute} className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors">
                  {isMuted ? <VolumeX className="w-5 h-5 text-white" /> : <Volume2 className="w-5 h-5 text-white" />}
                </button>
                <span className="text-white text-sm font-mono">{currentTime} / {video.duration}</span>
              </div>
              <button onClick={() => videoRef.current?.requestFullscreen()} className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors">
                <Maximize className="w-5 h-5 text-white" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
    </div>
  )
}

// ─── Sidebar ──────────────────────────────────────────────────────────────────
function V3Sidebar({ videos, selectedId, onSelect, theme }: { videos: VideoItem[], selectedId: string | null, onSelect: (v: VideoItem) => void, theme: V3Theme }) {
  const s = v3Styles[theme]
  const [search, setSearch] = useState("")
  const [cat, setCat] = useState<string | null>(null)
  const cats = Array.from(new Set(videos.map(v => v.category)))
  const filtered = videos.filter(v =>
    (!cat || v.category === cat) &&
    (v.title.toLowerCase().includes(search.toLowerCase()) || v.instructor.toLowerCase().includes(search.toLowerCase()))
  )

  return (
    <div className="h-full flex flex-col">
      <div className={`p-4 ${s.header}`}>
        <div className="flex items-center gap-3 mb-4">
          <div className={`w-10 h-10 rounded-lg ${s.accentGrad} flex items-center justify-center`}>
            <Zap className="w-5 h-5 text-white" />
          </div>
          <div>
            <h2 className={`font-bold tracking-wide ${s.text}`}>REACT MASTERCLASS</h2>
            <p className={`text-xs font-mono ${s.muted}`}>{videos.length} MODULES LOADED</p>
          </div>
        </div>
        <div className={`h-px ${s.progressBg} mb-3 overflow-hidden rounded-full`}>
          <div className={`h-full w-0 ${s.progress}`} />
        </div>
        <div className="relative mb-3">
          <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${s.muted}`} />
          <input type="text" placeholder="Search modules..." value={search} onChange={e => setSearch(e.target.value)}
            className={`w-full pl-10 pr-4 py-2.5 rounded-lg text-sm focus:outline-none transition-colors ${s.input}`} />
        </div>
        <div className="flex flex-wrap gap-1.5">
          <button onClick={() => setCat(null)} className={`px-3 py-1 rounded text-xs font-bold uppercase tracking-wider transition-all border ${cat === null ? s.pillActive : s.pill}`}>ALL</button>
          {cats.map(c => (
            <button key={c} onClick={() => setCat(c)} className={`px-3 py-1 rounded text-xs font-bold uppercase tracking-wider transition-all border ${cat === c ? s.pillActive : s.pill}`}>{c}</button>
          ))}
        </div>
      </div>
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filtered.map((video, i) => {
          const sel = video.id === selectedId
          return (
            <motion.button key={video.id} initial={{ opacity: 0, x: -15 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}
              onClick={() => onSelect(video)}
              className={`w-full text-left rounded-lg p-3 transition-all duration-200 ${s.card} ${s.cardHover} ${sel ? s.ring : ""}`}>
              <div className="flex gap-3">
                <div className={`w-12 h-12 rounded-lg flex-shrink-0 flex items-center justify-center font-mono ${sel ? s.accentGrad : s.numBg}`}>
                  {sel ? (
                    <div className="flex gap-0.5">
                      {[1,2,3].map(j => (
                        <motion.div key={j} className="w-0.5 bg-white rounded-full"
                          animate={{ height: ["6px","14px","6px"] }} transition={{ duration: 0.5, repeat: Infinity, delay: j * 0.1 }} />
                      ))}
                    </div>
                  ) : (
                    <span className={`text-sm font-bold ${s.neonText}`}>{video.lessonNumber.toString().padStart(2,"0")}</span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <p className={`font-semibold text-sm leading-tight ${s.text}`}>{video.title}</p>
                  <p className={`text-xs mt-1 font-mono ${s.muted}`}>{video.instructor} · {video.duration}</p>
                  <div className="mt-1.5">
                    <NeonBadge color={video.difficulty === "Beginner" ? "emerald" : video.difficulty === "Intermediate" ? "amber" : "rose"} theme={theme}>
                      {video.difficulty}
                    </NeonBadge>
                  </div>
                </div>
              </div>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

// ─── Content ──────────────────────────────────────────────────────────────────
import { useComments } from "@/hooks/use-comments"
import type { CommentItem } from "@/hooks/use-comments"

function V3Content({ video, theme, likeVideo, dislikeVideo, comments, addComment, likeComment }: { 
  video: VideoItem, 
  theme: V3Theme, 
  likeVideo: (id: string) => Promise<boolean>, 
  dislikeVideo: (id: string) => Promise<boolean>,
  comments: CommentItem[],
  addComment: (text: string) => Promise<boolean>,
  likeComment: (id: string) => Promise<boolean>
}) {
  const s = v3Styles[theme]
  const [liked, setLiked] = useState(false)
  const [saved, setSaved] = useState(false)
  const [newComment, setNewComment] = useState("")

  return (
    <div className="flex flex-col gap-4">
      <V3VideoPlayer video={video} theme={theme} />
      
      <div className={`p-4 rounded-xl ${s.card}`}>
        <p className={`text-sm leading-relaxed ${s.muted}`}>
          {video.description}
        </p>
      </div>

      <div className={`flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl ${s.card}`}>
        <div className="flex items-center gap-2">
          <button onClick={async () => {
            if (!liked) {
              const success = await likeVideo(video.id)
              if (success) setLiked(true)
            }
          }} className={`flex items-center gap-2 px-4 py-2 rounded text-sm font-bold uppercase tracking-wide transition-all border ${liked ? "bg-cyan-500 text-white border-cyan-500" : s.pill}`}>
            <ThumbsUp className={`w-4 h-4 ${liked ? "fill-current" : ""}`} /> {video.likes}
          </button>
          <button onClick={async () => {
            await dislikeVideo(video.id)
          }} className={`flex items-center gap-2 px-4 py-2 rounded text-sm font-bold uppercase tracking-wide border ${s.pill}`}>
            <ThumbsDown className="w-4 h-4" /> {video.dislikes}
          </button>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={() => setSaved(!saved)} className={`flex items-center gap-2 px-4 py-2 rounded text-sm font-bold uppercase tracking-wide transition-all border ${saved ? "bg-amber-500 text-white border-amber-500" : s.pill}`}>
            <BookmarkPlus className="w-4 h-4" /> {saved ? "SAVED" : "SAVE"}
          </button>
          <button className={`flex items-center gap-2 px-4 py-2 rounded text-sm font-bold uppercase tracking-wide border ${s.pill}`}>
            <Share2 className="w-4 h-4" /> SHARE
          </button>
          <button onClick={() => window.open(video.videoUrl, '_blank')} className="flex items-center gap-2 px-4 py-2 rounded text-sm font-bold uppercase tracking-wide bg-gradient-to-r from-cyan-400 to-blue-500 text-white">
            <Download className="w-4 h-4" /> WATCH
          </button>
        </div>
      </div>

      <motion.div key={video.id} initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} className={`p-6 rounded-xl ${s.card}`}>
        {/* ... Objectives and Resources ... */}
        <div className={`grid sm:grid-cols-2 gap-6 mb-8 pt-6 border-t ${s.separator}`}>
          <div>
            <h3 className={`text-sm font-bold mb-3 flex items-center gap-2 ${s.neonText} uppercase tracking-wider`}>
              <CheckCircle2 className="w-4 h-4" /> Objectives
            </h3>
            <ul className="space-y-2">
              {video.learningPoints.map((p, i) => (
                <li key={i} className={`text-sm flex items-start gap-2 ${s.muted}`}>
                  <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${theme === "dark" ? "bg-cyan-400" : "bg-cyan-500"}`} />{p}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className={`text-sm font-bold mb-3 flex items-center gap-2 ${s.neonText} uppercase tracking-wider`}>
              <FileText className="w-4 h-4" /> Resources
            </h3>
            <div className="flex flex-wrap gap-2">
              {video.resources.map((r, i) => (
                <button key={i} className={`flex items-center gap-2 px-3 py-2 rounded text-xs font-bold uppercase tracking-wide border ${s.pill} hover:opacity-80 transition-opacity`}>
                  {r.type === "pdf" ? <FileText className="w-3.5 h-3.5" /> : r.type === "code" ? <Code className="w-3.5 h-3.5" /> : <ExternalLink className="w-3.5 h-3.5" />}
                  {r.title}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Cyberpunk Comments Section */}
        <div className={`pt-6 border-t ${s.separator}`}>
          <div className="flex items-center justify-between mb-6">
            <h3 className={`text-lg font-black tracking-tighter uppercase flex items-center gap-2 ${s.text}`}>
              <Zap className="w-5 h-5 text-cyan-400" /> Neural Feed ({comments.length})
            </h3>
          </div>

          <form 
            onSubmit={async (e) => {
              e.preventDefault()
              if (!newComment.trim()) return
              await addComment(newComment)
              setNewComment("")
            }}
            className="relative mb-8"
          >
            <input 
              value={newComment}
              onChange={(e) => setNewComment(e.target.value)}
              placeholder="Transmit your thoughts..." 
              className={`w-full pl-4 pr-24 py-4 rounded-xl bg-black/40 border border-cyan-500/20 text-sm focus:outline-none focus:border-cyan-500/50 transition-all ${s.glow}`}
            />
            <button type="submit" className="absolute right-2 top-2 bottom-2 px-6 rounded-lg bg-gradient-to-r from-cyan-500 to-blue-600 text-white text-xs font-black uppercase tracking-widest shadow-lg shadow-cyan-500/20 hover:scale-105 active:scale-95 transition-all">
              POST
            </button>
          </form>

          <div className="space-y-4">
            {comments.map((c) => (
              <div key={c.id} className={`p-4 rounded-xl bg-white/5 border border-white/5 relative overflow-hidden group hover:border-cyan-500/20 transition-all`}>
                <div className="flex gap-4">
                  <div className={`w-10 h-10 rounded-lg flex-shrink-0 flex items-center justify-center font-mono bg-cyan-500/10 border border-cyan-500/20 text-cyan-400 font-bold`}>
                    {c.user[0]}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-1">
                      <span className={`text-sm font-bold tracking-tight ${s.text}`}>{c.user}</span>
                      <span className={`text-[10px] font-mono ${s.muted}`}>[{new Date(c.createdAt).toLocaleDateString()}]</span>
                    </div>
                    <p className={`text-sm leading-relaxed ${s.muted}`}>{c.text}</p>
                    <div className="mt-3 flex items-center gap-4">
                      <button 
                        onClick={() => likeComment(c.id)}
                        className={`flex items-center gap-1.5 text-xs font-bold transition-all hover:text-cyan-400 ${s.muted}`}
                      >
                        <ThumbsUp className="w-3.5 h-3.5" />
                        {c.likes}
                      </button>
                      <button className={`text-xs font-bold uppercase tracking-wider ${s.muted} hover:text-cyan-400`}>Reply</button>
                    </div>
                  </div>
                </div>
                {/* Visual Glitch Decor */}
                <div className="absolute top-0 right-0 w-16 h-16 bg-cyan-500/5 blur-2xl rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
              </div>
            ))}
          </div>
        </div>
      </motion.div>
    </div>
  )
}

// ─── Main Export ──────────────────────────────────────────────────────────────
export function VideoHubV3() {
  const { videos, isLoading: videosLoading, error: videosError, likeVideo, dislikeVideo } = useVideos()
  const [selected, setSelected] = useState<VideoItem>(videoData[0])
  const [mirrored, setMirrored] = useState(false)
  const [theme, setTheme] = useState<V3Theme>("dark")
  const s = v3Styles[theme]

  const { comments, addComment, likeComment } = useComments(selected.id)

  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem("v3-theme") as V3Theme | null
      if (savedTheme === "dark" || savedTheme === "light") setTheme(savedTheme)
      const savedMirror = window.localStorage.getItem("v3-mirrored")
      if (savedMirror === "1") setMirrored(true)
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    if (!videos.length) return

    try {
      const savedSelectedId = window.localStorage.getItem("v3-selectedId")
      if (savedSelectedId) {
        const found = videos.find(v => String(v.id) === String(savedSelectedId))
        if (found) {
          setSelected(found)
          return
        }
      }
    } catch {
      // ignore
    }

    setSelected((prev) => videos.find(v => v.id === prev.id) ?? videos[0])
  }, [videos])

  useEffect(() => {
    try {
      window.localStorage.setItem("v3-theme", theme)
      window.localStorage.setItem("v3-mirrored", mirrored ? "1" : "0")
      window.localStorage.setItem("v3-selectedId", selected.id)
    } catch {
      // ignore
    }
  }, [mirrored, selected.id, theme])

  return (
    <div className={`min-h-screen ${s.bg} transition-colors duration-500`}>
      {/* ... header ... */}
      <header className={`sticky top-0 z-50 ${s.header}`}>
        <div className="max-w-[1800px] mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-lg ${s.accentGrad} flex items-center justify-center`}>
              <Zap className="w-5 h-5 text-white" />
            </div>
            <div>
              <h1 className={`text-lg font-bold tracking-widest uppercase ${s.neonText}`}>Course Hub</h1>
              <p className={`text-xs font-mono ${s.muted}`}>
                {videosLoading
                  ? "SYNCING VIDEOS"
                  : videosError
                    ? "FALLBACK MODE"
                    : theme === "dark"
                      ? "SYSTEM ONLINE"
                      : "SYSTEM ACTIVE"}
              </p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => setMirrored(!mirrored)}
              className={`hidden md:flex items-center gap-2 px-4 py-2 rounded text-sm font-bold uppercase tracking-wide border ${s.pill} hover:opacity-80 transition-opacity`}>
              <FlipHorizontal2 className="w-4 h-4" /> Mirror
            </button>
            <button onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              className={`flex items-center gap-2 px-4 py-2 rounded border text-sm font-bold uppercase tracking-wide transition-all ${s.toggleBg} ${s.muted} hover:opacity-80`}>
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
              <span className="hidden sm:inline">{theme === "dark" ? "Light" : "Dark"}</span>
            </button>
          </div>
        </div>
      </header>
      <main className="max-w-[1800px] mx-auto p-6">
        <motion.div layout className="hidden md:flex gap-6 h-[calc(100vh-120px)]" style={{ flexDirection: mirrored ? "row-reverse" : "row" }}>
          <motion.div layout className={`w-[30%] min-w-[320px] max-w-[400px] rounded-xl overflow-hidden ${s.card}`}>
            <V3Sidebar videos={videos} selectedId={selected.id} onSelect={setSelected} theme={theme} />
          </motion.div>
          <motion.div layout className="flex-1 overflow-y-auto">
            <V3Content 
              video={selected} 
              theme={theme} 
              likeVideo={likeVideo} 
              dislikeVideo={dislikeVideo} 
              comments={comments}
              addComment={addComment}
              likeComment={likeComment}
            />
          </motion.div>
        </motion.div>
        <div className="md:hidden flex flex-col gap-4">
          <div className="sticky top-[73px] z-40 pb-4">
            <V3Content 
              video={selected} 
              theme={theme} 
              likeVideo={likeVideo} 
              dislikeVideo={dislikeVideo} 
              comments={comments}
              addComment={addComment}
              likeComment={likeComment}
            />
          </div>
          <div className={`rounded-xl overflow-hidden ${s.card}`}><V3Sidebar videos={videos} selectedId={selected.id} onSelect={setSelected} theme={theme} /></div>
        </div>
      </main>
    </div>
  )
}
