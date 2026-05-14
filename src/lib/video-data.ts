export interface VideoItem {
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
  difficulty: "Beginner" | "Intermediate" | "Advanced"
  views: string
  updatedAt: string
  likes: number
  dislikes: number
  saves?: number
  completed?: boolean
}

export const videoData: VideoItem[] = [
  {
    id: "1",
    title: "Introduction to React Fundamentals",
    description: "Learn the core concepts of React including components, JSX, and the virtual DOM. This foundational lesson sets up everything you need to know before building your first React application.",
    videoUrl: "https://www.youtube.com/embed/EPhKOPbrBk0",
    thumbnail: "https://placehold.co/400x225/0a192f/4a90e2?text=Intro+to+React",
    duration: "12:34",
    category: "React Basics",
    instructor: "Sarah Chen",
    instructorAvatar: "SC",
    lessonNumber: 1,
    totalLessons: 24,
    learningPoints: [
      "Understanding component-based architecture",
      "Writing JSX syntax correctly",
      "How React's virtual DOM works",
      "Setting up your development environment"
    ],
    resources: [
      { title: "Lesson Slides", type: "pdf" },
      { title: "Starter Code", type: "code" },
      { title: "React Docs", type: "link" }
    ],
    difficulty: "Beginner",
    views: "45.2K",
    updatedAt: "2 days ago",
    likes: 2.8,
    dislikes: 42
  },
  {
    id: "2",
    title: "State Management with useState Hook",
    description: "Master the useState hook to manage component state effectively. Learn how to handle user interactions, form inputs, and dynamic UI updates in your React applications.",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
    thumbnail: "https://placehold.co/400x225/0a192f/4a90e2?text=useState+Hook",
    duration: "18:45",
    category: "React Hooks",
    instructor: "Sarah Chen",
    instructorAvatar: "SC",
    lessonNumber: 2,
    totalLessons: 24,
    learningPoints: [
      "Declaring state variables with useState",
      "Updating state immutably",
      "Handling form inputs",
      "State best practices"
    ],
    resources: [
      { title: "Practice Exercises", type: "pdf" },
      { title: "Code Examples", type: "code" }
    ],
    difficulty: "Beginner",
    views: "38.1K",
    updatedAt: "1 week ago",
    likes: 1.9,
    dislikes: 28
  },
  {
    id: "3",
    title: "Building Custom Hooks",
    description: "Learn to extract and reuse component logic by building custom hooks. This intermediate lesson covers real-world patterns for creating maintainable and testable code.",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
    thumbnail: "https://placehold.co/400x225/0a192f/4a90e2?text=Custom+Hooks",
    duration: "22:18",
    category: "Advanced Hooks",
    instructor: "Michael Park",
    instructorAvatar: "MP",
    lessonNumber: 8,
    totalLessons: 24,
    learningPoints: [
      "When to create custom hooks",
      "Hook naming conventions",
      "Sharing logic between components",
      "Testing custom hooks"
    ],
    resources: [
      { title: "Hook Patterns Guide", type: "pdf" },
      { title: "useDebounce Example", type: "code" },
      { title: "useFetch Example", type: "code" }
    ],
    difficulty: "Intermediate",
    views: "28.5K",
    updatedAt: "3 days ago",
    likes: 1.5,
    dislikes: 19
  },
  {
    id: "4",
    title: "Responsive Layouts with Tailwind CSS",
    description: "Create beautiful, responsive layouts using Tailwind CSS utility classes. Learn mobile-first design, flexbox, grid, and advanced responsive patterns.",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerEscapes.mp4",
    thumbnail: "https://placehold.co/400x225/0a192f/4a90e2?text=Tailwind+CSS",
    duration: "15:52",
    category: "Styling",
    instructor: "Emma Wilson",
    instructorAvatar: "EW",
    lessonNumber: 5,
    totalLessons: 24,
    learningPoints: [
      "Mobile-first responsive design",
      "Flexbox utilities in Tailwind",
      "CSS Grid with Tailwind",
      "Dark mode implementation"
    ],
    resources: [
      { title: "Cheat Sheet", type: "pdf" },
      { title: "Layout Templates", type: "code" },
      { title: "Tailwind Docs", type: "link" }
    ],
    difficulty: "Beginner",
    views: "52.8K",
    updatedAt: "5 days ago",
    likes: 3.2,
    dislikes: 56
  },
  {
    id: "5",
    title: "Server Actions & Data Fetching",
    description: "Deep dive into Next.js 15 server actions and modern data fetching patterns. Learn to build performant applications with proper loading states and error handling.",
    videoUrl: "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4",
    thumbnail: "https://placehold.co/400x225/0a192f/4a90e2?text=Server+Actions",
    duration: "25:10",
    category: "Next.js",
    instructor: "David Kim",
    instructorAvatar: "DK",
    lessonNumber: 12,
    totalLessons: 24,
    learningPoints: [
      "Server Actions fundamentals",
      "Optimistic updates",
      "Error boundaries",
      "Loading UI patterns"
    ],
    resources: [
      { title: "Server Actions Guide", type: "pdf" },
      { title: "Full Stack Example", type: "code" },
      { title: "Next.js Docs", type: "link" }
    ],
    difficulty: "Advanced",
    views: "31.2K",
    updatedAt: "1 day ago",
    likes: 2.1,
    dislikes: 34
  }
]
