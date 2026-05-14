import { useEffect, useState } from "react"
import { apiRequest, unwrapApiData } from "@/lib/api"

export interface CommentItem {
  id: string
  videoId: string
  user: string
  userAvatar: string
  text: string
  likes: number
  timeLabel: string
  createdAt: string
}

export function useComments(videoId: string) {
  const [comments, setComments] = useState<CommentItem[]>([])
  const [isLoading, setIsLoading] = useState(false)

  const fetchComments = async () => {
    if (!videoId) return
    setIsLoading(true)
    try {
      const payload = await apiRequest(`/api/comments/?video_id=${videoId}`)
      setComments(unwrapApiData<CommentItem[]>(payload, []))
    } catch (error) {
      console.error("Failed to fetch comments", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    void fetchComments()
  }, [videoId])

  const addComment = async (text: string, user = "Anonymous User") => {
    try {
      const payload = await apiRequest<CommentItem>(`/api/comments/`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ video: videoId, text, user }),
      })

      if (payload.id) {
        setComments(prev => [payload, ...prev])
        return true
      }
    } catch (error) {
      console.error("Failed to add comment", error)
    }
    return false
  }

  const likeComment = async (commentId: string) => {
    try {
      const payload = await apiRequest<{ likes: number }>(`/api/comments/${commentId}/like/`, {
        method: "POST",
      })

      if (payload.likes !== undefined) {
        setComments(prev =>
          prev.map(c => (String(c.id) === String(commentId) ? { ...c, likes: payload.likes } : c))
        )
        return true
      }
    } catch (error) {
      console.error("Failed to like comment", error)
    }
    return false
  }

  return { comments, isLoading, addComment, likeComment, refreshComments: fetchComments }
}
