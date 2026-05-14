import { useEffect, useMemo, useState } from "react"
import { apiRequest, unwrapApiData } from "@/lib/api"

type Difficulty = "Beginner" | "Intermediate" | "Advanced"

type AdminVideo = {
  id: string
  title: string
  description: string
  videoUrl: string
  thumbnail: string
  duration: string
  category: string
  instructor: string
  instructorAvatar: string
  lessonNumber: number
  totalLessons: number
  learningPoints: string[]
  resources: { title: string; type: "pdf" | "code" | "link" }[]
  difficulty: Difficulty
  views: string
  updatedAtLabel?: string
  likes: number
  dislikes: number
  isCompleted: boolean
}

type FormState = {
  title: string
  description: string
  videoUrl: string
  thumbnail: string
  duration: string
  category: string
  instructor: string
  instructorAvatar: string
  lessonNumber: string
  totalLessons: string
  difficulty: Difficulty
  views: string
  updatedAtLabel: string
  likes: string
  dislikes: string
  learningPoints: string
  resources: string
  isCompleted: boolean
}

const STORAGE_KEY = "learning-hub-admin-key"

const emptyForm: FormState = {
  title: "",
  description: "",
  videoUrl: "",
  thumbnail: "",
  duration: "",
  category: "",
  instructor: "",
  instructorAvatar: "",
  lessonNumber: "1",
  totalLessons: "1",
  difficulty: "Beginner",
  views: "0",
  updatedAtLabel: "today",
  likes: "0",
  dislikes: "0",
  learningPoints: "",
  resources: "",
  isCompleted: false,
}

function toFormState(video: AdminVideo): FormState {
  return {
    title: video.title,
    description: video.description,
    videoUrl: video.videoUrl,
    thumbnail: video.thumbnail,
    duration: video.duration,
    category: video.category,
    instructor: video.instructor,
    instructorAvatar: video.instructorAvatar,
    lessonNumber: String(video.lessonNumber),
    totalLessons: String(video.totalLessons),
    difficulty: video.difficulty,
    views: video.views,
    updatedAtLabel: video.updatedAtLabel || "today",
    likes: String(video.likes),
    dislikes: String(video.dislikes),
    learningPoints: video.learningPoints.join("\n"),
    resources: video.resources.map((item) => `${item.title}|${item.type}`).join("\n"),
    isCompleted: video.isCompleted || false,
  }
}

