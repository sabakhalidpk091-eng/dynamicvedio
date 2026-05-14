import os
import django
import json

os.environ.setdefault('DJANGO_SETTINGS_MODULE', 'coursevideo_project.settings')
django.setup()

from videos.models import Video

def seed_data():
    # Purana data delete kar rahe hain taake fresh start ho
    Video.objects.all().delete()
    
    videos = [
        {
            "title": "React Native Masterclass: From Zero to App Store",
            "description": "Learn to build professional cross-platform mobile apps using React Native. We cover hooks, navigation, animations, and deployment strategies for high-performance applications.",
            "videoUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4",
            "thumbnail": "https://images.unsplash.com/photo-1633356122544-f134324a6cee?auto=format&fit=crop&q=80&w=800",
            "duration": "45:30",
            "category": "Mobile Dev",
            "instructor": "Sarah Chen",
            "instructorAvatar": "SC",
            "lessonNumber": 1,
            "totalLessons": 12,
            "learningPoints": ["React Native Core Components", "Flexbox Layouts", "Navigation Patterns"],
            "resources": [{"title": "Course Slides", "type": "pdf"}, {"title": "Source Code", "type": "code"}],
            "difficulty": "Intermediate",
            "views": "12.4K",
            "likes": 850,
            "dislikes": 12,
            "saves": 340
        },
        {
            "title": "Advanced TypeScript: Deep Dive into Type Systems",
            "description": "Master advanced TypeScript concepts like generics, utility types, and mapped types. Learn how to write cleaner, safer code in large-scale projects.",
            "videoUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4",
            "thumbnail": "https://images.unsplash.com/photo-1516116216624-53e697fedbea?auto=format&fit=crop&q=80&w=800",
            "duration": "32:15",
            "category": "Programming",
            "instructor": "Sarah Chen",
            "instructorAvatar": "SC",
            "lessonNumber": 2,
            "totalLessons": 12,
            "learningPoints": ["Generics & Constraints", "Conditional Types", "Discriminated Unions"],
            "resources": [{"title": "Type Cheat Sheet", "type": "pdf"}],
            "difficulty": "Advanced",
            "views": "8.2K",
            "likes": 620,
            "dislikes": 5,
            "saves": 210
        },
        {
            "title": "Next.js 14: Server Components & Actions",
            "description": "Explore the new paradigm of Next.js 14. Understand Server Components, Server Actions, and the App Router to build modern full-stack web applications.",
            "videoUrl": "https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ForBiggerBlazes.mp4",
            "thumbnail": "https://images.unsplash.com/photo-1618477388954-7852f32655ec?auto=format&fit=crop&q=80&w=800",
            "duration": "38:45",
            "category": "Web Dev",
            "instructor": "Sarah Chen",
            "instructorAvatar": "SC",
            "lessonNumber": 3,
            "totalLessons": 12,
            "learningPoints": ["Server vs Client Components", "Data Fetching Patterns", "Streaming & Suspense"],
            "resources": [{"title": "Next.js Architecture", "type": "pdf"}],
            "difficulty": "Intermediate",
            "views": "15.9K",
            "likes": 1200,
            "dislikes": 18,
            "saves": 560
        }
    ]

    for v_data in videos:
        Video.objects.create(
            title=v_data['title'],
            description=v_data['description'],
            videoUrl=v_data['videoUrl'],
            thumbnail=v_data['thumbnail'],
            duration=v_data['duration'],
            category=v_data['category'],
            instructor=v_data['instructor'],
            instructorAvatar=v_data['instructorAvatar'],
            lessonNumber=v_data['lessonNumber'],
            totalLessons=v_data['totalLessons'],
            learningPoints=v_data['learningPoints'],
            resources=v_data['resources'],
            difficulty=v_data['difficulty'],
            views=v_data['views'],
            likes=v_data['likes'],
            dislikes=v_data['dislikes'],
            saves=v_data['saves']
        )
    print(f"Successfully seeded {len(videos)} videos.")

if __name__ == "__main__":
    seed_data()
