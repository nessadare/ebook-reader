from django.urls import path
from .views import (
    BookListAPIView, PageDetailView, WordClickView,
    BookDetailAPIView, BookPagesAPIView, BookTranslateAPIView,
    UserStatusView, UserRegistrationView, UserLoginView, UserLogoutView, UserProfileView
)

urlpatterns = [
    path('books/', BookListAPIView.as_view(), name='book_list_api'),
    path('books/<int:pk>/', BookDetailAPIView.as_view(), name='book_detail_api'),
    path('books/<int:pk>/pages/', BookPagesAPIView.as_view(), name='book_pages_api'),
    path('books/<int:pk>/translate/',
         BookTranslateAPIView.as_view(), name='book_translate_api'),
    path('page/<int:pk>/', PageDetailView.as_view(), name='page_detail'),
    path('api/word_click/', WordClickView.as_view(), name='word-click'),
    path('user/status/', UserStatusView.as_view(), name='user_status'),
    path('user/register/', UserRegistrationView.as_view(), name='user_register'),
    path('user/login/', UserLoginView.as_view(), name='user_login'),
    path('user/logout/', UserLogoutView.as_view(), name='user_logout'),
    path('user/profile/', UserProfileView.as_view(), name='user_profile'),
]
