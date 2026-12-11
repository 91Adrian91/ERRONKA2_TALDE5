# Erronka 3 · Segurtasun-zuzenketak egiaztatzeko gida

Gida hau `Pausuak-Erronka3.docx` jatorrizko dokumentuaren bertsio laburtua da, zuzenketen egiaztapenean eta entregaren ebidentzietan oinarritua.

Tokiko abiarazteko jarraibideak [Django proiektuan](../../vulnerable-django-master/README.md) eta [Android proiektuan](../../Damn-Vulnerable-Bank-master/README.md) daude.

Erakustaldiko zerbitzu guztiak batera abiarazteko, ikusi [Arrueren Docker ingurune bateratua](DOCKER-ARRUE.md).

## App CI kontrol-zerrenda

- [x] [GitHub Actions lan-fluxua](https://github.com/91Adrian91/ERRONKA2_TALDE5/actions/workflows/esj-ci.yml) konfiguratuta.
- [x] Androiden arazketa-APKren konpilazio automatikoa.
- [x] Androiden JUnit probak eta Django zein bankuaren APIaren probak.
- [x] Kodearen analisi estatikoa Ruff, ESLint eta Android Lint bidez.
- [x] Mendekotasunen ahultasun ezagunen analisia: Pythonen ebatzitako paketeak `pip-audit` bidez, npm-ekoak `npm audit` bidez eta Gradleren `debug` konfigurazioko aplikazio- eta proba-mendekotasunak OSV-Scanner bidez.
- [x] Egiaztapen automatikoak `app/desarrollo` adarreko `push`-etan eta `main` edo `app/desarrollo` helburu duten `pull request`-etan, ESJ fitxategiak aldatzean.

Exekuzioaren **Artifacts** atalean `arrue-bank-debug` APK fitxategia eta `arrue-android-checks` Androiden proba- eta lint-txostenak daude.

## Prestaketa

- **Django.** Erabili Python ingurune birtual bereizia. Berrikusi mendekotasunak eta konfigurazio lokala. Prestatu proba-datuak eta egiaztatu aplikazioaren ohiko funtzioak.
- **Android.** Ireki proiektua Android Studion eta egiaztatu JDK, Gradle eta Android Gradle pluginaren bateragarritasuna. Erabili emuladorea edo proba-gailua eta garapenerako API konfigurazioa.
- **APIa.** Prestatu proba-ingurune isolatua eta egiaztatu zerbitzuaren osasuna. Erabili proba-kontuak eta sekretuen konfigurazio bereizia.

## Entregarako kontrolak

- [ ] Django aplikazioko datu-sarrerak, saioak, igoerak eta baimenak egiaztatu.
- [ ] Android aplikazioko baimenak, HTTPS eta saio-datuen biltegiratzea egiaztatu.
- [ ] APIko autentifikazioa, baimenak eta transferentzien osotasuna egiaztatu.
- [ ] Edukiontzien konfigurazioa eta CI/CD proben emaitzak dokumentatu, errubrikaren arabera.
- [ ] Egiaztapen bakoitzean data, bertsioa, espero zen emaitza eta benetako emaitza erregistratu. Kendu kredentzialak eta datu sentikorrak argitaratu aurretik.

Zuzenketen proposamenak [auditoria-txostenean](SEGURTASUN-AUDITORIA-ANDROID-ETA-DJANGO.md) daude. Entrega dokumentatzeko erabili [ESJ txantiloia](ESJ-Txostena-Erronka3.docx).
