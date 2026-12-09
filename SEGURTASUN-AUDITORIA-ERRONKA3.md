# SEGURTASUN-AUDITORIA TXOSTENA

## 3. erronkako aplikazio ahultasunen azterketa

**Dokumentuaren egoera:** Bukaera
**Hizkuntza:** Euskara
**Iratzi-data:** 2026-12-09
**Azterketa-eremua:**

- `vulnerable-django-master`
- `Damn-Vulnerable-Bank-master`
- Django aplikazioa
- Android aplikazioa
- Node.js/Sequelize backend zerbitzaria
- MySQL/Docker konfigurazioa

**Azterketa motak:** kodearen berrikuspen estatikoa, konfigurazioaren berrikuspena eta arriskuaren ebaluazioa.

> Oharra: txosten honek 10 aurkikuntza nagusi dokumentatzen ditu. Berrikuspen hau ez da adierazpen-agortea edo penetrazio-proba osoa; zerrendan ez daude agian identifikatu gabeko beste ahultasun batzuk.

---

## Laburpen exekutiboa

Aztertu diren bi aplikazioetan hamar ahultasun nagusi identifikatu dira: bat kritikoa, sei larriak eta hiru ertainak.

| Maila | Kopurua |
|---|---:|
| 🔴 Kritikoa | 1 |
| 🟠 Larria | 5 |
| 🟡 Ertaina | 4 |
| ⚪ Txikia | 0 |

Arriskurik larrienak hauek dira:

1. Django aplikazioan, erabiltzaileak kontrolatutako cookie bat Python objektu gisa deserializatzea.
2. Backendaren JWT autentifikazio-gako finkoa eta publikoa erabiltzea.
3. Pasahitzak testu soilean erabiltzaile eta datu-baseko erregistroetan gordetzea.
4. Androideko saldoa eta diru-transferentziak bideratzen dituzten jarduera exportatuak edukitzea.
5. Android aplikazioak HTTP trafikoa eta erabiltzaileak instalatutako ziurtagiriak onartzea.

Berehalako lehentasuna: deserializazio kritikoa eta autentifikazioa berrikustea, pasahitzak hash-ingurura migratzea, jarduera exportatuak desgaitzea eta komunikazio zifratuan bakarrik erabiltzea.

## Aurkikuntzen taula

| # | Maila | Fitxategia | Lerroak | Ahultasuna | Konfiantza |
|---|---|---|---|---|---|
| 1 | 🔴 KRITIKOA | [homepage/views.py](vulnerable-django-master/homepage/views.py) | 48-50 | Python `pickle` deserializazio ez-segurua cookie bidez | 10/10 |
| 2 | 🟠 LARRIA | [validateToken.js](Damn-Vulnerable-Bank-master/BackendServer/middlewares/validateToken.js) | 28, 77 | JWT gako finko eta publikoa | 10/10 |
| 3 | 🟠 LARRIA | [schema+data.sql](Damn-Vulnerable-Bank-master/BackendServer/database/schema+data.sql) | 29-33 | Pasahitzak testu soilean gordetzea | 10/10 |
| 4 | 🟠 LARRIA | [AndroidManifest.xml](Damn-Vulnerable-Bank-master/DamnVulnerableBank/app/src/main/AndroidManifest.xml) | 42, 51 | Banku-operazioak daramatzaten jarduera exportatuak | 10/10 |
| 5 | 🟠 LARRIA | [AndroidManifest.xml](Damn-Vulnerable-Bank-master/DamnVulnerableBank/app/src/main/AndroidManifest.xml) eta [network_security_config.xml](Damn-Vulnerable-Bank-master/DamnVulnerableBank/app/src/main/res/xml/network_security_config.xml) | 18; 3-5 | HTTP cleartext eta erabiltzaile-CA konfiantza | 9/10 |
| 6 | 🟠 LARRIA | [BankLogin.java](Damn-Vulnerable-Bank-master/DamnVulnerableBank/app/src/main/java/com/app/damnvulnerablebank/BankLogin.java) | 88-89 | JWT-a logetan eta SharedPreferences batean modu ez-seguruan gordetzea | 9/10 |
| 7 | 🟡 ERTAINA | [account/views.py](vulnerable-django-master/account/views.py) eta [login.html](vulnerable-django-master/account/templates/account/login.html) | 36; 21-23 | Irekitako birzuzentze esteka | 9/10 |
| 8 | 🟡 ERTAINA | [transfer.js](Damn-Vulnerable-Bank-master/BackendServer/lib/api/Balance/transfer.js) | 31, 48, 55 | Zenbatekoaren baliozkotze eta SQL-konfigurazio ez-segurua | 8/10 |
| 9 | 🟡 ERTAINA | [CurrencyRates.java](Damn-Vulnerable-Bank-master/DamnVulnerableBank/app/src/main/java/com/app/damnvulnerablebank/CurrencyRates.java) | 31-38 | WebViewrako kanpoko URL-a baliozkotu gabe | 10/10 |
| 10 | 🟡 ERTAINA | [docker-compose.yml](Damn-Vulnerable-Bank-master/BackendServer/docker-compose.yml) eta [config.json](Damn-Vulnerable-Bank-master/BackendServer/config/config.json) | 16-17; 4,11,18 | Datu-basearen kredentzial finkoak eta kodean sartuta | 10/10 |

