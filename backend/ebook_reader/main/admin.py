from django.contrib import admin
from django.utils.html import format_html
from .models import Book, Page, WordData, User


class PageInline(admin.TabularInline):
    model = Page
    extra = 1
    fields = ('number', 'content')
    ordering = ('number',)


@admin.register(Book)
class BookAdmin(admin.ModelAdmin):
    list_display = ('title', 'is_default', 'page_count',
                    'created_at', 'cover_image_preview')
    list_filter = ('is_default', 'created_at')
    search_fields = ('title', 'description')
    inlines = [PageInline]
    actions = ['set_as_default']

    def page_count(self, obj):
        return obj.pages.count()
    page_count.short_description = 'Pages'

    def cover_image_preview(self, obj):
        if obj.cover_image:
            return format_html('<img src="{}" width="50" height="50" style="object-fit: cover; border-radius: 5px;" />', obj.cover_image.url)
        return "No cover"
    cover_image_preview.short_description = 'Cover'

    def set_as_default(self, request, queryset):
        if queryset.count() == 1:
            book = queryset.first()
            book.is_default = True
            book.save()
            self.message_user(
                request, f'"{book.title}" has been set as the default book.')
        else:
            self.message_user(
                request, 'Please select exactly one book to set as default.', level='ERROR')
    set_as_default.short_description = 'Set as default book'


@admin.register(Page)
class PageAdmin(admin.ModelAdmin):
    list_display = ('book', 'number', 'content_preview')
    list_filter = ('book',)
    search_fields = ('content', 'book__title')
    ordering = ('book', 'number')

    def content_preview(self, obj):
        return obj.content[:100] + '...' if len(obj.content) > 100 else obj.content
    content_preview.short_description = 'Content'


@admin.register(WordData)
class WordDataAdmin(admin.ModelAdmin):
    list_display = ('word', 'page', 'click_count', 'translation')
    list_filter = ('page__book',)
    search_fields = ('word', 'translation', 'page__book__title')
    ordering = ('-click_count', 'word')


@admin.register(User)
class UserAdmin(admin.ModelAdmin):
    list_display = ('username', 'email', 'profile_image_preview',
                    'created_at', 'last_login')
    search_fields = ('username', 'email')
    ordering = ('-created_at',)

    def profile_image_preview(self, obj):
        if obj.profile_image:
            return format_html('<img src="{}" width="50" height="50" style="object-fit: cover; border-radius: 50%;" />', obj.profile_image.url)
        return "No image"
    profile_image_preview.short_description = 'Profile'
