# Arrueren Docker ingurune bateratua

Tokiko erakustaldian `arrue-web` Compose proiektuak lau zerbitzu biltzen ditu.

| Zerbitzua | Eginkizuna | Tokiko sarbidea |
| --- | --- | --- |
| `web` | PHP eta Apache | `http://127.0.0.1:8080` |
| `db` | PHP webgunearen MySQL datu-basea | Compose sare pribatua |
| `django` | Bakery errezeten webgunea | `http://127.0.0.1:8000` |
| `bank-api` | Arrue Bank Lab aplikazioaren APIa | `http://127.0.0.1:3000/api/health` |

## Prestaketa eta abiaraztea

Erabili Docker Desktop edo `include` onartzen duen Docker Compose bertsio bat. Klonatu biltegiaren bi adarrak elkarren ondoko karpetetan:

```powershell
git clone --branch web/desarrollo --single-branch https://github.com/91Adrian91/ERRONKA2_TALDE5.git web-desarrollo
git clone --branch app/desarrollo --single-branch https://github.com/91Adrian91/ERRONKA2_TALDE5.git app-desarrollo
```

PHP webgunea lehen aldiz abiarazteko, kopiatu `web-desarrollo/.env.example` fitxategia `web-desarrollo/.env` izenarekin eta ezarri MySQL pasahitzak. Lehendik dagoen instalazioan, erabili indarrean dagoen `.env` fitxategia. Webaren karpeta beste toki batean badago, ezarri `ARRUE_WEB_DIR` bide absolutuarekin.

```powershell
Set-Location app-desarrollo
docker compose config --services
docker compose up -d --build --wait
docker compose ps
```

Konfigurazio nagusiak webaren Compose fitxategia eta `compose.apps.yaml` biltzen ditu. PHP zerbitzua MySQL prest dagoenean abiarazten da. Djangok migrazioak aplikatzen ditu zerbitzaria abiarazi aurretik.

## Android eta datuen iraunkortasuna

Ireki emuladorea edo konektatu Android gailua USB arazketarekin. Compose martxan dagoenean, komandoak APK fitxategia konpilatu eta instalatzen du, eta gailua APIari lotzen dio `adb reverse` erabiliz.

```powershell
.\Damn-Vulnerable-Bank-master\arrancar.ps1 -Modo Instalar
```

PHPren datu-basea, irudiak eta profilak `arrue-web_database`, `arrue-web_images` eta `arrue-web_profiles` bolumenetan daude. Django eta bankuaren APIaren datuak `arrue-web_django_data` eta `arrue-web_bank_data` bolumenetan gordetzen dira. Instalazio berri batean, bolumenak hasierako egoeratik sortzen dira. `docker compose stop` komandoak zerbitzuak gelditzen ditu eta datuak bolumenetan gordetzen dira.

## Egiaztapena

2026-12-11ko Windows erakustaldian lau zerbitzuak `healthy` egoeran zeuden. PHPren eta Djangoren portadek, Djangoren hiru errezeten irudiek eta APIaren osasun-ibilbideak HTTP `200` itzuli zuten. SQLiteko bi datu-baseek osotasun-egiaztapena gainditu zuten. Android gailutik Composeko APIrako azken proba gailua konektatutakoan egingo da.
