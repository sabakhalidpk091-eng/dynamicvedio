from django.db import models

class Video(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField()
    videoUrl = models.URLField()
    thumbnail = models.URLField()
    duration = models.CharField(max_length=50)
    category = models.CharField(max_length=100)
    instructor = models.CharField(max_length=100)
    instructorAvatar = models.CharField(max_length=255, blank=True)
    lessonNumber = models.IntegerField()
    totalLessons = models.IntegerField()
    learningPoints = models.JSONField(default=list)
    resources = models.JSONField(default=list)
    difficulty = models.CharField(max_length=50, choices=[
        ('Beginner', 'Beginner'),
        ('Intermediate', 'Intermediate'),
        ('Advanced', 'Advanced'),
    ])
    views = models.CharField(max_length=50, default="0")
    updatedAt = models.DateTimeField(auto_now=True)
    likes = models.IntegerField(default=0)
    dislikes = models.IntegerField(default=0)
    saves = models.IntegerField(default=0)
    isCompleted = models.BooleanField(default=False)

    def __str__(self):
        return self.title
