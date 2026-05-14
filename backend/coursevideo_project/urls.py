from django.contrib import admin
from django.urls import path
from videos import views as video_views
from comments import views as comment_views

urlpatterns = [
    path('admin/', admin.site.urls),

    # Frontend Dashboard Endpoints
    path('api/admin/verify/', video_views.verify_admin, name='verify_admin'),
    path('api/videos/', video_views.handle_videos, name='handle_videos'),
    path('api/videos/<int:video_id>/', video_views.edit_video, name='edit_video'),
    
    # Simple Actions
    path('api/videos/<int:video_id>/like/', video_views.like_video, name='like_video'),
    path('api/videos/<int:video_id>/dislike/', video_views.dislike_video, name='dislike_video'),
    path('api/videos/<int:video_id>/save/', video_views.save_video, name='save_video'),
    path('api/videos/<int:video_id>/complete/', video_views.toggle_complete, name='toggle_complete'),

    # Comments
    path('api/comments/', comment_views.handle_comments, name='handle_comments'),
    path('api/comments/<int:comment_id>/like/', comment_views.like_comment, name='like_comment'),
]
