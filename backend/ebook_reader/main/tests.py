from django.test import TestCase, Client
from django.urls import reverse
from .models import User, Book, Page, WordData, UserWordData


class AuthAndProfileTests(TestCase):
    def setUp(self):
        self.client = Client()
        # Create a book and a page
        self.book = Book.objects.create(title='Test Book')
        self.page = Page.objects.create(
            book=self.book, number=1, content='hello world')

    def test_register_login_logout_and_profile(self):
        # Register
        resp = self.client.post(reverse('user_register'), {
            'username': 'tester',
            'email': 'tester@example.com',
            'password': 'testpass123',
            'password_confirm': 'testpass123'
        }, content_type='application/json')
        self.assertEqual(resp.status_code, 201)

        # After registration, session should be logged in
        resp = self.client.get(reverse('user_status'))
        self.assertEqual(resp.status_code, 200)
        self.assertTrue(resp.json().get('isAuthenticated'))

        # Click a word (per-user tracking)
        resp = self.client.post(reverse(
            'word-click'), data='{"page_id": %d, "word": "hello"}' % self.page.id, content_type='application/json')
        self.assertEqual(resp.status_code, 200)
        data = resp.json()
        self.assertIn('user_click_count', data)
        self.assertEqual(data.get('user_click_count'), 1)

        # Profile should reflect per-user stats (top words should include 'hello')
        resp = self.client.get(reverse('user_profile'))
        self.assertEqual(resp.status_code, 200)
        profile = resp.json()
        self.assertIn('stats', profile)
        self.assertGreaterEqual(profile['stats']['total_translated_words'], 1)

        # Logout
        resp = self.client.post(reverse('user_logout'))
        self.assertEqual(resp.status_code, 200)

        # After logout, status should be unauthenticated
        resp = self.client.get(reverse('user_status'))
        self.assertEqual(resp.status_code, 200)
        self.assertFalse(resp.json().get('isAuthenticated'))
