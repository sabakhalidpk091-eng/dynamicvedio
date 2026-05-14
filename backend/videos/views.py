from rest_framework.decorators import api_view
from rest_framework.response import Response
from rest_framework import status
from .models import Video
from .serializers import VideoSerializer
from django.conf import settings
import os

@api_view(['GET', 'POST'])
def handle_videos(request):
    """Sari videos fetch karna aur nai video add karna."""
    if request.method == 'GET':
        videos = Video.objects.all()
        serializer = VideoSerializer(videos, many=True)
        return Response(serializer.data)
    
    if request.method == 'POST':
        # Admin key check (Frontend se 'x-admin-key' header aata hai)
        key = request.headers.get('x-admin-key')
        if key != os.getenv('ADMIN_KEY', 'admin123'):
            return Response({'error': 'Unauthorized'}, status=401)
            
        serializer = VideoSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

@api_view(['PUT', 'DELETE'])
def edit_video(request, video_id):
    """Video update ya delete karna."""
    try:
        video = Video.objects.get(id=video_id)
    except Video.DoesNotExist:
        return Response({'error': 'Not found'}, status=404)

    # Admin key check
    key = request.headers.get('x-admin-key')
    if key != os.getenv('ADMIN_KEY', 'admin123'):
        return Response({'error': 'Unauthorized'}, status=401)

    if request.method == 'PUT':
        serializer = VideoSerializer(video, data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data)
        return Response(serializer.errors, status=400)
        
    if request.method == 'DELETE':
        video.delete()
        return Response(status=204)

@api_view(['GET'])
def verify_admin(request):
    """Admin key verify karne ka endpoint."""
    key = request.headers.get('x-admin-key')
    if key == os.getenv('ADMIN_KEY', 'admin123'):
        return Response({'success': True})
    return Response({'error': 'Invalid Key'}, status=401)

# Baki actions (Like/Dislike) simple rakhte hain
@api_view(['POST'])
def like_video(request, video_id):
    video = Video.objects.get(id=video_id)
    video.likes += 1
    video.save()
    return Response({'likes': video.likes})

@api_view(['POST'])
def dislike_video(request, video_id):
    video = Video.objects.get(id=video_id)
    video.dislikes += 1
    video.save()
    return Response({'dislikes': video.dislikes})

@api_view(['POST'])
def save_video(request, video_id):
    video = Video.objects.get(id=video_id)
    video.saves += 1
    video.save()
    return Response({'saves': video.saves})

@api_view(['POST'])
def toggle_complete(request, video_id):
    video = Video.objects.get(id=video_id)
    video.isCompleted = not video.isCompleted
    video.save()
    return Response({'isCompleted': video.isCompleted})
