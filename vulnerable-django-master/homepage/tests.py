from io import BytesIO

from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import SimpleTestCase, TestCase
from django.urls import reverse
from PIL import Image

from .forms import CreateArticle
from .models import Article


class ImageValidationTests(SimpleTestCase):
    def test_uploaded_png_is_reencoded_as_jpeg(self):
        with BytesIO() as image_bytes:
            with Image.new('RGB', (12, 8), 'white') as source:
                source.save(image_bytes, format='PNG')
            upload = SimpleUploadedFile('cover.png', image_bytes.getvalue(), content_type='image/png')
        form = CreateArticle(
            data={'title': 'Apple pie', 'slug': 'apple-pie', 'body': 'Local recipe'},
            files={'thumb': upload},
        )
        self.assertTrue(form.is_valid(), form.errors)
        thumb = form.cleaned_data['thumb']
        self.assertTrue(thumb.name.endswith('.jpg'))
        with Image.open(thumb) as processed:
            self.assertEqual(processed.format, 'JPEG')
            self.assertEqual(processed.size, (12, 8))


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