---

# 1. Python `pickle` deserializazio ez-segurua

**Maila:** 🔴 KRITIKOA
**Konfiantza:** 10/10
**Kategoria:** Urruneko kode-exekuzioa / deserializazio ez-segurua

## Kokapena

`vulnerable-django-master/homepage/views.py:48-50`

```python
cookie = request.COOKIES.get('search_cookie')
cookie = pickle.loads(base64.b64decode(cookie))
```

## Deskribapena

Aplikazioak bezeroaren cookiearen edukia `Base64` moduan deskodetzen du eta gero `pickle.loads`-ekin deserializatzen du. Cookiearen edukia erabiltzaileak kontrola dezakeenez, Python objektu maltzuratuak JSON edo biltegiratze forma arrunt gisa hartu beharrean exekutatu daitezke.

## Erabiltzeko eszenatokia

1. Erasotzaileak cookie bat sortzen du.
2. Payloadak `pickle` birbideratzea edo komando bat exekutatzen duen klasea du.
3. Erasotzaileak cookiea eskariaren `search_cookie` eremuan bidaltzen du.
4. Django prozesuak payloada deserializatzen du.
5. Prozesua aplikazioaren baimenekin erabateko kode-exekuzioa lor dezake.

## Potentzialeko eragina

- Zerbitzariaren urruneko kode-exekuzioa.
- Datu-basearen konfidentzialtasuna eta osotasuna.
- Sekretuen lapurreta.
- Zerbitzuaren etenaldia.
- Zerbitzariaren ondotik datu-base, SSH edo hodei kredentzialak lapurtzea.

## Konponbidea

- Ez erabili `pickle` erabiltzailearen sarrerarik deserializatzeko.
- Erabili JSON edo primitiboak: kateak, zenbakiak, zerrendak edo boolearrak.
- Cookiearen kasuan, erabili Django-ren `signing` moduluaren sinadura edo Django session framework-a.
- Aplikazioko datuak saioaren zerbitzarian biltegiratzea gomendatzen da.
- Erabili `base64` soilik azpiegitura moduan; ez da segurtasun kontrola.

## Konponbidearen egiaztapena

- Cookie maltzuratuen probak egitean `pickle.loads` ez dela exekutatzen egiaztatzea.
- Komando-exekuzioaren frogarik ez egitea.
- Baimendu gabeko saioen erabilera eta cookieen manipulazioa atzematea.

---

# 2. JWT autentifikazio-gako finko eta publikoa

**Maila:** 🟠 LARRIA
**Konfiantza:** 10/10
**Kategoria:** Autentifikazio eta baimen kontrol ez-segurua

## Kokapena

- `BackendServer/middlewares/validateToken.js:28`
- `BackendServer/middlewares/validateToken.js:77`
- `BackendServer/lib/api/User/login.js:30-33`

```javascript
jwt.verify(token, "secret", ...)
jwt.sign({ username: data.username, is_admin: data.is_admin }, "secret");
```

## Deskribapena

