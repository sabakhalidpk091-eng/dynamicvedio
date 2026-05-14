from rest_framework.decorators import api_view
from rest_framework.response import Response
from .models import Comment
from .serializers import CommentSerializer

@api_view(['GET', 'POST'])
def handle_comments(request):
    """Comments fetch aur add karne ka simple function."""
    if request.method == 'GET':
        video_id = request.query_params.get('video_id')
        comments = Comment.objects.filter(video_id=video_id) if video_id else Comment.objects.all()
        serializer = CommentSerializer(comments, many=True)
        return Response(serializer.data)
    
    if request.method == 'POST':
        serializer = CommentSerializer(data=request.data)
        if serializer.is_valid():
            serializer.save()
            return Response(serializer.data, status=201)
        return Response(serializer.errors, status=400)

@api_view(['POST'])
def like_comment(request, comment_id):
    """Comment ko like karne ka simple function."""
    try:
        comment = Comment.objects.get(id=comment_id)
        comment.likes += 1
        comment.save()
        return Response({'likes': comment.likes})
    except Comment.DoesNotExist:
        return Response({'error': 'Comment not found'}, status=404)
