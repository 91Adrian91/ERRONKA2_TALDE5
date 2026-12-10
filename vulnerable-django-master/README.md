# Bakery · Django

Versión corregida del proyecto Django del ejercicio. Conserva el catálogo, la búsqueda, los artículos, el registro, la autenticación y la publicación de artículos con imagen.

## Ejecutar en Windows

Con Python 3.11 o posterior disponible como `python`, ejecuta desde la raíz del repositorio:

```powershell
.\vulnerable-django-master\arrancar.ps1
```

El script crea `.venv`, instala las dependencias, aplica las migraciones a una base local vacía y muestra la web en `http://127.0.0.1:8000`. Puedes elegir otro puerto con `-Port 8080`. Registra una cuenta desde la web para publicar un artículo de prueba. Los datos, las imágenes subidas y el secreto local quedan en `.local`. Si la sesión de Windows bloquea scripts locales, ejecuta `powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\vulnerable-django-master\arrancar.ps1`.

```powershell
.\vulnerable-django-master\arrancar.ps1 -Check
```

La búsqueda usa el ORM y prescinde de `pickle` y de la cookie anterior. El inicio de sesión usa las comprobaciones de redirección de Django y añade un límite de intentos para la ejecución local. El cierre de sesión pide `POST` y la carga de imágenes valida formato, tamaño y dimensiones antes de guardarlas. El script selecciona una configuración de desarrollo exclusiva para `localhost`.
