from django.test import TestCase
from django.contrib.auth import get_user_model
from django.urls import reverse

from .models import Article


class ArticleTests(TestCase):
    def test_search_filters_articles(self):
        author = get_user_model().objects.create_user('writer')
        Article.objects.create(title='Apple pie', slug='apple-pie', body='Local recipe', author=author)
        Article.objects.create(title='Bread', slug='bread', body='Another recipe', author=author)
        response = self.client.get(reverse('articles:search'), {'query': 'apple'})
        self.assertContains(response, 'Apple pie')
        self.assertNotContains(response, 'Another recipe')
        self.assertNotIn('search_cookie', response.cookies)

    def test_missing_article_returns_404(self):
        response = self.client.get(reverse('articles:detail', args=['missing']))
        self.assertEqual(response.status_code, 404)

    def test_share_requires_login(self):
        response = self.client.get(reverse('articles:share'))
        self.assertEqual(response.status_code, 302)
        self.assertTrue(response.url.startswith(reverse('accounts:login')))

# Create your tests here.