Backendak `"secret"` kate finkoa erabiltzen du JWT tokenak sinatu eta egiaztatzeko. Gakoa iturburu-kodean eta betearazteko konfigurazioaren bidez eskuragarri dagoenez, edozeinek token baliodun bat sor dezake.

## Erabiltzeko eszenatokia

1. Erasotzaileak ezagutzen duen gakoarekin token bat sortzen du.
2. Tokenaren `username` eremuan `admin` jartzen du.
3. `Authorization: Bearer <token>` goiburua bidaltzen du administrazio-endpointean.
4. Middlewareak tokena baliozkoa dela egiaztatzeaz gain, administrazio erregistroa dagoen egiaztatzen du.

## Potentzialeko eragina

- Administrazio sarbide ez-baimendua.
- Onartzeko gabeko onuradunen aldaketak.
- Transferentzien erabilera ez-legitimoa.
- Erabiltzaileen datuen atzipena.

## Konponbidea

- Sortu sekretu ausazko eta luzea aldi bakoitzean.
- Kargatu sekretua ingurune aldagai, Docker Secret edo Key Vault bidez.
- Ez konprometitu sekreturik iturburu-kodean.
- Ez fidatu soilik JWTaren `is_admin` edo erabiltzailearen informazioan.
- Egiaztatu rolak eta baimenak zerbitzariaren datu-basean.
- Gaitu token iraungipen laburra eta birkapen mekanismoa.

---

# 3. Pasahitzak testu soilean gordetzea

**Maila:** 🟠 LARRIA
**Konfiantza:** 10/10
**Kategoria:** Datu sentsibilen exposizioa

## Kokapena

- `BackendServer/database/schema+data.sql:29-33`
- `BackendServer/lib/api/User/register.js:40`
- `BackendServer/lib/api/User/login.js`
- `BackendServer/lib/api/User/changePassword.js`

## Deskribapena

Erabiltzaileen pasahitzak zuzenean SQL erregistroetan gordetzen dira. Saio-hasiera eta pasahitza aldatzea testu katearen konparazioaren bidez egiten dira. Ez dago `Argon2id`, `bcrypt` edo beste hash mekanismorik.

## Erabiltzeko eszenatokia

Datu-basearen backup, SQL dump, Docker bolumen edo konfigurazio-fitxategira sarbidea lorzean, pasahitz guztiak berehala eskuragarri geratzen dira. Erabiltzaileek beste zerbitzuetan ere pasahitz bera erabili badute, kredentzialen berrerabilera arriskua gehitzen da.

## Potentzialeko eragina

- Kontuen hartze osoa.
- Kredentzialen berrerabilera.
- Pasahitzen isurketa masiboa.
- Kontu-datuen konfidentzialtasunaren galera.

## Konponbidea

- Erabili Argon2id edo bcrypt.
- Ez gordetu pasahitzaren testu garbia.
- Egiaztatu pasahitza hash aurrekaritza erabiliz.
- Mugatu pasahitzen berriro erabiltzea aurreko hash kopuruarekin.
- Gehitu login saioa, tasa-mugak eta brute-force kontrolak.
- Migratu dauden pasahitzak lehen saio-hasieraren unean.

---

# 4. Android jarduera exportatuak

**Maila:** 🟠 LARRIA
**Konfiantza:** 10/10
**Kategoria:** Sarbide kontrol hautsia

## Kokapena

`DamnVulnerableBank/app/src/main/AndroidManifest.xml:42,51`

```xml
<activity android:name=".SendMoney" android:exported="true">
<activity android:name=".ViewBalance" android:exported="true" />
```

## Deskribapena

Transferentziak eta saldoaren kontsulta egiten dituzten Android jarduerak beste aplikazioentzat exportatuta daude. Horrek beste aplikazio maltzur batek esplizituki abiaraz ditzake.

## Erabiltzeko eszenatokia

1. Beste aplikazio maltzur batek `SendMoney` jarduera deitzen du.
2. Aplikazioa saioa hasi den erabiltzailearen tokena erabiltzen du.
3. Kontua beste kontu batera transferitzeko ekintza egin daiteke.

## Potentzialeko eragina

- Kanpoko aplikazioen bidez transferentzia ez-baimenduak.
- Saldoaren islaketa.
- Autentifikazioaren saihespena.

