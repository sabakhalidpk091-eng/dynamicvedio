

import { useState, useMemo } from "react"
import { motion } from "framer-motion"
import { Search, Clock, Play, BookOpen, GraduationCap } from "lucide-react"
import { useTheme, themeStyles } from "./theme-context"
import type { VideoItem } from "@/lib/video-data"

interface SearchSidebarProps {
  videos: VideoItem[]
  selectedId: string | null
  onSelect: (video: VideoItem) => void
}

export function SearchSidebar({ videos, selectedId, onSelect }: SearchSidebarProps) {
  const { theme } = useTheme()
  const styles = themeStyles[theme]
  const [searchQuery, setSearchQuery] = useState("")
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null)

  const categories = useMemo(() => {
    const cats = new Set(videos.map(v => v.category))
    return Array.from(cats)
  }, [videos])

  const filteredVideos = useMemo(() => {
    return videos.filter(video => {
      const matchesSearch = video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           video.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           video.instructor.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesCategory = !selectedCategory || video.category === selectedCategory
      return matchesSearch && matchesCategory
    })
  }, [videos, searchQuery, selectedCategory])

  const totalLessons = videos.length
  const completedCount = 0 // Can be made dynamic later

  const difficultyColor = {
    Beginner: theme === "white" ? "bg-emerald-100 text-emerald-700" : "bg-emerald-500/20 text-emerald-400",
    Intermediate: theme === "white" ? "bg-amber-100 text-amber-700" : "bg-amber-500/20 text-amber-400",
    Advanced: theme === "white" ? "bg-rose-100 text-rose-700" : "bg-rose-500/20 text-rose-400"
  }

  return (
    <div className="h-full flex flex-col">
      {/* Course Header */}
      <div className={`p-4 ${styles.glass} ${styles.border} border-b`}>
        <div className="flex items-center gap-3 mb-4">
          <div className={`w-10 h-10 rounded-xl ${styles.accent} flex items-center justify-center`}>
            <GraduationCap className={`w-5 h-5 ${styles.accentForeground}`} />
          </div>
          <div>
            <h2 className={`font-semibold ${styles.cardForeground}`}>React Masterclass</h2>
            <p className={`text-xs ${styles.mutedForeground}`}>{totalLessons} lessons</p>
          </div>
        </div>

        {/* Progress bar */}
        <div className="mb-4">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className={styles.mutedForeground}>Course Progress</span>
            <span className={styles.mutedForeground}>{completedCount}/{totalLessons}</span>
          </div>
          <div className={`h-1.5 rounded-full ${styles.muted} overflow-hidden`}>
            <div 
              className={`h-full rounded-full ${styles.accent} transition-all duration-300`}
              style={{ width: `${(completedCount / totalLessons) * 100}%` }}
            />
          </div>
        </div>

        {/* Search Bar */}
        <div className={`relative rounded-xl ${styles.glass} ${styles.border} border overflow-hidden`}>
          <Search className={`absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 ${styles.mutedForeground}`} />
          <input
            type="text"
            placeholder="Search lessons..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className={`w-full pl-10 pr-4 py-2.5 bg-transparent ${styles.foreground} text-sm focus:outline-none`}
          />
        </div>

        {/* Category Pills */}
        <div className="flex flex-wrap gap-2 mt-3">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${
              selectedCategory === null
                ? `${styles.accent} ${styles.accentForeground}`
                : `${styles.muted} ${styles.mutedForeground} hover:opacity-80`
            }`}
          >
            All
          </button>
          {categories.map(category => (
            <button
              key={category}
              onClick={() => setSelectedCategory(category)}
              className={`px-3 py-1 rounded-full text-xs font-medium transition-all duration-200 ${
                selectedCategory === category
                  ? `${styles.accent} ${styles.accentForeground}`
                  : `${styles.muted} ${styles.mutedForeground} hover:opacity-80`
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      </div>

      {/* Video List */}
      <div className="flex-1 overflow-y-auto p-3 space-y-2">
        {filteredVideos.map((video, index) => {
          const isSelected = video.id === selectedId
          
          return (
            <motion.button
              key={video.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => onSelect(video)}
              className={`relative w-full text-left rounded-xl p-3 transition-all duration-300 ${
                styles.border
              } border ${
                isSelected
                  ? `${styles.card} ${styles.glow} ring-2 ring-offset-1 ${
                      theme === "white" 
                        ? "ring-neutral-900 ring-offset-white" 
                        : theme === "darkblue"
                        ? "ring-blue-500 ring-offset-slate-950"
                        : "ring-white ring-offset-neutral-950"
                    }`
                  : `${styles.card} hover:${styles.glow}`
              }`}
            >
              <motion.div
                animate={{
                  scale: isSelected ? 1.01 : 1
                }}
                transition={{ type: "spring", stiffness: 300, damping: 20 }}
              >
                <div className="flex gap-3">
                  {/* Lesson number indicator */}
                  <div className={`relative w-12 h-12 rounded-lg overflow-hidden ${styles.muted} flex-shrink-0 flex items-center justify-center`}>
                    {isSelected ? (
                      <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        className={`absolute inset-0 flex items-center justify-center ${styles.accent}`}
                      >
                        <div className="flex gap-0.5">
                          {[1, 2, 3].map(i => (
                            <motion.div
                              key={i}
                              className={`w-0.5 rounded-full ${styles.accentForeground}`}
                              animate={{
                                height: ["6px", "12px", "6px"]
                              }}
                              transition={{
                                duration: 0.6,
                                repeat: Infinity,
                                delay: i * 0.1
                              }}
                            />
                          ))}
                        </div>
                      </motion.div>
                    ) : (
                      <>
                        <span className={`text-sm font-bold ${styles.mutedForeground}`}>
                          {video.lessonNumber.toString().padStart(2, "0")}
                        </span>
                        <Play className={`absolute bottom-1 right-1 w-3 h-3 ${styles.mutedForeground}`} />
                      </>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className={`font-medium text-sm leading-tight ${styles.cardForeground}`}>
                        {video.title}
                      </h3>
                    </div>
                    <div className="flex items-center gap-2 mt-1.5">
                      <span className={`text-xs ${styles.mutedForeground}`}>
                        {video.instructor}
                      </span>
                      <span className={`w-1 h-1 rounded-full ${styles.muted}`} />
                      <span className={`flex items-center gap-1 text-xs ${styles.mutedForeground}`}>
                        <Clock className="w-3 h-3" />
                        {video.duration}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 mt-2">
                      <span className={`px-2 py-0.5 rounded text-[10px] font-medium ${difficultyColor[video.difficulty]}`}>
                        {video.difficulty}
                      </span>
                    </div>
                  </div>
                </div>
              </motion.div>
            </motion.button>
          )
        })}

        {filteredVideos.length === 0 && (
          <div className={`text-center py-8 ${styles.mutedForeground}`}>
            <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No lessons found</p>
          </div>
        )}
      </div>
    </div>
  )
}
