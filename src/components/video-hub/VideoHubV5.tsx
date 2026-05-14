import { useEffect, useMemo, useState } from 'react'
import {
  Play, CheckCircle2, Clock, BookOpen, Award, Flame, Lock,
  ChevronRight, Sun, Moon, Trophy, Zap, Star, TrendingUp
} from 'lucide-react'
import { useVideos } from '@/hooks/use-videos'
import type { VideoItem } from '@/lib/video-data'

type Theme = 'dark' | 'light'

interface Lesson {
  id: string
  title: string
  description: string
  duration: string
  points: number
  completed: boolean
  locked: boolean
  videoUrl: string
}

interface Module {
  id: string
  title: string
  emoji: string
  lessons: Lesson[]
}

const moduleEmojis = ['01', '02', '03', '04', '05']

function buildModules(videos: VideoItem[]): Module[] {
  const grouped = new Map<string, VideoItem[]>()

  videos.forEach((video) => {
    const list = grouped.get(video.category) ?? []
    list.push(video)
    grouped.set(video.category, list)
  })

  return Array.from(grouped.entries()).map(([category, items], moduleIndex) => ({
    id: `m${moduleIndex + 1}`,
    title: category,
    emoji: moduleEmojis[moduleIndex % moduleEmojis.length],
    lessons: items
      .slice()
      .sort((a, b) => a.lessonNumber - b.lessonNumber)
        .map((video, lessonIndex) => ({
          id: video.id,
          title: video.title,
          description: video.description,
          duration: video.duration,
          points: 50 + lessonIndex * 25,
          completed: Boolean(video.completed),
          locked: false,
          videoUrl: video.videoUrl,
        })),
  }))
}

