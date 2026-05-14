from django.contrib import admin
from .models import Video

@admin.register(Video)
class VideoAdmin(admin.ModelAdmin):
    # List view mein kya nazar aaye
    list_display = ('title', 'category', 'instructor', 'lessonNumber', 'likes', 'isCompleted')
    
    # Filtering ke options
    list_filter = ('category', 'difficulty', 'isCompleted')
    
    # Search bar
    search_fields = ('title', 'instructor', 'description')
    
    # Form ke andar fields ki grouping (Organization)
    fieldsets = (
        ('Basic Information', {
            'fields': ('title', 'description', 'category', 'difficulty')
        }),
        ('Instructor Details', {
            'fields': ('instructor', 'instructorAvatar')
        }),
        ('Video Content', {
            'fields': ('videoUrl', 'thumbnail', 'duration', 'lessonNumber', 'totalLessons')
        }),
        ('Extra Data (JSON)', {
            'fields': ('learningPoints', 'resources'),
            'description': 'Enter data in JSON format (e.g. ["point 1", "point 2"])'
        }),
        ('Stats & State', {
            'fields': ('views', 'likes', 'dislikes', 'saves', 'isCompleted')
        }),
    )
