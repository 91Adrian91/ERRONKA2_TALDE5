from django.contrib.auth import login, logout
from django.contrib.auth.forms import UserCreationForm
from django.contrib.auth.views import LoginView
from django.core.cache import cache
from django.shortcuts import redirect, render
from django.utils.crypto import salted_hmac
from django.views.decorators.http import require_http_methods, require_POST


class RateLimitedLogin(LoginView):
    template_name = 'account/login.html'

    def post(self, request, *args, **kwargs):
        client = request.META.get('REMOTE_ADDR', '')
        self.rate_key = salted_hmac('login-rate', client).hexdigest()
        if cache.get(self.rate_key, 0) >= 10:
            return self.render_to_response(self.get_context_data(form=self.get_form()), status=429)
        return super().post(request, *args, **kwargs)

    def form_invalid(self, form):
        if not cache.add(self.rate_key, 1, 600):
            try:
                cache.incr(self.rate_key)
            except ValueError:
                cache.add(self.rate_key, 1, 600)
        return super().form_invalid(form)

    def form_valid(self, form):
        cache.delete(self.rate_key)
        return super().form_valid(form)


login_view = RateLimitedLogin.as_view()


@require_http_methods(['GET', 'POST'])
def signup_view(request):
    form = UserCreationForm(request.POST) if request.method == 'POST' else UserCreationForm()
    if request.method == 'POST' and form.is_valid():
        login(request, form.save())
        return redirect('articles:home')
    return render(request, 'account/signup.html', {'form': form})


@require_POST
def logout_view(request):
    logout(request)
    return redirect('articles:home')
