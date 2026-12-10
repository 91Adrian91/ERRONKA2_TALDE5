from io import BytesIO
from uuid import uuid4

from django import forms
from django.core.files.base import ContentFile
from PIL import Image, UnidentifiedImageError
from . import models

class CreateArticle(forms.ModelForm):
    class Meta:
        model = models.Article
        fields = ['title', 'body', 'slug', 'thumb']

    def clean_thumb(self):
        thumb = self.cleaned_data.get('thumb')
        if not thumb:
            return thumb
        if thumb.size > 2 * 1024 * 1024:
            raise forms.ValidationError('The image must be smaller than 2 MB.')
        try:
            thumb.seek(0)
            with Image.open(thumb) as source:
                if source.format not in {'JPEG', 'PNG'} or source.width * source.height > 4_000_000:
                    raise forms.ValidationError('Use a JPEG or PNG of up to 4 megapixels.')
                with BytesIO() as output:
                    source.convert('RGB').save(output, format='JPEG', quality=85)
                    if output.tell() > 2 * 1024 * 1024:
                        raise forms.ValidationError('The processed image is too large.')
                    return ContentFile(output.getvalue(), name=f'{uuid4().hex}.jpg')
        except (UnidentifiedImageError, OSError, Image.DecompressionBombError) as error:
            raise forms.ValidationError('Invalid image.') from error
