import { useEffect, useState } from "react"
import { videoData, type VideoItem } from "@/lib/video-data"
import { apiRequest, unwrapApiData } from "@/lib/api"

type ApiVideo = Omit<VideoItem, "id" | "updatedAt"> & {
  id: string
  updatedAt?: string
  updatedAtLabel?: string
  isCompleted?: boolean
}

function normalizeVideo(video: ApiVideo): VideoItem {
  return {
    id: String(video.id),
    title: video.title,
    description: video.description,
    videoUrl: video.videoUrl,
    thumbnail: video.thumbnail,
    duration: video.duration,
    category: video.category,
    instructor: video.instructor,
    instructorAvatar: video.instructorAvatar,
    lessonNumber: video.lessonNumber,
    totalLessons: video.totalLessons,
    learningPoints: video.learningPoints,
    resources: video.resources,
    difficulty: video.difficulty,
    views: video.views,
    updatedAt: video.updatedAtLabel || video.updatedAt || "today",
    likes: video.likes,
    dislikes: video.dislikes,
    completed: video.isCompleted || false,
  }
}

export function useVideos() {
  const [videos, setVideos] = useState<VideoItem[]>(videoData)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState("")

  useEffect(() => {
    let isCancelled = false

    async function fetchVideos() {
      try {
        const payload = await apiRequest(`/api/videos/`)
        const items = unwrapApiData<ApiVideo[]>(payload, []).map((video) => normalizeVideo(video))

        if (!isCancelled) {
          if (items.length > 0) {
            setVideos(items)
            setError("")
          } else {
            setVideos(videoData)
            setError("Backend connected hai lekin abhi database empty hai, is liye demo videos show ho rahi hain.")
          }
        }
      } catch {
        if (!isCancelled) {
          setError("Backend connect nahi hua, abhi fallback sample videos chal rahi hain.")
        }
      } finally {
        if (!isCancelled) {
          setIsLoading(false)
        }
      }
    }

    void fetchVideos()

    return () => {
      isCancelled = true
    }
  }, [])

  const likeVideo = async (id: string) => {
    try {
      const payload = await apiRequest<{ likes: number }>(`/api/videos/${id}/like/`, { method: "POST" })
      setVideos(prev => prev.map(v => v.id === id ? { ...v, likes: payload.likes } : v))
      return true
    } catch {
      return false
    }
  }

  const dislikeVideo = async (id: string) => {
    try {
      const payload = await apiRequest<{ dislikes: number }>(`/api/videos/${id}/dislike/`, { method: "POST" })
      setVideos(prev => prev.map(v => v.id === id ? { ...v, dislikes: payload.dislikes } : v))
      return true
    } catch {
      return false
    }
  }

  const toggleComplete = async (id: string) => {
    try {
      const payload = await apiRequest<{ isCompleted: boolean }>(`/api/videos/${id}/complete/`, { method: "POST" })
      setVideos(prev => prev.map(v => v.id === id ? { ...v, completed: payload.isCompleted } : v))
      return true
    } catch {
      return false
    }
  }

  const saveVideo = async (id: string) => {
    try {
      const payload = await apiRequest<{ saves: number }>(`/api/videos/${id}/save/`, { method: "POST" })
      setVideos(prev => prev.map(v => v.id === id ? { ...v, saves: payload.saves } : v))
      return true
    } catch {
      return false
    }
  }

  return { videos, isLoading, error, likeVideo, dislikeVideo, toggleComplete, saveVideo }
}
