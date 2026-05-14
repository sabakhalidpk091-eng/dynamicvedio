from django.contrib import admin
from .models import Comment

@admin.register(Comment)
class CommentAdmin(admin.ModelAdmin):
    list_display = ('user', 'video', 'text', 'timestamp', 'likes')
    search_fields = ('user', 'text')
    list_filter = ('timestamp',)
