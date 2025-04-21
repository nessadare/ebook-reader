from django.urls import path
from .views import BookListView, PageDetailView, WordClickView

urlpatterns = [
    path('books/', BookListView.as_view(), name='book_list'),
    path('page/<int:pk>/', PageDetailView.as_view(), name='page_detail'),
    path('word_click/', WordClickView.as_view(), name='word_click'),
]
