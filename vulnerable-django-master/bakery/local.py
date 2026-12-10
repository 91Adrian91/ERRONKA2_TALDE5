from django.core.management.utils import get_random_secret_key

from .settings import *
from .settings import LOCAL_DIR, SECRET_KEY

LOCAL_DIR.mkdir(exist_ok=True)
secret_path = LOCAL_DIR / 'secret-key'
if not SECRET_KEY:
    try:
        with secret_path.open('x', encoding='utf-8') as secret_file:
            secret_file.write(get_random_secret_key())
    except FileExistsError:
        pass
    SECRET_KEY = secret_path.read_text(encoding='utf-8').strip()

DEBUG = True
ALLOWED_HOSTS = ['localhost', '127.0.0.1', '[::1]']
SESSION_COOKIE_SECURE = False
CSRF_COOKIE_SECURE = False
SECURE_SSL_REDIRECT = False