export default function VideoHubV5() {
  const { videos, isLoading: videosLoading, error: videosError, toggleComplete } = useVideos()
  const [theme, setTheme] = useState<Theme>('dark')
  const [currentLessonId, setCurrentLessonId] = useState('')
  const isDark = theme === 'dark'

  const modules = useMemo(() => buildModules(videos), [videos])
  const allLessons = useMemo(() => modules.flatMap((moduleItem) => moduleItem.lessons), [modules])
  const currentLesson = allLessons.find((lesson) => lesson.id === currentLessonId) ?? allLessons[0]

  const userStats = useMemo(() => {
    const completedLessons = allLessons.filter((lesson) => lesson.completed).length
    const totalLessons = allLessons.length || 1
    const totalPoints = allLessons
      .filter((lesson) => lesson.completed)
      .reduce((sum, lesson) => sum + lesson.points, 0)

    return {
      totalPoints,
      nextLevelPoints: Math.max(250, totalPoints + 125),
      streak: Math.min(7, Math.max(1, videos.length + 1)),
      level: Math.max(1, Math.ceil(Math.max(totalPoints, 1) / 200)),
      completedLessons,
      totalLessons,
      badges: Math.max(1, Math.floor(Math.max(completedLessons, 1) / 2)),
      rank: 42,
    }
  }, [allLessons, videos.length])

  const completionPct = Math.round((userStats.completedLessons / userStats.totalLessons) * 100)
  const levelPct = Math.round((userStats.totalPoints / userStats.nextLevelPoints) * 100)

  const bg = isDark ? 'bg-[#09090f]' : 'bg-[#f4f4f8]'
  const surface = isDark ? 'bg-[#111118]' : 'bg-white'
  const border = isDark ? 'border-white/[0.07]' : 'border-slate-200'
  const muted = isDark ? 'text-slate-400' : 'text-slate-500'
  const heading = isDark ? 'text-white' : 'text-slate-900'

  useEffect(() => {
    if (!allLessons.length) return

    setCurrentLessonId((prev) => {
      if (prev && allLessons.some((lesson) => lesson.id === prev)) {
        return prev
      }

      return allLessons[0].id
    })
  }, [allLessons])

  if (!currentLesson) {
    return (
      <div className={`flex min-h-screen items-center justify-center ${bg}`}>
        <p className={muted}>{videosLoading ? 'Loading videos...' : 'No lessons available.'}</p>
      </div>
    )
  }

  return (
    <div className={`flex h-screen font-sans transition-colors duration-300 ${bg}`}>
      <aside className={`w-[290px] flex-shrink-0 flex flex-col overflow-hidden border-r ${surface} ${border}`}>
        <div className="relative p-5 overflow-hidden" style={{ background: 'linear-gradient(145deg, #1a0533 0%, #0f1a3d 60%, #0a1628 100%)' }}>
          <div className="absolute top-0 right-0 w-32 h-32 rounded-full opacity-30" style={{ background: 'radial-gradient(circle, #a855f7, transparent 70%)', transform: 'translate(30%, -30%)' }} />
          <div className="absolute bottom-0 left-0 w-24 h-24 rounded-full opacity-20" style={{ background: 'radial-gradient(circle, #3b82f6, transparent 70%)', transform: 'translate(-30%, 30%)' }} />

          <div className="relative flex items-center justify-between mb-5">
            <div className="flex items-center gap-3">
              <div className="relative">
                <div
                  className="w-12 h-12 rounded-2xl flex items-center justify-center text-lg font-black text-white shadow-xl"
                  style={{ background: 'linear-gradient(135deg, #a855f7, #6366f1)' }}
                >
                  {userStats.level}
                </div>
                <div className="absolute -bottom-1 -right-1 w-5 h-5 rounded-full bg-amber-400 flex items-center justify-center shadow-md">
                  <Star className="w-2.5 h-2.5 text-amber-900" />
                </div>
              </div>
              <div>
                <p className="text-white font-bold text-sm">Level {userStats.level}</p>
                <p className="text-purple-300 text-[11px]">Learning Champion</p>
              </div>
            </div>
            <button
              onClick={() => setTheme(isDark ? 'light' : 'dark')}
              className="w-8 h-8 rounded-xl flex items-center justify-center transition-colors"
              style={{ background: 'rgba(255,255,255,0.1)' }}
            >
              {isDark ? <Sun className="w-4 h-4 text-white/80" /> : <Moon className="w-4 h-4 text-white/80" />}
            </button>
          </div>

          <div className="relative mb-4">
            <div className="flex justify-between items-center mb-2">
              <span className="text-purple-300 text-[11px] font-medium">Level Progress</span>
              <span className="text-white text-xs font-bold">
                {userStats.totalPoints}
                <span className="text-purple-300 font-normal">/{userStats.nextLevelPoints}</span>
              </span>
            </div>
            <div className="h-2.5 rounded-full overflow-hidden" style={{ background: 'rgba(255,255,255,0.1)' }}>
              <div
                className="h-full rounded-full transition-all duration-700 relative overflow-hidden"
                style={{ width: `${levelPct}%`, background: 'linear-gradient(90deg, #a855f7, #f59e0b)' }}
              >
                <div className="absolute inset-0 bg-white/20 animate-pulse" />
              </div>
            </div>
            <p className="text-purple-400 text-[10px] mt-1">{userStats.nextLevelPoints - userStats.totalPoints} XP to next level</p>
          </div>

          <div className="grid grid-cols-3 gap-2">
            {[
              { icon: <Flame className="w-3.5 h-3.5 text-orange-400" />, value: `${userStats.streak}`, sub: 'Streak', color: 'rgba(251,146,60,0.15)' },
              { icon: <Trophy className="w-3.5 h-3.5 text-amber-400" />, value: `${userStats.badges}`, sub: 'Badges', color: 'rgba(251,191,36,0.15)' },
              { icon: <TrendingUp className="w-3.5 h-3.5 text-emerald-400" />, value: `${completionPct}%`, sub: 'Progress', color: 'rgba(52,211,153,0.15)' },
            ].map((stat, i) => (
              <div key={i} className="rounded-xl p-2.5 flex flex-col items-center gap-1 border border-white/[0.08]" style={{ background: stat.color }}>
                {stat.icon}
                <p className="text-white text-sm font-bold leading-none">{stat.value}</p>
                <p className="text-white/50 text-[9px] leading-none">{stat.sub}</p>
              </div>
            ))}
          </div>
        </div>

        {(videosLoading || videosError) && (
          <div className={`px-4 py-2 text-[11px] ${isDark ? 'text-cyan-300' : 'text-cyan-700'}`}>
            {videosLoading ? 'Syncing modules from backend...' : videosError}
          </div>
        )}

        <div className={`px-4 py-3 border-b ${border}`}>
          <div className="flex justify-between items-center mb-1.5">
            <span className={`text-[11px] font-semibold uppercase tracking-wider ${muted}`}>Course Progress</span>
            <span className="text-[11px] font-bold text-violet-500">{completionPct}%</span>
          </div>
          <div className={`h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-white/[0.07]' : 'bg-slate-200'}`}>
            <div
              className="h-full rounded-full transition-all duration-700"
              style={{ width: `${completionPct}%`, background: 'linear-gradient(90deg, #7c3aed, #6366f1)' }}
            />
          </div>
          <p className={`text-[10px] mt-1.5 ${muted}`}>{userStats.completedLessons} of {userStats.totalLessons} lessons completed</p>
        </div>

        <div className="flex-1 overflow-y-auto px-3 py-4 space-y-4">
          {modules.map((mod) => (
            <div key={mod.id}>
              <div className="flex items-center gap-2 mb-2 px-1">
                <span className="text-sm font-mono text-violet-400">{mod.emoji}</span>
                <span className={`text-[10px] font-bold uppercase tracking-widest ${muted}`}>{mod.title}</span>
              </div>
              <div className="space-y-1">
                {mod.lessons.map((lesson, idx) => {
                  const isActive = currentLesson.id === lesson.id
                  return (
                    <button
                      key={lesson.id}
                      disabled={lesson.locked}
                      onClick={() => !lesson.locked && setCurrentLessonId(lesson.id)}
                      className={`w-full text-left rounded-xl px-3 py-2.5 flex items-center gap-3 transition-all duration-200 border
                        ${isActive
                          ? isDark
                            ? 'border-violet-500/40 shadow-sm shadow-violet-500/10'
                            : 'border-violet-400/50 shadow-sm shadow-violet-400/10'
                          : lesson.completed
                            ? isDark ? 'border-emerald-500/20 hover:border-emerald-500/30' : 'border-emerald-300 hover:border-emerald-400'
                            : lesson.locked
                              ? `${border} opacity-40 cursor-not-allowed`
                              : isDark ? 'border-white/[0.06] hover:border-white/[0.12]' : 'border-slate-200 hover:border-slate-300'
                        }`}
                      style={isActive
                        ? { background: isDark ? 'linear-gradient(135deg, rgba(124,58,237,0.18), rgba(99,102,241,0.12))' : 'linear-gradient(135deg, rgba(124,58,237,0.08), rgba(99,102,241,0.05))' }
                        : lesson.completed
                          ? { background: isDark ? 'rgba(16,185,129,0.07)' : 'rgba(16,185,129,0.05)' }
                          : { background: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.8)' }}
                    >
                      <div
                        className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 text-xs font-bold
                        ${isActive ? 'text-white' : lesson.completed ? 'bg-emerald-500 text-white' : lesson.locked ? isDark ? 'bg-white/10 text-slate-500' : 'bg-slate-200 text-slate-400' : isDark ? 'bg-white/10 text-slate-400' : 'bg-slate-100 text-slate-500'}`}
                        style={isActive ? { background: 'linear-gradient(135deg, #7c3aed, #6366f1)' } : {}}
                      >
                        {lesson.completed ? <CheckCircle2 className="w-3.5 h-3.5" /> : lesson.locked ? <Lock className="w-3 h-3" /> : <span>{idx + 1}</span>}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className={`text-xs font-semibold truncate ${isActive ? isDark ? 'text-violet-300' : 'text-violet-700' : isDark ? 'text-slate-200' : 'text-slate-700'}`}>
                          {lesson.title}
                        </p>
                        <div className="flex items-center gap-2 mt-0.5">
                          <span className={`text-[10px] flex items-center gap-0.5 ${muted}`}>
                            <Clock className="w-2.5 h-2.5" />{lesson.duration}
                          </span>
                          <span className="text-[10px] font-bold text-amber-500">+{lesson.points} pts</span>
                        </div>
                      </div>
                      {isActive && <ChevronRight className="w-3.5 h-3.5 text-violet-400 flex-shrink-0" />}
                    </button>
                  )
                })}
              </div>
            </div>
          ))}
        </div>

        <div className={`px-3 py-3 border-t ${border}`}>
          <button
            className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs font-semibold transition-all border
            ${isDark ? 'border-white/[0.06] hover:border-violet-500/30 text-slate-300' : 'border-slate-200 hover:border-violet-300 text-slate-600'}`}
            style={{ background: isDark ? 'rgba(124,58,237,0.08)' : 'rgba(124,58,237,0.04)' }}
          >
            <span className="flex items-center gap-2">
              <Zap className="w-3.5 h-3.5 text-amber-400" />
              <span>Rank: <span className="text-violet-400">#{userStats.rank}</span></span>
              <span className={`${muted} font-normal`}>View Leaderboard</span>
            </span>
            <ChevronRight className="w-3.5 h-3.5 opacity-40" />
          </button>
        </div>
      </aside>

      <main className={`flex-1 flex flex-col overflow-hidden ${bg}`}>
        <div className={`flex items-center justify-between px-6 py-3 border-b flex-shrink-0 ${surface} ${border}`}>
          <div className="flex items-center gap-2.5">
            <div className="w-7 h-7 rounded-lg flex items-center justify-center text-sm" style={{ background: 'linear-gradient(135deg, #7c3aed, #6366f1)' }}>
              V1
            </div>
            <span className={`font-bold text-sm ${heading}`}>Gamified Learning</span>
          </div>
          <div className="flex items-center gap-2">
            <div
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold border ${isDark ? 'border-violet-500/30 text-violet-300' : 'border-violet-300 text-violet-700'}`}
              style={{ background: isDark ? 'rgba(124,58,237,0.12)' : 'rgba(124,58,237,0.06)' }}
            >
              <Star className="w-3.5 h-3.5 text-amber-400" />
              {userStats.totalPoints} XP
            </div>
          </div>
        </div>

        <div className="flex-shrink-0 flex justify-center px-6 pt-4">
          <div className="bg-black w-full max-w-3xl rounded-xl overflow-hidden" style={{ aspectRatio: '16/9' }}>
            {currentLesson.videoUrl ? (() => {
              const getYoutubeId = (url: string) => {
                if (!url) return null
                const trimmed = url.trim()
                const regExp = /^.*((youtu.be\/)|(v\/)|(\/u\/\w\/)|(embed\/)|(watch\?v=)|(shorts\/)|(\?v=)|(\&v=))([^#\&\?]*).*/
                const match = trimmed.match(regExp)
                return (match && match[10].length === 11) ? match[10] : null
              }
              const youtubeId = getYoutubeId(currentLesson.videoUrl)
              
              if (youtubeId) {
                return (
                  <iframe
                    className="w-full h-full"
                    src={`https://www.youtube.com/embed/${youtubeId}`}
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                )
              }
              return (
                <video key={currentLesson.id} src={currentLesson.videoUrl} className="w-full h-full" controls />
              )
            })() : (
              <div className="w-full h-full flex items-center justify-center" style={{ background: 'linear-gradient(135deg, #1a0533 0%, #0f1a3d 100%)' }}>
                <div className="text-center">
                  <div
                    className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-3 shadow-xl"
                    style={{ background: 'linear-gradient(135deg, rgba(124,58,237,0.4), rgba(99,102,241,0.3))' }}
                  >
                    <Play className="w-8 h-8 text-white/70 ml-1" />
                  </div>
                  <p className="text-white font-semibold">{currentLesson.title}</p>
                  <p className="text-slate-400 text-sm mt-1">{currentLesson.duration}</p>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className={`flex-1 overflow-y-auto ${bg}`}>
          <div className="p-6 max-w-3xl">
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <h1 className={`text-xl font-bold mb-2 ${heading}`}>{currentLesson.title}</h1>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className={`flex items-center gap-1 text-sm ${muted}`}>
                    <Clock className="w-3.5 h-3.5" />{currentLesson.duration}
                  </span>
                  <span className="flex items-center gap-1 text-sm font-bold text-amber-500">
                    <Star className="w-3.5 h-3.5" />+{currentLesson.points} Points
                  </span>
                  {currentLesson.completed && (
                    <span className="flex items-center gap-1 text-sm text-emerald-500 font-semibold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Completed
                    </span>
                  )}
                </div>
              </div>
              {!currentLesson.completed && (
                <button
                  onClick={() => toggleComplete(currentLesson.id)}
                  className="flex-shrink-0 flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-bold text-white transition-all hover:opacity-90 active:scale-95 shadow-lg shadow-violet-500/20"
                  style={{ background: 'linear-gradient(135deg, #7c3aed, #6366f1)' }}
                >
                  <CheckCircle2 className="w-4 h-4" /> Mark Complete
                </button>
              )}
            </div>

            <div
              className={`rounded-2xl p-4 mb-5 flex items-center gap-4 border ${isDark ? 'border-amber-500/20' : 'border-amber-300'}`}
              style={{ background: isDark ? 'rgba(245,158,11,0.08)' : 'rgba(245,158,11,0.06)' }}
            >
              <div
                className="w-11 h-11 rounded-xl flex items-center justify-center text-xl flex-shrink-0 shadow-lg shadow-orange-500/20"
                style={{ background: 'linear-gradient(135deg, #f59e0b, #ef4444)' }}
              >
                <Award className="w-5 h-5 text-white" />
              </div>
              <div className="flex-1">
                <p className={`font-bold text-sm ${isDark ? 'text-amber-200' : 'text-amber-900'}`}>Almost there!</p>
                <p className={`text-xs mt-0.5 ${isDark ? 'text-amber-400/80' : 'text-amber-700'}`}>
                  Complete this lesson to earn the "Quick Learner" badge
                </p>
              </div>
              <Award className={`w-5 h-5 flex-shrink-0 ${isDark ? 'text-amber-400' : 'text-amber-500'}`} />
            </div>

            <div
              className={`rounded-2xl p-4 border ${isDark ? 'border-white/[0.06]' : 'border-slate-200'}`}
              style={{ background: isDark ? 'rgba(255,255,255,0.02)' : 'rgba(255,255,255,0.9)' }}
            >
              <h3 className={`font-bold text-sm flex items-center gap-2 mb-2 ${heading}`}>
                <BookOpen className="w-4 h-4 text-violet-500" /> About This Lesson
              </h3>
              <p className={`text-sm leading-relaxed ${muted}`}>
                {currentLesson?.description || "Loading lesson details..."}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