## Konponbidea

- Ezarri `android:exported="false"` bi jarduera sentikorrei.
- Zeregin sentikorrak saioaren egoera eta baimenen egiaztapenaren atzean ezarri.
- Kanpoko integrazioa beharrezkoa bada, erabili baimen pertsonalizatua eta behar den intents bidezko autentifikazioa.
- Ez erabili intents-ak autentifikazioaren ordezko mekanismo gisa.

---

# 5. HTTP cleartext eta erabiltzailearen CA konfiantza

**Maila:** 🟠 LARRIA
**Konfiantza:** 9/10
**Kategoria:** Datuen transmisio ez-segurua

## Kokapena

- `AndroidManifest.xml:18`
- `res/xml/network_security_config.xml:3-5`

```xml
android:usesCleartextTraffic="true"
<base-config cleartextTrafficPermitted="true">
<certificates src="user" />
```

## Deskribapena

Aplikazioak HTTP zifratu gabeko trafikoa onartzen du eta erabiltzaileak instalatutako ziurtagiriak konfiantzazko CA gisa hartzen ditu.

## Erabiltzeko eszenatokia

Wi-Fi sare ez-seguruan, proxei maltzur batek aplikazioaren eta backendaren arteko trafikoa atzeman edo alda dezake. Gaizki konfiguratutako gailuetan, erabiltzaileak instalatutako CA batek trafikoa deszifratzea baimendu dezake.

## Potentzialeko eragina

- JWT tokenaren lapurreta.
- Kredentzialen esposizioa.
- API eskariaren manipulazioa.
- Mid-in-the-middle erasoak.

## Konponbidea

- Mugatu komunikazioa HTTPSra.
- Ezarri `usesCleartextTraffic="false"`.
- Ez onartu erabiltzailearen CA ziurtagiririk.
- Ezarri network security config tinkoa.
- Eman TLS ziurtagiriaren pinning edo CA murrizketa.

---

# 6. JWT-a logetan eta SharedPreferences batean gordetzea

**Maila:** 🟠 LARRIA
**Konfiantza:** 9/10
**Kategoria:** Datu sentsibilen esposizioa

## Kokapena

`DamnVulnerableBank/app/src/main/java/com/app/damnvulnerablebank/BankLogin.java:88-89`

```java
Log.d("accesstoken", accessToken);
sharedPreferences.edit().putString("accesstoken", accessToken).apply();
```

## Deskribapena

Android aplikazioak JWT token osoa logcat-era bidaltzen du eta testu argietan biltegiratzen du `SharedPreferences` bidez. Ez du Android Keystore-ren babesik erabiltzen.

## Erabiltzeko eszenatokia

ADB sarbidea, malwarea, log-ak atzitzea edo gailuaren backup-a duten eragileek tokena eskuratu eta beste saio batean erabil dezakete.

## Konponbidea

- Ez loggeatu tokenak edo sekretuak.
- Biltegiratu sekretuak Android Keystore bidez zifratuta.
- Ezarri `allowBackup="false"` edo backup murriztapenak definitu.
- Eman tokenen iraupen laburra.
- Gaitu tokenak berriztatzea eta saioaren itxiera segurua.

---

# 7. Irekitako birzuzentzea (`open redirect`)

**Maila:** 🟡 ERTAINA
**Konfiantza:** 9/10
**Kategoria:** Phishing / birzuzentze ez-segurua

## Kokapena

- `account/views.py:36`
- `account/templates/account/login.html:21-23`

```python
return redirect(request.POST.get('next'))
```

## Deskribapena

Saio-hasieraren ondoren `next` parametroaren helbidera birzuzen da, baina helbidearen domeinua edo formatu segurua ez da balioztatzen. Kanpoko domeinu batera birbideratzeko erabil daiteke.

## Erabiltzeko eszenatokia

Erasotzaileak saio-hasierako esteka maltzurra bidaltzen du, eta saio-hasiera arrakastatsuaren ondoren erabiltzailea bere domeinura eramaten du. Horrek phishing sarean kredentzialak edo saioaren kontrola lortzeko aukera ematen du.

## Konponbidea

