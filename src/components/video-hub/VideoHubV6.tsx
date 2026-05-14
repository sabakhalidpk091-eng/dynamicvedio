// @ts-nocheck
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  Play, Pause, Volume2, Maximize, Settings, ChevronRight,
  MessageSquare, ThumbsUp, ThumbsDown, Share2, Bookmark, Search, Bell, User, Sun, Moon
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Avatar, AvatarFallback } from '@/components/ui/avatar'
import { Separator } from '@/components/ui/separator'
import { videoData, type VideoItem } from '@/lib/video-data'
import { useVideos } from '@/hooks/use-videos'
import { useComments } from '@/hooks/use-comments'

type Theme = 'dark' | 'light'

const s = {
  dark: {
    root: 'bg-[#0a0e1a] text-white font-sans',
    header: 'bg-[#0a0e1a]/95 backdrop-blur-md border-b border-white/5',
    logo: 'text-white tracking-tighter',
    input: 'bg-[#161b22] border-white/10 text-white placeholder:text-gray-500 focus:border-blue-500/50',
    main: 'bg-[#0a0e1a]',
    videoInfo: 'bg-[#0a0e1a]',
    title: 'text-white tracking-tight',
    views: 'text-[#8b949e]',
    btnOutline: 'border-white/10 text-white hover:bg-white/10',
    separator: 'bg-white/5',
    instructorName: 'text-[#8b949e] text-sm',
    instructorSub: 'text-[#8b949e]/70',
    commentUser: 'text-white font-medium',
    commentText: 'text-[#c9d1d9]',
    commentTime: 'text-[#8b949e]',
    commentLikes: 'text-[#8b949e]',
    sidebar: 'bg-[#0a0e1a] border-l border-white/5',
    sidebarTitle: 'text-white font-bold text-xl tracking-tight mb-6',
    thumbBg: 'bg-[#161b22] group-hover:bg-[#1c2128]',
    recTitle: 'text-[#f0f6fc] font-semibold text-sm leading-snug group-hover:text-blue-400 transition-colors',
    recSub: 'text-[#8b949e] text-xs mt-1',
    recViews: 'text-[#8b949e] text-xs',
    chevron: 'text-white/10',
    toggleBtn: 'bg-white/5 border-white/10 text-white hover:bg-white/10',
  },
  light: {
    root: 'bg-gray-50 text-gray-900',
    header: 'bg-white border-b border-gray-200',
    logo: 'text-gray-900',
    input: 'bg-gray-100 border-gray-300 text-gray-900 placeholder:text-gray-400 focus:border-blue-400',
    main: 'bg-gray-50',
    videoInfo: 'bg-white',
    title: 'text-gray-900',
    views: 'text-gray-500',
    btnOutline: 'border-slate-900/20 !bg-slate-900 !text-white hover:!bg-slate-800 hover:!text-white',
    separator: 'bg-gray-200',
    instructorName: 'text-gray-900',
    instructorSub: 'text-gray-500',
    commentUser: 'text-gray-900',
    commentText: 'text-gray-700',
    commentTime: 'text-gray-400',
    commentLikes: 'text-gray-400',
    sidebar: 'bg-white border-l border-gray-200',
    sidebarTitle: 'text-gray-900',
    thumbBg: 'bg-gray-100 group-hover:bg-gray-200',
    recTitle: 'text-gray-900 group-hover:text-blue-600',
    recSub: 'text-gray-500',
    recViews: 'text-gray-400',
    chevron: 'text-gray-400',
    toggleBtn: 'bg-white border-gray-300 text-gray-700 hover:bg-gray-50',
  }
}

