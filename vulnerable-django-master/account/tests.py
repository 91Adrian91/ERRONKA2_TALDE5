from django.test import TestCase
from django.contrib.auth import get_user_model
from django.urls import reverse


class AuthenticationTests(TestCase):
    def test_successful_login_returns_to_home(self):
        get_user_model().objects.create_user('writer', password='local-example-test-password')
        response = self.client.post(reverse('accounts:login'), {
            'username': 'writer', 'password': 'local-example-test-password',
        })
        self.assertRedirects(response, reverse('articles:home'))

    def test_logout_requires_post(self):
        response = self.client.get(reverse('accounts:logout'))
        self.assertEqual(response.status_code, 405)

# Create your tests here.
