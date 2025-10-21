from django.views.generic import ListView, DetailView, View
from django.shortcuts import get_object_or_404
from django.http import JsonResponse
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt
from rest_framework import generics, permissions, status
from rest_framework.response import Response
from rest_framework.views import APIView
from .models import Book, Page, WordData, User
from .serializers import BookSerializer, PageSerializer, UserSerializer, UserRegistrationSerializer
from django.contrib.auth import authenticate, login as django_login, logout as django_logout
import json
from django.db.models import Q
from django.db.models import Sum

# 1. API List view for all books using Django REST Framework


class BookListAPIView(generics.ListAPIView):
    queryset = Book.objects.all()
    serializer_class = BookSerializer
    permission_classes = []  # Allow unauthenticated access

    def get_queryset(self):
        queryset = Book.objects.all()
        search_query = self.request.query_params.get('q', None)
        if search_query:
            queryset = queryset.filter(
                Q(title__icontains=search_query) |
                Q(description__icontains=search_query)
            )
        return queryset

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

# 2. API Detail view for a single book


class BookDetailAPIView(generics.RetrieveAPIView):
    queryset = Book.objects.all()
    serializer_class = BookSerializer
    permission_classes = []  # Allow unauthenticated access

    def get_serializer_context(self):
        context = super().get_serializer_context()
        context['request'] = self.request
        return context

# 3. API view for book pages


class BookPagesAPIView(generics.ListAPIView):
    serializer_class = PageSerializer
    permission_classes = []  # Allow unauthenticated access

    def get_queryset(self):
        book_id = self.kwargs['pk']
        return Page.objects.filter(book_id=book_id).order_by('number')

# 4. API view for word translation


class BookTranslateAPIView(View):
    def post(self, request, pk):
        try:
            data = json.loads(request.body)
            word = data.get('word')
            if not word:
                return JsonResponse({'error': 'Word is required'}, status=400)

            # For demonstration, we'll just reverse the word as a "translation"
            translation = word[::-1]

            return JsonResponse({
                'word': word,
                'translation': translation
            })
        except json.JSONDecodeError:
            return JsonResponse({'error': 'Invalid JSON'}, status=400)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)

# 5. List view for all books using Django's ListView


class BookListView(ListView):
    model = Book
    template_name = "book_list.html"  # Create this template to list all books.

# 6. Detail view for a Page


class PageDetailView(DetailView):
    model = Page
    template_name = "page_detail.html"  # Template that displays one page.

    def get_context_data(self, **kwargs):
        context = super().get_context_data(**kwargs)
        page = self.get_object()
        # Process the page content into words. (This is a naive split
        # – you may want a more robust method for production.)
        words = page.content.split()
        context['words'] = words

        # Map existing WordData objects for faster lookup in templates:
        worddata_qs = page.words.all()
        worddata_dict = {wd.word: wd for wd in worddata_qs}
        context['worddata_dict'] = worddata_dict
        return context

# 7. AJAX view to update word click data


class WordClickView(View):
    def post(self, request, *args, **kwargs):
        try:
            # Parse JSON data
            data = json.loads(request.body)
            page_id = data.get('page_id')
            word = data.get('word')

            if not page_id or not word:
                return JsonResponse({'error': 'Missing page_id or word.'}, status=400)

            # Get the page or return 404 if not found
            page = get_object_or_404(Page, id=page_id)

            # Retrieve or create the global WordData object for this word on the page.
            word_data, created = WordData.objects.get_or_create(
                page=page, word=word, user__isnull=True)
            # Increment global click count
            word_data.click_count += 1

            # If a translation is not yet set, translate on the fly.
            if not word_data.translation:
                word_data.translation = word[::-1]

            word_data.save()

            # If user is authenticated, also update per-user record
            user_translation = None
            user_click_count = None
            if request.user.is_authenticated:
                from .models import UserWordData
                user = request.user
                user_wd, uw_created = UserWordData.objects.get_or_create(
                    user=user, page=page, word=word)
                user_wd.click_count += 1
                if not user_wd.translation:
                    user_wd.translation = word[::-1]
                user_wd.save()
                user_translation = user_wd.translation
                user_click_count = user_wd.click_count

            # Return the updated data as JSON
            return JsonResponse({
                'word': word,
                'click_count': word_data.click_count,
                'translation': word_data.translation,
                'user_translation': user_translation,
                'user_click_count': user_click_count,
            })
        except json.JSONDecodeError:
            return JsonResponse({'error': 'Invalid JSON data.'}, status=400)
        except Exception as e:
            return JsonResponse({'error': str(e)}, status=500)


