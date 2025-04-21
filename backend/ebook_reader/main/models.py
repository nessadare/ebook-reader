from django.db import models


class Book(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)

    def __str__(self):
        return self.title


class Page(models.Model):
    book = models.ForeignKey(
        Book, on_delete=models.CASCADE, related_name='pages')
    number = models.PositiveIntegerField()  # Page number within the book
    content = models.TextField()  # Full text content of the page

    def __str__(self):
        return f"Page {self.number} of {self.book.title}"


class WordData(models.Model):
    page = models.ForeignKey(
        Page, on_delete=models.CASCADE, related_name='words')
    word = models.CharField(max_length=100)
    click_count = models.PositiveIntegerField(default=0)
    translation = models.CharField(max_length=255, blank=True, null=True)
    # You can add fields such as language or timestamp if needed

    def __str__(self):
        return f"'{self.word}' on {self.page}"
