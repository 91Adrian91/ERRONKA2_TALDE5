# Arrue Bank Lab

Adaptación local de Damn Vulnerable Bank para la entrega de Arrue. El cliente conserva un icono del proyecto original. La pantalla nativa y la API se han reimplementado para trabajar con cuentas y saldos ficticios. Permite crear cuentas, iniciar y cerrar sesión, consultar el saldo, guardar beneficiarios, hacer transferencias y consultar movimientos.

## Ejecutar en Windows

Necesitas Node.js 24 o posterior, JDK 17, Gradle 8.13, Android SDK Platform 36 y Platform Tools. Abre un emulador Android o conecta un dispositivo con depuración USB antes de ejecutar el script.

```powershell
.\Damn-Vulnerable-Bank-master\arrancar.ps1
```

El script compila e instala el APK de depuración, abre la aplicación y ejecuta la API en `127.0.0.1:3000`. Mantén la terminal abierta. Si hay varios dispositivos, indica su identificador con `-Dispositivo`. Para indicar una instalación concreta de Gradle, usa `-Gradle 'C:\ruta\gradle.bat'`. Si la sesión de Windows bloquea scripts locales, ejecuta `powershell.exe -NoProfile -ExecutionPolicy RemoteSigned -File .\Damn-Vulnerable-Bank-master\arrancar.ps1`.

```powershell
.\Damn-Vulnerable-Bank-master\arrancar.ps1 -Modo Api
.\Damn-Vulnerable-Bank-master\arrancar.ps1 -Modo Comprobar
```

El primer comando ejecuta solo la API y el segundo prueba la API y compila Android sin instalar el APK. También puedes abrir `DamnVulnerableBank` en Android Studio.

Si la API ya está en marcha en Docker, usa `arrancar.ps1 -Modo Instalar` para compilar, instalar y abrir la app con esa API.

## Alcance

- La API usa consultas parametrizadas, transacciones atómicas, hashes `scrypt`, sesiones opacas con caducidad y límites de intentos. Guarda los datos en `.local/bank.sqlite3`.
- Android mantiene la sesión en memoria. Solo la compilación de depuración permite HTTP al `127.0.0.1` del dispositivo mediante `adb reverse`. El servidor escucha exclusivamente en el equipo local.
- Cada cuenta de prueba empieza con 100 € ficticios. Crea dos cuentas para probar beneficiarios y transferencias. Esta versión cubre el flujo de usuario. Las pantallas de administración y la descarga de PDF del laboratorio original quedan fuera.

El icono procede de Damn Vulnerable Bank. Consulta la [licencia del proyecto original](LICENSE).