class UserStatusView(APIView):
    permission_classes = []  # Allow unauthenticated access

    def get(self, request):
        if request.user.is_authenticated:
            serializer = UserSerializer(request.user)
            return Response({
                'isAuthenticated': True,
                'user': serializer.data
            })
        else:
            # For unauthenticated users, return a default response
            return Response({
                'isAuthenticated': False,
                'user': None
            })


class UserRegistrationView(generics.CreateAPIView):
    serializer_class = UserRegistrationSerializer
    permission_classes = [permissions.AllowAny]

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        if serializer.is_valid():
            user = serializer.save()
            # Log the user in after successful registration so session cookie is set
            try:
                django_login(request, user)
            except Exception:
                # If login fails for any reason, we still return success for registration
                pass
            return Response({
                'status': 'success',
                'message': 'User registered successfully',
                'user': UserSerializer(user).data
            }, status=status.HTTP_201_CREATED)
        return Response({
            'status': 'error',
            'errors': serializer.errors
        }, status=status.HTTP_400_BAD_REQUEST)


class UserLoginView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request, *args, **kwargs):
        data = request.data if hasattr(
            request, 'data') else json.loads(request.body)
        email = data.get('email')
        password = data.get('password')
        if not email or not password:
            return Response({'error': 'Email and password are required.'}, status=status.HTTP_400_BAD_REQUEST)

        user = authenticate(request, username=email, password=password)
        if user is None:
            return Response({'error': 'Invalid credentials.'}, status=status.HTTP_400_BAD_REQUEST)

        django_login(request, user)
        return Response({'status': 'success', 'message': 'Logged in successfully'})


class UserLogoutView(APIView):
    permission_classes = [permissions.AllowAny]

    def post(self, request, *args, **kwargs):
        # Log out the current user
        try:
            django_logout(request)
            return Response({'status': 'success', 'message': 'Logged out successfully'})
        except Exception as e:
            return Response({'status': 'error', 'message': str(e)}, status=status.HTTP_500_INTERNAL_SERVER_ERROR)


class UserProfileView(APIView):
    permission_classes = [permissions.IsAuthenticated]

    def get(self, request, *args, **kwargs):
        user = request.user
        # Basic user info
        user_data = UserSerializer(user).data

        # Books (no per-user tracking available; return all books as a starting point)
        books = Book.objects.all()
        books_serialized = BookSerializer(
            books, many=True, context={'request': request}).data

        # Word translation stats (global since WordData isn't per-user)
        total_translated_words = WordData.objects.filter(
            translation__isnull=False).count()
        total_clicks_agg = WordData.objects.aggregate(
            total_clicks=Sum('click_count'))
        total_clicks = total_clicks_agg.get('total_clicks') or 0

        # Top translated words by clicks
        top_words_qs = WordData.objects.filter(
            translation__isnull=False).order_by('-click_count')[:10]
        top_words = [
            {
                'word': wd.word,
                'translation': wd.translation,
                'click_count': wd.click_count,
                'book': wd.page.book.title if wd.page and wd.page.book else None
            }
            for wd in top_words_qs
        ]

        return Response({
            'user': user_data,
            'books': books_serialized,
            'stats': {
                'total_books': books.count(),
                'total_translated_words': total_translated_words,
                'total_clicks': total_clicks,
                'top_words': top_words,
            }
        })