- Erabili `django.utils.http.url_has_allowed_host_and_scheme`.
- Onartu bakarrik aplikazioaren domeinuko URL erlatiboak.
- Baztertu `http`, `https://kanpoko-domeinu` eta protokolo bereziak.
- Erabili izen-helburua segurtasun handiz, URL osoaren ordez.

---

# 8. Zenbatekoaren baliozkotze eta SQL konbinazio ez-segurua

**Maila:** 🟡 ERTAINA
**Konfiantza:** 8/10
**Kategoria:** Sarreren baliozkotze falta / SQL manipulazioa

## Kokapena

`BackendServer/lib/api/Balance/transfer.js:31,48,55`

```javascript
Sequelize.literal(`balance - ${amount}`)
Sequelize.literal(`balance + ${amount}`)
```

## Deskribapena

Erabiltzaileak bidalitako `amount` balioa zuzen interpolatzen da SQL adierazpenetan. Kodeak ez du zenbaki positibo oso bat dela egiaztatzen.

## Erabiltzeko eszenatokia

Transferentzia baten `amount` balioan zenbaki negatiboa edo beste balio maltzur bat bidalita, debitua eta kreditoa alderantzikatu daitezke.

## Potentzialeko eragina

- Kontuen saldo ez-koherenteak.
- Diru-transferentzia maltzurrak.
- Oinarrizko SQL adierazpenaren manipulazioa.
- Finantza erregistroen osotasunaren galera.

## Konponbidea

- Erabili baliozkotze zorrotza: zenbaki oso positiboa soilik.
- Baztertu kateak, arrayak, boolearrak eta Infinity/NaN balioak.
- Defini gehieneko mugak.
- Ez erabili `Sequelize.literal` erabiltzailearen datuak interpolatzeko.
- Erabili ORM-ren balioztatutako eragiketa edo SQL parametrizatuak.
- Gaur egungo saldoaren egiaztapena transakzio atomiko baten barruan egin.

---

# 9. WebView URL eta JavaScript manipulatua

**Maila:** 🟡 ERTAINA
**Konfiantza:** 10/10
**Kategoria:** Kanpoko intent / deep link manipulazioa

## Kokapena

`DamnVulnerableBank/app/src/main/java/com/app/damnvulnerablebank/CurrencyRates.java:31-38`

## Deskribapena

`CurrencyRates` jarduerak deep linkaren `url` parametroa hartzen du eta zuzenean `WebView.loadUrl`-eri pasatzen dio. `JavaScriptEnabled` ere aktibatuta dago. Ez dago domeinua edo protokoloa baimentzen duen zerrendarik.

## Erabiltzeko eszenatokia

Kanpoko aplikazio edo webgune batek `javascript:` protokoloa edo gaizkileen domeinu bat bidaltzen du. WebViewak aplikazioaren testuinguruan JavaScript edo kanpoko edukia exekutatu dezake.

## Potentzialeko eragina

- WebView JavaScript exekuzioa.
- Datuen lapurreta.
- Phishing edukia aplikazioaren barruan.
- Aplikazioaren identitatearen abusua.

## Konponbidea

- Onartu bakarrik `https://` protokoloa.
- Ezarri domeinu allowlist-a, adibidez `xe.com`.
- Baztertu `javascript:`, `file:`, `data:` eta bestelako protokoloak.
- JavaScript-aren erabilera beharrezkoa ez bada, ezgaitu.
- Konfiguratu WebVieweko content security eta intent baimenak.

---

# 10. Datu-basearen kredentzial finkoak

**Maila:** 🟡 ERTAINA
**Konfiantza:** 10/10
**Kategoria:** Kredentzial sekretuaren kudeaketa txarra

## Kokapena

- `BackendServer/docker-compose.yml:16-17`
- `BackendServer/config/config.json:4,11,18`

```yaml
MYSQL_ROOT_PASSWORD: 'password'
MYSQL_PASSWORD: 'password'
```

## Deskribapena

MySQL eta Node.js backendak pasahitza berdina erabiltzen dute. `"password"` konstantea iturburu-kodean eta konfigurazio-testuan agertzen da.

## Potentzialeko eragina

- Iturburu-kodearen sarbideak datu-basearen kredentzialak agerian uzten ditu.
- Docker ingurune guztiek kredentzial berbera erabiltzen dute.
- Garaiko edo ekoizpeneko baliabideak errazago konprometituko dira.