export default function VideoHubV6() {
  const { videos, isLoading: videosLoading, error: videosError, likeVideo, dislikeVideo, saveVideo } = useVideos()
  const [theme, setTheme] = useState<Theme>('dark')
  const [currentVideo, setCurrentVideo] = useState<VideoItem>(videoData[0])
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isLiked, setIsLiked] = useState(false)
  const [isDisliked, setIsDisliked] = useState(false)
  const [isBookmarked, setIsBookmarked] = useState(false)
  const [searchQuery, setSearchQuery] = useState('')
  const [category, setCategory] = useState<string>('All')
  const [progress, setProgress] = useState(0)
  const [currentTime, setCurrentTime] = useState('0:00')
  const [showYoutubePlayer, setShowYoutubePlayer] = useState(false)
  const [newComment, setNewComment] = useState('')
  const { comments, addComment, likeComment } = useComments(currentVideo.id)
  const t = s[theme]

  useEffect(() => {
    try {
      const savedTheme = window.localStorage.getItem('v6-theme') as Theme | null
      if (savedTheme === 'dark' || savedTheme === 'light') setTheme(savedTheme)
    } catch {
      // ignore
    }
  }, [])

  useEffect(() => {
    if (!videos.length) return
    console.log("Videos loaded from backend:", videos)

    try {
      const savedId = window.localStorage.getItem('v6-currentVideoId')
      if (savedId) {
        const found = videos.find(v => String(v.id) === String(savedId))
        if (found) {
          setCurrentVideo(found)
          return
        }
      }
    } catch (e) {
      console.error("Storage error", e)
    }

    const firstVideo = videos[0]
    console.log("Setting current video to:", firstVideo)
    setCurrentVideo(firstVideo)
  }, [videos])

  useEffect(() => {
    try {
      window.localStorage.setItem('v6-theme', theme)
    } catch {
      // ignore
    }
  }, [theme])

  useEffect(() => {
    try {
      window.localStorage.setItem('v6-currentVideoId', currentVideo.id)
    } catch {
      // ignore
    }
    setIsLiked(false)
    setIsBookmarked(false)
    setIsPlaying(false)
    setProgress(0)
    setCurrentTime('0:00')
    setShowYoutubePlayer(false)
  }, [currentVideo.id])

  const categories = useMemo(() => {
    const set = new Set(videos.map(v => v.category))
    return ['All', ...Array.from(set)]
  }, [videos])

  const filteredVideos = useMemo(() => {
    const q = searchQuery.trim().toLowerCase()
    return videos.filter(v => {
      if (v.id === currentVideo.id) return false
      if (category !== 'All' && v.category !== category) return false
      if (!q) return true
      return v.title.toLowerCase().includes(q) || v.instructor.toLowerCase().includes(q)
    })
  }, [category, currentVideo.id, searchQuery, videos])

  const formatTime = (sec: number) => `${Math.floor(sec / 60)}:${Math.floor(sec % 60).toString().padStart(2, '0')}`

  const getYoutubeId = (url: string) => {
    if (!url) return null
    const trimmed = url.trim()
    const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?v=)|(shorts\/)|(\?v=)|(\&v=))([^#\&\?]*).*/
    const match = trimmed.match(regExp)
    return (match && match[10].length === 11) ? match[10] : null
  }

  const youtubeId = getYoutubeId(currentVideo?.videoUrl || "")
  const isYoutube = Boolean(youtubeId)
  const youtubeEmbedUrl = youtubeId ? `https://www.youtube.com/embed/${youtubeId}` : ""
  const youtubeThumb = youtubeId ? `https://img.youtube.com/vi/${youtubeId}/hqdefault.jpg` : null

  const togglePlay = () => {
    if (isYoutube) return
    const el = videoRef.current
    if (!el) return
    if (el.paused) {
      el.play().catch(err => console.error("Video play failed:", err))
      setIsPlaying(true)
    } else {
      el.pause()
      setIsPlaying(false)
    }
  }

  const handleDownload = () => {}

  return (
    <div className={`flex flex-col h-screen transition-colors duration-300 ${t.root}`}>
      {/* Header */}
      <header className={`flex items-center justify-between px-6 py-3 z-10 ${t.header}`}>
        <div className={`text-2xl font-bold ${t.logo}`}>
          <span className="text-blue-500">▶</span> LearnTube
        </div>
        <div className="flex-1 max-w-xl mx-8">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <Input
              placeholder="Search courses..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className={`pl-10 ${t.input}`}
            />
          </div>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            className={`flex items-center gap-2 px-3 py-1.5 rounded-lg border text-sm font-medium transition-all ${t.toggleBtn}`}
          >
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            <span className="hidden sm:inline">{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </button>
          <Button variant="ghost" size="icon" className="text-gray-400 hover:text-blue-500">
            <Bell className="w-5 h-5" />
          </Button>
          <Avatar className="w-8 h-8">
          <AvatarFallback className="bg-blue-700 text-white text-sm">U</AvatarFallback>
          </Avatar>
        </div>
      </header>

      {/* Body */}
      <div className="flex flex-1 overflow-hidden">
        {/* Video + Info */}
        <div className={`flex-1 overflow-y-auto ${t.main}`}>
          {/* Category chips */}
          <div className={`px-6 pt-4 ${t.main}`}>
            {(videosLoading || videosError) && (
              <div className={`mb-3 text-xs ${theme === 'dark' ? 'text-blue-300/80' : 'text-blue-700'}`}>
                {videosLoading ? 'Loading videos from the backend...' : videosError}
              </div>
            )}
            <div className="flex flex-wrap gap-2">
              {categories.map(c => (
                <button
                  key={c}
                  onClick={() => setCategory(c)}
                  className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    c === category ? 'bg-white text-black' : 'bg-white/10 text-white hover:bg-white/20'
                  }`}
                >
                  {c}
                </button>
              ))}
            </div>
          </div>

          {/* Player */}
          <div className="flex justify-center px-6 pt-4">
          <div className="bg-black w-full max-w-3xl aspect-video relative group rounded-xl overflow-hidden">
            {isYoutube ? (
              showYoutubePlayer ? (
                <iframe
                  key={currentVideo.id}
                  src={youtubeEmbedUrl}
                  className="w-full h-full"
                  allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                  allowFullScreen
                />
              ) : (
                <button
                  type="button"
                  onClick={() => setShowYoutubePlayer(true)}
                  className="w-full h-full relative"
                >
                  {youtubeThumb ? (
                    <img
                      src={youtubeThumb}
                      alt={currentVideo.title}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-white/70 text-sm">
                      Preview unavailable
                    </div>
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/40 via-black/10 to-transparent" />
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-16 h-16 rounded-full bg-blue-700/90 flex items-center justify-center shadow-lg">
                      <Play className="w-7 h-7 text-white ml-0.5" />
                    </div>
                  </div>
                </button>
              )
            ) : (
              <video
                key={currentVideo.id}
                ref={videoRef}
                src={currentVideo.videoUrl}
                className="w-full h-full object-cover"
                poster={currentVideo.thumbnail}
                onPlay={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                onTimeUpdate={() => {
                  const el = videoRef.current
                  if (!el || !el.duration) return
                  setProgress((el.currentTime / el.duration) * 100)
                  setCurrentTime(formatTime(el.currentTime))
                }}
                onEnded={() => {
                  setIsPlaying(false)
                  const next = filteredVideos[0]
                  if (next) setCurrentVideo(next)
                }}
                playsInline
                controls={false}
              />
            )}
            {/* Controls — only show for non-YouTube */}
            {!isYoutube && (
              <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-4 opacity-0 group-hover:opacity-100 transition-opacity">
                <div className="w-full h-1 bg-gray-600 rounded-full mb-3 cursor-pointer">
                  <div className="h-full bg-blue-500 rounded-full relative" style={{ width: `${progress}%` }}>
                    <div className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-blue-500 rounded-full" />
                  </div>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Button variant="ghost" size="icon" className="text-white hover:text-blue-300 w-8 h-8" onClick={togglePlay}>
                      {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                    </Button>
                    <Volume2 className="w-5 h-5 text-white cursor-pointer" />
                    <span className="text-sm text-gray-300">{currentTime} / {currentVideo.duration}</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <Settings className="w-5 h-5 text-white cursor-pointer" />
                    <Maximize className="w-5 h-5 text-white cursor-pointer" />
                  </div>
                </div>
              </div>
            )}
          </div>
          </div>

          {/* Info */}
          <div className={`p-6 ${t.videoInfo}`}>
            <div className="mb-4">
              <Badge className="bg-blue-700 text-white mb-2">{currentVideo.category}</Badge>
              <h1 className={`text-xl font-bold ${t.title}`}>{currentVideo.title}</h1>
              <p className={`text-sm mt-1 ${t.views}`}>{currentVideo.views} views</p>
              <p className={`text-sm mt-4 leading-relaxed ${t.views}`}>{currentVideo.description}</p>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 mb-6">
              <div className="flex items-center bg-transparent rounded-lg border border-gray-700 overflow-hidden">
                <Button
                  variant="ghost" size="sm"
                  className={`border-none rounded-none px-4 h-9 ${isLiked ? 'text-blue-500 bg-blue-500/10' : 'text-gray-400 hover:text-white'}`}
                  onClick={async () => {
                    if (!isLiked) {
                      const success = await likeVideo(currentVideo.id)
                      if (success) {
                        setIsLiked(true)
                        if (isDisliked) setIsDisliked(false)
                      }
                    }
                  }}
                >
                  <ThumbsUp className={`w-4 h-4 mr-2 ${isLiked ? 'fill-current' : ''}`} />
                  {currentVideo.likes}
                </Button>
                <div className="w-[1px] h-4 bg-gray-700" />
                <Button
                  variant="ghost" size="sm"
                  className={`border-none rounded-none px-4 h-9 ${isDisliked ? 'text-red-500 bg-red-500/10' : 'text-gray-400 hover:text-white'}`}
                  onClick={async () => {
                    if (!isDisliked) {
                      const success = await dislikeVideo(currentVideo.id)
                      if (success) {
                        setIsDisliked(true)
                        if (isLiked) setIsLiked(false)
                      }
                    }
                  }}
                >
                  <ThumbsDown className={`w-4 h-4 ${isDisliked ? 'fill-current' : ''}`} />
                  {currentVideo.dislikes}
                </Button>
              </div>

              <Button variant="outline" size="sm" className={t.btnOutline} onClick={() => {
                const url = isYoutube
                  ? `https://www.youtube.com/watch?v=${youtubeId}`
                  : currentVideo.videoUrl
                window.open(url, '_blank')
              }}>
                <Play className="w-4 h-4 mr-2" />Watch
              </Button>

              <Button variant="outline" size="sm" className={t.btnOutline} onClick={() => {
                const url = isYoutube
                  ? `https://www.youtube.com/watch?v=${youtubeId}`
                  : currentVideo.videoUrl
                navigator.clipboard.writeText(url)
                alert("Link copied to clipboard!")
              }}>
                <Share2 className="w-4 h-4 mr-2" />Share
              </Button>
              <Button
                variant={isBookmarked ? 'default' : 'outline'} size="sm"
                className={isBookmarked ? 'bg-yellow-600 border-yellow-600 text-white' : t.btnOutline}
                onClick={async () => {
                  if (!isBookmarked) {
                    const success = await saveVideo(currentVideo.id)
                    if (success) setIsBookmarked(true)
                  }
                }}
              >
                <Bookmark className={`w-4 h-4 mr-2 ${isBookmarked ? 'fill-current' : ''}`} />Save
              </Button>
            </div>

            <Separator className={`mb-6 ${t.separator}`} />

            {/* Instructor */}
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center gap-3">
                <Avatar className="w-10 h-10">
                  <AvatarFallback className="bg-gradient-to-br from-purple-500 to-blue-500 text-white">
                    {currentVideo.instructor[0]}
                  </AvatarFallback>
                </Avatar>
                <div>
                  <h3 className={`font-semibold ${t.instructorName}`}>{currentVideo.instructor}</h3>
                  <p className={`text-sm ${t.instructorSub}`}>Senior Developer & Educator</p>
                </div>
              </div>
              <Button className="bg-blue-700 hover:bg-blue-800 text-white">Subscribe</Button>
            </div>

            {/* Comments */}
            <div>
              <h3 className={`font-semibold mb-4 flex items-center gap-2 ${t.title}`}>
                <MessageSquare className="w-5 h-5" />Comments ({comments.length})
              </h3>
              <form 
                onSubmit={async (e) => {
                  e.preventDefault()
                  if (!newComment.trim()) return
                  await addComment(newComment)
                  setNewComment('')
                }}
                className="flex gap-3 mb-6"
              >
                <Avatar className="w-8 h-8">
                  <AvatarFallback className="bg-gray-500 text-white text-xs">
                    <User className="w-4 h-4" />
                  </AvatarFallback>
                </Avatar>
                <div className="flex-1 flex gap-2">
                  <Input 
                    placeholder="Add a comment..." 
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    className={t.input} 
                  />
                  <Button type="submit" size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">Post</Button>
                </div>
              </form>

              <div className="space-y-6">
                {comments.length === 0 && (
                  <p className={`text-sm italic ${t.views}`}>No comments yet. Be the first to comment!</p>
                )}
                {comments.map((c) => (
                  <div key={c.id} className="flex gap-3 group">
                    <Avatar className="w-9 h-9">
                      <AvatarFallback className="bg-gradient-to-br from-indigo-500 to-purple-500 text-white text-xs">
                        {c.user[0]}
                      </AvatarFallback>
                    </Avatar>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className={`text-sm font-bold ${t.commentUser}`}>{c.user}</span>
                        <span className={`text-[11px] ${t.commentTime}`}>
                          {new Date(c.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p className={`text-sm leading-relaxed ${t.commentText}`}>{c.text}</p>
                      <div className="flex items-center gap-4 mt-2">
                        <button 
                          onClick={() => likeComment(c.id)}
                          className={`flex items-center gap-1.5 text-xs transition-colors hover:text-blue-500 ${t.commentLikes}`}
                        >
                          <ThumbsUp className="w-3.5 h-3.5" />
                          <span>{c.likes}</span>
                        </button>
                        <button className={`text-xs hover:text-white transition-colors ${t.commentLikes}`}>Reply</button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Recommendations */}
        <div className={`w-80 overflow-y-auto p-4 ${t.sidebar}`}>
          <h2 className={`font-semibold mb-4 ${t.sidebarTitle}`}>Up Next</h2>
          <div className="space-y-3">
            {filteredVideos.map((video) => (
              <div key={video.id} className="flex gap-3 cursor-pointer group" onClick={() => setCurrentVideo(video)}>
                <div className={`w-32 aspect-video rounded-lg overflow-hidden flex-shrink-0 transition-colors relative ${t.thumbBg}`}>
                  <img
                    src={video.thumbnail}
                    alt={video.title}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                  <div className="absolute bottom-1 right-1 bg-black/80 text-white text-[10px] px-1 rounded font-mono">
                    {video.duration}
                  </div>
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className={`text-sm font-medium line-clamp-2 transition-colors ${t.recTitle}`}>
                    {video.title}
                  </h4>
                  <p className={`text-xs mt-1 ${t.recSub}`}>{video.instructor}</p>
                  <p className={`text-xs ${t.recViews}`}>{video.views} views</p>
                </div>
                <ChevronRight className={`w-4 h-4 flex-shrink-0 mt-1 ${t.chevron}`} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}
