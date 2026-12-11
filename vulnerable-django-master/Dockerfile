FROM python:3.11-slim-bookworm

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1 \
    DJANGO_SETTINGS_MODULE=bakery.local
WORKDIR /app

COPY requirements.txt ./
RUN python -m pip install --no-cache-dir -r requirements.txt \
    && groupadd --system --gid 10001 bakery \
    && useradd --system --uid 10001 --gid bakery bakery \
    && install -d -o bakery -g bakery /app/.local

COPY manage.py ./
COPY account/ ./account/
COPY bakery/ ./bakery/
COPY homepage/ ./homepage/
COPY templates/ ./templates/
COPY assets/ ./assets/

USER bakery
EXPOSE 8000
CMD ["sh", "-ec", "python manage.py migrate --noinput && exec python manage.py runserver 0.0.0.0:8000 --noreload"]