## Konponbidea

- Ez gordetu pasahitz finkorik Docker Compose edo config fitxategietan.
- Erabili `.env`, Docker secrets edo zerbitzuaren Key Vault.
- Sortu kredentzial desberdinak garapenerako, probetarako eta produkzioarako.
- Biratu kredentzialak.
- Mugatu backendaren eta datu-basearen sareko esposizioa.

---

# SQL injectionaren ebaluazio berezia

Hiru SQL modu desberdin idazteko eta probatzeko eskaria badago, aurkitutako backendaren transferentzia kodearen interpolazioak SQL adierazpenen konposizio ez-segurua erakusten du. Django aldean, bilaketak ORM eta `Q` objektuen bidez egiten dira `homepage/views.py:58`, eta ez da detektatu SQL interpolazio zuzena. Hala ere, dokumentazioak adierazi behar du:

- Django bilaketa ORM-aren bidez eginda dagoela.
- Backendaren `Sequelize.literal` erabilera sarreren balioekin arriskutsua dela.
- SQL sententziak hiru modu desberdin gisa probatu behar direla: segurua, ahulezia erakusten duen prototipoa eta parametrizatutako zuzena.

Hau ez da Django-Raw-SQL ahultasun baten baieztapen definitiboa; Django bilaketaren testu estatikoa segurutzat identifikatu da, baina egoera hau ez du beste endpointekin adierazpen guztiak testatu gabe.

---

# Konponbideen lehenetsitako ordena

## Berehalakoa

1. Ezabatu `pickle.loads` erabiltzailearen cookieekin.
2. Aldatu JWT gako finkoa sekretu seguru eta biragarri batera.
3. Hashatu pasahitzak Argon2id edo bcryptarekin.
4. Ezarri Android jarduera exportatuen `false` balioa.
5. Desgaitu cleartext eta erabiltzailearen CA konfiantza.

## Bitarteko aldia

6. Balioztatu `amount` transferentziatan.
7. Balioztatu deep linkaren URLak.
8. Kendu JWT-a logetatik eta babestu Keystore bidez.
9. Murriztu open redirect-ak.
10. Mugatu Docker sekretuak eta datu-basearen sarbidea.

## Epe luzea

- Gehitu pratikak CI/CD segurtasuna.
- Gaitu kodearen analisi estatiko eta sekretuen detekzioa.
- Gehitu API eta Android test automatikoak.
- Definitu security regression test suite bat.
- Zerrendatu ahultasunak tratu eta konponbidearen egoeraren arabera.

---

# Egiaztapen eta probak

## Django

- Cookie deserializazio maltzur baten proba.
- Kanpo birzuzentzeen proba.
- ORM bilaketaren SQL injekzioaren sarreren proba.

## Backend

- JWT gako maltzurraren tokenen proba.
- `amount=-100` eta `amount=0` transferentzia-probak.
- Negatiboak, kateak, arrayak eta Infinity balioak baztertzea.
- Pasahitza hash-en ez dagoela testu soilean egiaztatzea.

## Android

- `SendMoney` eta `ViewBalance` kanpoko intents bidez ez dituela abiarazi egiaztatzea.
- HTTP eta user-CA politiken debekua.
- Logcatetik JWT agerpenik ez dagoela egiaztatzea.
- WebView URL allowlist-a egiaztatzea.

## Docker eta kredentzialak

- Sekreturik ez dagoela iturburu-kodean bilatzea.
- Docker Compose eta backendaren konfigurazioan pasahitza ez dagoela egiaztatzea.
- MySQLren portua interneteko sareetatik itxitako dagoela egiaztatzea.

---

# Etorkizuneko berrikuspenaren jarraipena

Berrikuspen honen ondoren gomendatzen da:

- Ahalik eta lasterren konpontzea 1etik 6ra artekoak.
- Gainerakoak 2. saiakeran konpontzea.
- Fix bakoitzerako proba berrerabiliak gehitzea.
- Konpondu ostean auditoria berria egitea.
- Pentest edo dinamikoko probak egiteko denbora mugatu eta baimendua ezartzea.
