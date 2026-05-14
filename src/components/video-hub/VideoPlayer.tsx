

import { useState, useRef, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import { Play, Pause, Volume2, VolumeX, Maximize, Loader2, BookOpen, FileText, Code, ExternalLink, CheckCircle2, Clock, Users, BarChart3, ThumbsUp, ThumbsDown, MessageCircle, Download, Share2, BookmarkPlus } from "lucide-react"
import { useTheme, themeStyles } from "./theme-context"
import type { VideoItem } from "@/lib/video-data"

interface VideoPlayerProps {
  video: VideoItem | null
}

function VideoSkeleton() {
  const { theme } = useTheme()
  const styles = themeStyles[theme]

  return (
    <div className={`relative w-full aspect-video rounded-2xl overflow-hidden ${styles.muted}`}>
      <div className="absolute inset-0 flex items-center justify-center">
        <motion.div
          className="w-16 h-16 rounded-full border-4 border-neutral-600 border-t-white"
          animate={{ rotate: 360 }}
          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
        />
      </div>
      <motion.div
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent"
        animate={{ x: ["-100%", "100%"] }}
        transition={{ duration: 1.5, repeat: Infinity, ease: "linear" }}
      />
    </div>
  )
}

function LessonOverlay({ video }: { video: VideoItem }) {
  const { theme } = useTheme()
  const styles = themeStyles[theme]
  const [isVisible, setIsVisible] = useState(false)

  useEffect(() => {
    setIsVisible(false)
    const timer = setTimeout(() => setIsVisible(true), 1000)
    return () => clearTimeout(timer)
  }, [video.id])

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          transition={{ duration: 0.4, ease: "easeOut" }}
          className={`absolute top-4 left-4 px-4 py-2 rounded-full ${styles.glass} ${styles.border} border flex items-center gap-2`}
        >
          <BookOpen className="w-4 h-4" />
          <span className="text-sm font-medium">
            Lesson {video.lessonNumber} of {video.totalLessons}
          </span>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

function SocialActionsBar({ video }: { video: VideoItem }) {
  const { theme } = useTheme()
  const styles = themeStyles[theme]
  const [liked, setLiked] = useState(false)
  const [disliked, setDisliked] = useState(false)
  const [saved, setSaved] = useState(false)
  const [showComments, setShowComments] = useState(false)
  const [comment, setComment] = useState("")
  const [comments, setComments] = useState([
    { id: 1, user: "Ali Hassan", avatar: "AH", text: "Bohat zabardast lesson hai, samajh aa gaya!", time: "2 hours ago", likes: 12 },
    { id: 2, user: "Fatima Khan", avatar: "FK", text: "Sir please Python ka course bhi bana dein", time: "5 hours ago", likes: 8 },
    { id: 3, user: "Ahmed Raza", avatar: "AR", text: "This helped me understand hooks finally. Thank you!", time: "1 day ago", likes: 24 },
  ])

  const handleLike = () => {
    if (disliked) setDisliked(false)
    setLiked(!liked)
  }

  const handleDislike = () => {
    if (liked) setLiked(false)
    setDisliked(!disliked)
  }

  const handleAddComment = () => {
    if (comment.trim()) {
      setComments([
        { id: Date.now(), user: "You", avatar: "YO", text: comment, time: "Just now", likes: 0 },
        ...comments
      ])
      setComment("")
    }
  }

  const handleDownload = () => {
    const link = document.createElement("a")
    link.href = video.videoUrl
    link.download = `${video.title}.mp4`
    link.click()
  }

  return (
    <div className="mt-4">
      {/* Action Buttons Row */}
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        animate={{ opacity: 1, y: 0 }}
        className={`flex flex-wrap items-center justify-between gap-3 p-4 rounded-xl ${styles.card} ${styles.border} border`}
      >
        {/* Left: Like/Dislike */}
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleLike}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-full font-medium text-sm transition-all ${
              liked 
                ? "bg-blue-600 text-white" 
                : `${styles.muted} ${styles.mutedForeground} hover:opacity-80`
            }`}
          >
            <ThumbsUp className={`w-4 h-4 ${liked ? "fill-current" : ""}`} />
            <span>{video.likes ? (liked ? video.likes + 1 : video.likes) : (liked ? "1" : "0")}K</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleDislike}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-full font-medium text-sm transition-all ${
              disliked 
                ? "bg-red-600 text-white" 
                : `${styles.muted} ${styles.mutedForeground} hover:opacity-80`
            }`}
          >
            <ThumbsDown className={`w-4 h-4 ${disliked ? "fill-current" : ""}`} />
            <span>{video.dislikes || 0}</span>
          </motion.button>
        </div>

        {/* Center: Comments */}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setShowComments(!showComments)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-full font-medium text-sm transition-all ${
            showComments 
              ? `${styles.accent} ${styles.accentForeground}` 
              : `${styles.muted} ${styles.mutedForeground} hover:opacity-80`
          }`}
        >
          <MessageCircle className="w-4 h-4" />
          <span>Comments</span>
          <span className={`px-2 py-0.5 rounded-full text-xs ${showComments ? "bg-white/20" : styles.glass}`}>
            {comments.length}
          </span>
        </motion.button>

        {/* Right: Download, Share, Save */}
        <div className="flex items-center gap-2">
          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setSaved(!saved)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-full font-medium text-sm transition-all ${
              saved 
                ? "bg-amber-500 text-white" 
                : `${styles.muted} ${styles.mutedForeground} hover:opacity-80`
            }`}
          >
            <BookmarkPlus className={`w-4 h-4 ${saved ? "fill-current" : ""}`} />
            <span className="hidden sm:inline">{saved ? "Saved" : "Save"}</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-full font-medium text-sm ${styles.muted} ${styles.mutedForeground} hover:opacity-80 transition-all`}
          >
            <Share2 className="w-4 h-4" />
            <span className="hidden sm:inline">Share</span>
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={handleDownload}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-full font-medium text-sm transition-all bg-emerald-600 text-white hover:bg-emerald-700`}
          >
            <Download className="w-4 h-4" />
            <span className="hidden sm:inline">Download</span>
          </motion.button>
        </div>
      </motion.div>

      {/* Comments Section */}
      <AnimatePresence>
        {showComments && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className={`mt-3 p-4 rounded-xl ${styles.card} ${styles.border} border overflow-hidden`}
          >
            {/* Add Comment */}
            <div className="flex gap-3 mb-4">
              <div className={`w-10 h-10 rounded-full ${styles.accent} flex items-center justify-center shrink-0`}>
                <span className={`text-sm font-bold ${styles.accentForeground}`}>YO</span>
              </div>
              <div className="flex-1">
                <input
                  type="text"
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleAddComment()}
                  placeholder="Add a comment..."
                  className={`w-full px-4 py-3 rounded-xl ${styles.glass} ${styles.border} border ${styles.cardForeground} placeholder:${styles.mutedForeground} focus:outline-none focus:ring-2 focus:ring-blue-500/50 text-sm`}
                />
              </div>
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={handleAddComment}
                disabled={!comment.trim()}
                className={`px-4 py-2 rounded-xl font-medium text-sm transition-all ${
                  comment.trim() 
                    ? "bg-blue-600 text-white hover:bg-blue-700" 
                    : `${styles.muted} ${styles.mutedForeground} cursor-not-allowed`
                }`}
              >
                Post
              </motion.button>
            </div>

            {/* Comments List */}
            <div className="space-y-4 max-h-64 overflow-y-auto">
              {comments.map((c, index) => (
                <motion.div
                  key={c.id}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.05 }}
                  className="flex gap-3"
                >
                  <div className={`w-9 h-9 rounded-full ${styles.muted} flex items-center justify-center shrink-0`}>
                    <span className={`text-xs font-bold ${styles.mutedForeground}`}>{c.avatar}</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2">
                      <span className={`text-sm font-semibold ${styles.cardForeground}`}>{c.user}</span>
                      <span className={`text-xs ${styles.mutedForeground}`}>{c.time}</span>
                    </div>
                    <p className={`text-sm mt-1 ${styles.mutedForeground}`}>{c.text}</p>
                    <div className="flex items-center gap-3 mt-2">
                      <button className={`flex items-center gap-1 text-xs ${styles.mutedForeground} hover:opacity-70`}>
                        <ThumbsUp className="w-3 h-3" />
                        {c.likes}
                      </button>
                      <button className={`text-xs ${styles.mutedForeground} hover:opacity-70`}>Reply</button>
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function VideoInfo({ video }: { video: VideoItem }) {
  const { theme } = useTheme()
  const styles = themeStyles[theme]

  const difficultyColor = {
    Beginner: theme === "white" 
      ? "bg-emerald-100 text-emerald-700" 
      : theme === "darkblue"
      ? "bg-emerald-600/30 text-emerald-300"
      : "bg-emerald-500/20 text-emerald-400",
    Intermediate: theme === "white" 
      ? "bg-amber-100 text-amber-700" 
      : theme === "darkblue"
      ? "bg-amber-600/30 text-amber-300"
      : "bg-amber-500/20 text-amber-400",
    Advanced: theme === "white" 
      ? "bg-rose-100 text-rose-700" 
      : theme === "darkblue"
      ? "bg-rose-600/30 text-rose-300"
      : "bg-rose-500/20 text-rose-400"
  }

  const resourceIcon = {
    pdf: <FileText className="w-4 h-4" />,
    code: <Code className="w-4 h-4" />,
    link: <ExternalLink className="w-4 h-4" />
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      key={video.id}
      transition={{ duration: 0.4, delay: 0.1 }}
      className={`mt-5 p-6 rounded-2xl ${styles.card} ${styles.border} border`}
    >
      {/* Header with instructor and meta */}
      <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
        <div className="flex-1">
          {/* Category and difficulty */}
          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${styles.accent} ${styles.accentForeground}`}>
              {video.category}
            </span>
            <span className={`px-3 py-1 rounded-full text-xs font-semibold ${difficultyColor[video.difficulty]}`}>
              {video.difficulty}
            </span>
          </div>

          {/* Title */}
          <h2 className={`text-xl sm:text-2xl font-bold tracking-tight ${styles.cardForeground}`}>
            {video.title}
          </h2>

          {/* Description */}
          <p className={`mt-3 text-sm leading-relaxed ${styles.mutedForeground}`}>
            {video.description}
          </p>

          {/* Stats row */}
          <div className={`flex flex-wrap items-center gap-4 mt-4 text-xs ${styles.mutedForeground}`}>
            <span className="flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5" />
              {video.duration}
            </span>
            <span className="flex items-center gap-1.5">
              <Users className="w-3.5 h-3.5" />
              {video.views} views
            </span>
            <span className="flex items-center gap-1.5">
              <BarChart3 className="w-3.5 h-3.5" />
              Lesson {video.lessonNumber}/{video.totalLessons}
            </span>
            <span>Updated {video.updatedAt}</span>
          </div>
        </div>

        {/* Instructor card */}
        <div className={`flex items-center gap-3 p-3 rounded-xl ${styles.muted} shrink-0`}>
          <div className={`w-10 h-10 rounded-full ${styles.accent} flex items-center justify-center`}>
            <span className={`text-sm font-bold ${styles.accentForeground}`}>{video.instructorAvatar}</span>
          </div>
          <div>
            <p className={`text-sm font-semibold ${styles.cardForeground}`}>{video.instructor}</p>
            <p className={`text-xs ${styles.mutedForeground}`}>Instructor</p>
          </div>
        </div>
      </div>

      {/* Learning points and resources */}
      <div className="grid sm:grid-cols-2 gap-6 mt-6 pt-6 border-t" style={{ borderColor: "inherit" }}>
        {/* What you&apos;ll learn */}
        <div>
          <h3 className={`text-sm font-semibold mb-3 flex items-center gap-2 ${styles.cardForeground}`}>
            <CheckCircle2 className="w-4 h-4 text-emerald-500" />
            {"What you'll learn"}
          </h3>
          <ul className="space-y-2">
            {video.learningPoints.map((point, i) => (
              <motion.li
                key={i}
                initial={{ opacity: 0, x: -10 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: 0.2 + i * 0.1 }}
                className={`text-sm flex items-start gap-2 ${styles.mutedForeground}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${styles.accent}`} />
                {point}
              </motion.li>
            ))}
          </ul>
        </div>

        {/* Resources */}
        <div>
          <h3 className={`text-sm font-semibold mb-3 flex items-center gap-2 ${styles.cardForeground}`}>
            <FileText className="w-4 h-4" />
            Lesson Resources
          </h3>
          <div className="flex flex-wrap gap-2">
            {video.resources.map((resource, i) => (
              <motion.button
                key={i}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.3 + i * 0.1 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                className={`flex items-center gap-2 px-3 py-2 rounded-lg text-xs font-medium transition-colors ${styles.glass} ${styles.border} border hover:opacity-80 ${styles.mutedForeground}`}
              >
                {resourceIcon[resource.type]}
                {resource.title}
              </motion.button>
            ))}
          </div>
        </div>
      </div>
    </motion.div>
  )
}

export function VideoPlayer({ video }: VideoPlayerProps) {
  const { theme } = useTheme()
  const styles = themeStyles[theme]
  const videoRef = useRef<HTMLVideoElement>(null)
  const [isPlaying, setIsPlaying] = useState(false)
  const [isMuted, setIsMuted] = useState(true)
  const [isLoading, setIsLoading] = useState(true)
  const [progress, setProgress] = useState(0)
  const [currentTime, setCurrentTime] = useState("0:00")

  useEffect(() => {
    if (videoRef.current) {
      setIsLoading(true)
      videoRef.current.load()
    }
  }, [video?.videoUrl])

  const handleLoadedData = () => {
    setIsLoading(false)
    if (videoRef.current) {
      videoRef.current.play()
      setIsPlaying(true)
    }
  }

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) {
        videoRef.current.pause()
      } else {
        videoRef.current.play()
      }
      setIsPlaying(!isPlaying)
    }
  }

  const toggleMute = () => {
    if (videoRef.current) {
      videoRef.current.muted = !isMuted
      setIsMuted(!isMuted)
    }
  }

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60)
    const secs = Math.floor(seconds % 60)
    return `${mins}:${secs.toString().padStart(2, "0")}`
  }

  const handleTimeUpdate = () => {
    if (videoRef.current) {
      const progress = (videoRef.current.currentTime / videoRef.current.duration) * 100
      setProgress(progress)
      setCurrentTime(formatTime(videoRef.current.currentTime))
    }
  }

  const handleFullscreen = () => {
    if (videoRef.current) {
      videoRef.current.requestFullscreen()
    }
  }

  const handleSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (videoRef.current) {
      const rect = e.currentTarget.getBoundingClientRect()
      const percent = (e.clientX - rect.left) / rect.width
      videoRef.current.currentTime = percent * videoRef.current.duration
    }
  }

  if (!video) {
    return (
      <div className={`relative w-full aspect-video rounded-2xl overflow-hidden ${styles.card} flex items-center justify-center`}>
        <div className="text-center">
          <BookOpen className={`w-12 h-12 mx-auto mb-3 ${styles.mutedForeground}`} />
          <p className={styles.mutedForeground}>Select a lesson to start learning</p>
        </div>
      </div>
    )
  }

  return (
    <div className="flex flex-col">
      {/* Video Container with better aspect ratio */}
      <div className={`relative w-full aspect-video rounded-2xl overflow-hidden shadow-2xl ${styles.glow}`}>
        <AnimatePresence mode="wait">
          <motion.div
            key={video.id}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            className="absolute inset-0"
          >
            {isLoading && <VideoSkeleton />}
            
            <video
              ref={videoRef}
              className={`w-full h-full object-cover transition-opacity duration-300 ${isLoading ? "opacity-0" : "opacity-100"}`}
              muted={isMuted}
              loop
              playsInline
              onLoadedData={handleLoadedData}
              onTimeUpdate={handleTimeUpdate}
              onWaiting={() => setIsLoading(true)}
              onCanPlay={() => setIsLoading(false)}
            >
              <source src={video.videoUrl} type="video/mp4" />
            </video>

            {/* Lesson indicator overlay */}
            {!isLoading && <LessonOverlay video={video} />}

            {/* Loading spinner */}
            <AnimatePresence>
              {isLoading && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 flex items-center justify-center bg-black/30"
                >
                  <Loader2 className="w-12 h-12 text-white animate-spin" />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Controls Overlay */}
            <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-transparent opacity-0 hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end">
              {/* Progress Bar */}
              <div className="px-4 mb-2">
                <div 
                  className="h-1.5 bg-white/30 rounded-full overflow-hidden cursor-pointer group"
                  onClick={handleSeek}
                >
                  <motion.div
                    className="h-full bg-white rounded-full relative"
                    style={{ width: `${progress}%` }}
                  >
                    <span className="absolute right-0 top-1/2 -translate-y-1/2 w-3 h-3 bg-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity" />
                  </motion.div>
                </div>
              </div>

              {/* Control Buttons */}
              <div className="px-4 pb-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <button
                    onClick={togglePlay}
                    className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors"
                  >
                    {isPlaying ? (
                      <Pause className="w-5 h-5 text-white" />
                    ) : (
                      <Play className="w-5 h-5 text-white ml-0.5" />
                    )}
                  </button>
                  <button
                    onClick={toggleMute}
                    className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors"
                  >
                    {isMuted ? (
                      <VolumeX className="w-5 h-5 text-white" />
                    ) : (
                      <Volume2 className="w-5 h-5 text-white" />
                    )}
                  </button>
                  <span className="text-white text-sm font-medium ml-2">
                    {currentTime} / {video.duration}
                  </span>
                </div>
                <button
                  onClick={handleFullscreen}
                  className="w-10 h-10 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center hover:bg-white/30 transition-colors"
                >
                  <Maximize className="w-5 h-5 text-white" />
                </button>
              </div>
            </div>
          </motion.div>
        </AnimatePresence>
</div>
      
      {/* Social Actions Bar */}
      <SocialActionsBar video={video} />

      {/* Video Info Section */}
      <VideoInfo video={video} />
    </div>
  )
}
