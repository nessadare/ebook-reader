from django.db import models
from django.contrib.auth.models import AbstractUser
from django.utils.translation import gettext_lazy as _


class User(AbstractUser):
    email = models.EmailField(_('email address'), unique=True)
    profile_image = models.ImageField(
        upload_to='profile_images/', blank=True, null=True)
    bio = models.TextField(blank=True, null=True)
    created_at = models.DateTimeField(auto_now_add=True)
    last_login = models.DateTimeField(auto_now=True)

    USERNAME_FIELD = 'email'
    REQUIRED_FIELDS = ['username']

    def __str__(self):
        return self.email


class Book(models.Model):
    title = models.CharField(max_length=255)
    description = models.TextField(blank=True, null=True)
    cover_image = models.ImageField(
        upload_to='book_covers/', blank=True, null=True)
    is_default = models.BooleanField(
        default=False, help_text="Mark this book as the default book for users who aren't logged in")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    def __str__(self):
        return self.title

    def save(self, *args, **kwargs):
        # Ensure only one book is marked as default
        if self.is_default:
            Book.objects.filter(is_default=True).exclude(
                id=self.id).update(is_default=False)
        super().save(*args, **kwargs)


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
    # Optional user FK for per-user tracking (legacy; prefer UserWordData for personal stats)
    user = models.ForeignKey('User', on_delete=models.CASCADE,
                             null=True, blank=True, related_name='worddata')

    def __str__(self):
        return f"'{self.word}' on {self.page}"


class UserWordData(models.Model):
    user = models.ForeignKey(
        'User', on_delete=models.CASCADE, related_name='user_worddata')
    page = models.ForeignKey(
        Page, on_delete=models.CASCADE, related_name='user_words')
    word = models.CharField(max_length=100)
    click_count = models.PositiveIntegerField(default=0)
    translation = models.CharField(max_length=255, blank=True, null=True)

    class Meta:
        unique_together = ('user', 'page', 'word')

    def __str__(self):
        return f"{self.user.email}: '{self.word}' on {self.page}"
