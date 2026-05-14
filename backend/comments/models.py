from django.db import models
from videos.models import Video

class Comment(models.Model):
    video = models.ForeignKey(Video, on_delete=models.CASCADE, related_name='comments')
    user = models.CharField(max_length=100)
    avatar = models.CharField(max_length=10, blank=True)
    text = models.TextField()
    timestamp = models.DateTimeField(auto_now_add=True)
    likes = models.IntegerField(default=0)

    def __str__(self):
        return f"{self.user}: {self.text[:20]}..."
