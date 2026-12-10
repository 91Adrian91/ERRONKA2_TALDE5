from django.contrib.auth.decorators import login_required
from django.db.models import Q
from django.http import Http404
from django.shortcuts import redirect, render
from django.views.decorators.http import require_http_methods, require_safe

from .forms import CreateArticle
from .models import Article


@require_safe
def indexHome(request):
    return render(request, 'homepage/index.html', {'articles': Article.objects.order_by('date')})


@require_safe
def article_details(request, slug):
    article = Article.objects.filter(slug=slug).order_by('pk').first()
    if article is None:
        raise Http404
    return render(request, 'homepage/post.html', {'article': article})


@require_safe
def about(request):
    return render(request, 'homepage/about.html')


@login_required
@require_http_methods(['GET', 'POST'])
def share_article(request):
    form = CreateArticle(request.POST, request.FILES) if request.method == 'POST' else CreateArticle()
    if request.method == 'POST' and form.is_valid():
        article = form.save(commit=False)
        article.author = request.user
        article.save()
        return redirect('articles:home')
    return render(request, 'homepage/share.html', {'form': form})


@require_http_methods(['GET', 'POST'])
def search_articles(request):
    query = (request.POST if request.method == 'POST' else request.GET).get('query', '').strip()[:100]
    results = Article.objects.order_by('date')
    if query:
        results = results.filter(Q(title__icontains=query) | Q(body__icontains=query))
    return render(request, 'homepage/search.html', {'results': results[:100]})
