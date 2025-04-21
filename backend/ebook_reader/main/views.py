from django.views.generic import ListView, DetailView, View
from django.shortcuts import get_object_or_404
from django.http import JsonResponse
from .models import Book, Page, WordData
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import csrf_exempt

# 1. List view for all books


class BookListView(ListView):
    model = Book
    # Create this template to list all books.
    template_name = "book_list.html"

# 2. Detail view for a Page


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

# 3. AJAX view to update word click data and provide (simulated) translation:


@method_decorator(csrf_exempt, name='dispatch')
class WordClickView(View):
    def post(self, request, *args, **kwargs):
        # Expecting POST data with 'page_id' and 'word'
        page_id = request.POST.get('page_id')
        word = request.POST.get('word')
        if not page_id or not word:
            return JsonResponse({'error': 'Missing page_id or word.'}, status=400)

        # Get the page or return 404 if not found
        page = get_object_or_404(Page, id=page_id)

        # Retrieve or create the WordData object for this word on the page.
        word_data, created = WordData.objects.get_or_create(
            page=page, word=word)
        # Increment click count
        word_data.click_count += 1

        # If a translation is not yet set, translate on the fly.
        # (For demonstration purposes, we're just reversing the word as our "translation.")
        if not word_data.translation:
            word_data.translation = word[::-1]

        word_data.save()

        # Return the updated data as JSON
        return JsonResponse({
            'word': word,
            'click_count': word_data.click_count,
            'translation': word_data.translation,
        })