export default function AdminDashboard() {
  const [adminKey, setAdminKey] = useState("")
  const [isUnlocked, setIsUnlocked] = useState(false)
  const [videos, setVideos] = useState<AdminVideo[]>([])
  const [editingId, setEditingId] = useState("")
  const [form, setForm] = useState<FormState>(emptyForm)
  const [status, setStatus] = useState("Enter admin key to manage videos.")
  const [isBusy, setIsBusy] = useState(false)

  const isEditing = Boolean(editingId)
  const sortedVideos = useMemo(
    () => videos.slice().sort((a, b) => a.lessonNumber - b.lessonNumber),
    [videos]
  )

  async function fetchVideos() {
    const payload = await apiRequest(`/api/videos/`)
    setVideos(unwrapApiData<AdminVideo[]>(payload, []))
  }

  async function verifyKey(key: string) {
    await apiRequest(`/api/admin/verify/`, {
      headers: {
        "x-admin-key": key,
      },
    })

    window.sessionStorage.setItem(STORAGE_KEY, key)
    setAdminKey(key)
    setIsUnlocked(true)
    setStatus("Dashboard unlocked.")
    await fetchVideos()
  }

  useEffect(() => {
    const savedKey = window.sessionStorage.getItem(STORAGE_KEY)
    if (!savedKey) return

    void verifyKey(savedKey).catch(() => {
      window.sessionStorage.removeItem(STORAGE_KEY)
      setStatus("Please enter admin key again.")
    })
  }, [])

  function resetForm() {
    setEditingId("")
    setForm(emptyForm)
  }

  async function handleUnlock(event: React.FormEvent) {
    event.preventDefault()
    setIsBusy(true)
    try {
      await verifyKey(adminKey)
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Failed to unlock.")
    } finally {
      setIsBusy(false)
    }
  }

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    setIsBusy(true)

    // Format data for Django (Integers and Arrays)
    const formattedData = {
      ...form,
      videoUrl: form.videoUrl.trim(),
      thumbnail: form.thumbnail.trim(),
      lessonNumber: parseInt(form.lessonNumber) || 1,
      totalLessons: parseInt(form.totalLessons) || 1,
      likes: parseInt(form.likes) || 0,
      dislikes: parseInt(form.dislikes) || 0,
      learningPoints: form.learningPoints.split("\n").filter(line => line.trim() !== ""),
      resources: form.resources.split("\n").filter(line => line.includes("|")).map(line => {
        const [title, type] = line.split("|")
        return { title: title.trim(), type: (type.trim() as any) || "link" }
      })
    }

    try {
      await apiRequest(`/api/videos/${isEditing ? `${editingId}/` : ""}`, {
        method: isEditing ? "PUT" : "POST",
        headers: {
          "Content-Type": "application/json",
          "x-admin-key": adminKey,
        },
        body: JSON.stringify(formattedData),
      })

      await fetchVideos()
      resetForm()
      setStatus(isEditing ? "Video updated successfully." : "Video added successfully.")
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Request failed.")
    } finally {
      setIsBusy(false)
    }
  }

  async function handleDelete(id: string) {
    const confirmed = window.confirm("Are you sure you want to delete this video?")
    if (!confirmed) return

    setIsBusy(true)
    try {
      await apiRequest(`/api/videos/${id}/`, {
        method: "DELETE",
        headers: {
          "x-admin-key": adminKey,
        },
      })

      await fetchVideos()
      if (editingId === id) resetForm()
      setStatus("Video deleted successfully.")
    } catch (error) {
      setStatus(error instanceof Error ? error.message : "Delete failed.")
    } finally {
      setIsBusy(false)
    }
  }

  if (!isUnlocked) {
    return (
      <div className="min-h-screen bg-[radial-gradient(circle_at_top,#12304d_0%,#0f172a_35%,#050816_100%)] text-white px-6 py-10">
        <div className="max-w-5xl mx-auto grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="rounded-[28px] border border-cyan-400/20 bg-white/5 backdrop-blur-xl p-8 shadow-[0_30px_120px_rgba(6,182,212,0.12)]">
            <p className="text-cyan-300 text-xs uppercase tracking-[0.3em]">Private Control</p>
            <h1 className="mt-4 text-4xl font-black tracking-tight">Learning Hub Admin</h1>
            <p className="text-white/65 mt-4 max-w-xl leading-7">
              This dashboard is hidden from the normal widget view. It can only be accessed using the secret admin URL and key.
            </p>
            <div className="mt-8 grid gap-4 sm:grid-cols-3">
              {[
                ["Secure entry", "Access is restricted without a valid admin key."],
                ["Video control", "Add, edit, and delete videos directly from here."],
                ["Widget safe", "This panel is completely invisible to normal visitors."],
              ].map(([title, text]) => (
                <div key={title} className="rounded-2xl border border-white/10 bg-black/20 p-4">
                  <p className="font-semibold text-white">{title}</p>
                  <p className="text-sm text-white/55 mt-2 leading-6">{text}</p>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[28px] border border-white/10 bg-black/30 backdrop-blur-xl p-8">
            <div className="flex items-center justify-between gap-3">
              <div>
                <p className="text-white/45 text-xs uppercase tracking-[0.3em]">Unlock</p>
                <h2 className="text-2xl font-bold mt-2">Admin Access</h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  window.location.hash = ""
                }}
                className="rounded-xl border border-white/10 px-4 py-2 text-sm text-white/80 hover:bg-white/5"
              >
                Back
              </button>
            </div>

            <p className="text-white/60 mt-4">A simple secure lock ensures only you can manage the course content.</p>

            <form onSubmit={handleUnlock} className="mt-6 space-y-4">
              <input
                type="password"
                value={adminKey}
                onChange={(event) => setAdminKey(event.target.value)}
                placeholder="Enter admin key"
                className="w-full rounded-2xl bg-black/40 border border-white/10 px-4 py-3.5 outline-none focus:border-cyan-400/50"
              />
              <button
                type="submit"
                disabled={isBusy}
                className="w-full rounded-2xl bg-gradient-to-r from-cyan-300 to-blue-400 text-slate-950 font-bold px-4 py-3.5 disabled:opacity-50"
              >
                {isBusy ? "Checking..." : "Unlock Dashboard"}
              </button>
            </form>

            <div className="mt-5 rounded-2xl border border-cyan-400/15 bg-cyan-400/5 px-4 py-3">
              <p className="text-sm text-cyan-200">{status}</p>
              <p className="text-xs text-cyan-200/60 mt-2">Open URL: `/#/admin`</p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[radial-gradient(circle_at_top,#10253d_0%,#0b1120_32%,#050816_100%)] text-white px-6 py-8">
      <div className="max-w-[1600px] mx-auto grid gap-6 lg:grid-cols-[1.1fr_0.9fr]">
        <section className="bg-white/5 border border-white/10 rounded-[28px] p-6 backdrop-blur-xl shadow-[0_30px_120px_rgba(0,0,0,0.25)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-cyan-300 text-xs uppercase tracking-[0.3em]">Content Desk</p>
              <h1 className="text-2xl font-bold tracking-tight mt-2">Video Manager</h1>
              <p className="text-white/60 mt-1">{sortedVideos.length} videos loaded from the database.</p>
              <button
                type="button"
                onClick={resetForm}
                className="mt-4 flex items-center gap-2 rounded-xl bg-cyan-500/20 border border-cyan-500/30 px-4 py-2.5 text-sm font-bold text-cyan-300 hover:bg-cyan-500/30 transition-all"
              >
                <span className="text-lg">+</span> Add New Video
              </button>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={async () => {
                  resetForm()
                  await fetchVideos()
                  setStatus("Video list refreshed.")
                }}
                className="rounded-xl border border-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/5"
              >
                Refresh
              </button>
              <button
                type="button"
                onClick={() => {
                  window.location.hash = ""
                }}
                className="rounded-xl border border-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/5"
              >
                Exit
              </button>
            </div>
          </div>

          <div className="mt-4 rounded-2xl border border-cyan-400/15 bg-cyan-400/5 px-4 py-3">
            <p className="text-sm text-cyan-200">{status}</p>
          </div>

          <div className="mt-6 space-y-3">
            {sortedVideos.map((video) => (
              <div key={video.id} className="rounded-2xl border border-white/10 bg-black/20 p-4 flex items-start justify-between gap-4 hover:bg-black/30 transition-colors">
                <div>
                  <p className="font-semibold">{video.title}</p>
                  <p className="text-sm text-white/60 mt-1">{video.category} • {video.instructor} • Lesson {video.lessonNumber}</p>
                </div>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(video.id)
                      setForm(toFormState(video))
                      setStatus("Edit mode on.")
                    }}
                    className="rounded-lg border border-white/10 px-3 py-2 text-sm hover:bg-white/5"
                  >
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => void handleDelete(video.id)}
                    className="rounded-lg bg-red-500/90 px-3 py-2 text-sm text-white hover:bg-red-500"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white/5 border border-white/10 rounded-[28px] p-6 backdrop-blur-xl shadow-[0_30px_120px_rgba(0,0,0,0.25)]">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-cyan-300 text-xs uppercase tracking-[0.3em]">Editor</p>
              <h2 className="text-xl font-bold mt-2">{isEditing ? "Edit Video" : "Add New Video"}</h2>
              <p className="text-white/60 mt-1">Simplified fields for quick and efficient content updates.</p>
            </div>
            {isEditing && (
              <button
                type="button"
                onClick={resetForm}
                className="rounded-xl border border-white/10 px-4 py-2 text-sm font-semibold hover:bg-white/5"
              >
                Cancel Edit
              </button>
            )}
          </div>

          <form onSubmit={handleSubmit} className="mt-6 grid gap-4">
            <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Title" className="rounded-xl bg-black/30 border border-white/10 px-4 py-3 outline-none" />
            <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} placeholder="Description" rows={4} className="rounded-xl bg-black/30 border border-white/10 px-4 py-3 outline-none" />
            <input value={form.videoUrl} onChange={(e) => setForm({ ...form, videoUrl: e.target.value })} placeholder="Video URL" className="rounded-xl bg-black/30 border border-white/10 px-4 py-3 outline-none" />
            <input value={form.thumbnail} onChange={(e) => setForm({ ...form, thumbnail: e.target.value })} placeholder="Thumbnail URL" className="rounded-xl bg-black/30 border border-white/10 px-4 py-3 outline-none" />

            <div className="grid sm:grid-cols-2 gap-4">
              <input value={form.duration} onChange={(e) => setForm({ ...form, duration: e.target.value })} placeholder="Duration e.g. 12:34" className="rounded-xl bg-black/30 border border-white/10 px-4 py-3 outline-none" />
              <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} placeholder="Category" className="rounded-xl bg-black/30 border border-white/10 px-4 py-3 outline-none" />
              <input value={form.instructor} onChange={(e) => setForm({ ...form, instructor: e.target.value })} placeholder="Instructor" className="rounded-xl bg-black/30 border border-white/10 px-4 py-3 outline-none" />
              <input value={form.instructorAvatar} onChange={(e) => setForm({ ...form, instructorAvatar: e.target.value })} placeholder="Instructor Avatar e.g. SC" className="rounded-xl bg-black/30 border border-white/10 px-4 py-3 outline-none" />
              <input value={form.lessonNumber} onChange={(e) => setForm({ ...form, lessonNumber: e.target.value })} placeholder="Lesson Number" className="rounded-xl bg-black/30 border border-white/10 px-4 py-3 outline-none" />
              <input value={form.totalLessons} onChange={(e) => setForm({ ...form, totalLessons: e.target.value })} placeholder="Total Lessons" className="rounded-xl bg-black/30 border border-white/10 px-4 py-3 outline-none" />
            </div>

            <div className="grid sm:grid-cols-2 gap-4">
              <select value={form.difficulty} onChange={(e) => setForm({ ...form, difficulty: e.target.value as Difficulty })} className="rounded-xl bg-black/30 border border-white/10 px-4 py-3 outline-none">
                <option value="Beginner">Beginner</option>
                <option value="Intermediate">Intermediate</option>
                <option value="Advanced">Advanced</option>
              </select>
              <input value={form.views} onChange={(e) => setForm({ ...form, views: e.target.value })} placeholder="Views e.g. 12.3K" className="rounded-xl bg-black/30 border border-white/10 px-4 py-3 outline-none" />
              <input value={form.updatedAtLabel} onChange={(e) => setForm({ ...form, updatedAtLabel: e.target.value })} placeholder="Updated label e.g. today" className="rounded-xl bg-black/30 border border-white/10 px-4 py-3 outline-none" />
              <input value={form.likes} onChange={(e) => setForm({ ...form, likes: e.target.value })} placeholder="Likes" className="rounded-xl bg-black/30 border border-white/10 px-4 py-3 outline-none" />
            </div>

            <textarea value={form.learningPoints} onChange={(e) => setForm({ ...form, learningPoints: e.target.value })} placeholder={"Learning points\nOne line per point"} rows={4} className="rounded-xl bg-black/30 border border-white/10 px-4 py-3 outline-none" />
            <textarea value={form.resources} onChange={(e) => setForm({ ...form, resources: e.target.value })} placeholder={"Resources\nOne line per item\nExample: Lesson Slides|pdf"} rows={4} className="rounded-xl bg-black/30 border border-white/10 px-4 py-3 outline-none" />

            <div className="flex items-center gap-3 px-2">
              <input
                type="checkbox"
                id="isCompleted"
                checked={form.isCompleted}
                onChange={(e) => setForm({ ...form, isCompleted: e.target.checked })}
                className="w-5 h-5 rounded border-white/10 bg-black/30 text-cyan-500"
              />
              <label htmlFor="isCompleted" className="text-sm font-semibold text-white/80">Mark as Completed</label>
            </div>

            <button type="submit" disabled={isBusy} className="rounded-xl bg-gradient-to-r from-cyan-300 to-blue-400 text-slate-950 font-bold px-4 py-3 disabled:opacity-50">
              {isBusy ? "Saving..." : isEditing ? "Update Video" : "Add Video"}
            </button>
          </form>
        </section>
      </div>
    </div>
  )
}
