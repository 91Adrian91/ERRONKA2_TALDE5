# Erronka 3 · Segurtasun-zuzenketak egiaztatzeko gida

Gida hau `Pausuak-Erronka3.docx` jatorrizko dokumentuaren bertsio laburtua da, zuzenketen egiaztapenean eta entregaren ebidentzietan oinarritua.

Tokiko abiarazteko jarraibideak [Django proiektuan](../../vulnerable-django-master/README.md) eta [Android proiektuan](../../Damn-Vulnerable-Bank-master/README.md) daude.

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
