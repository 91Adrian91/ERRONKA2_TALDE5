# Android eta Django aplikazioen segurtasun-auditoria

Azterketak **Damn Vulnerable Bank** Android aplikazioa eta haren APIa, **Vulnerable Django** web-aplikazioa eta laborategiko konfigurazioa hartzen ditu barne. Dokumentuak jatorrizko `SEGURTASUN-AUDITORIA-ANDROID.docx` txosteneko 30 aurkikuntza nagusiak eta Django eranskineko 10 sarrerak jasotzen ditu, konponbide-proposamenekin batera.

## Laburpen exekutiboa

Lehenik, Django aplikazioko deserializazio ez-segurua kendu behar da. Ondoren, bankuaren APIan autentifikazio-gakoak eta kredentzialak aldatu, pasahitzen biltegiratzea zuzendu eta transferentzien osotasuna bermatu behar da. Android aplikazioan, barne-jardueren sarbidea, HTTPS konfigurazioa eta saio-tokenen kudeaketa lehenetsi behar dira.

Aurkikuntzak jatorrizko azterketan jasotako behaketak dira. Konponbideak eta egiaztapenak egiteke daude, haien emaitzak eta ebidentziak erregistratu arte. SQLari buruzko 5. aurkikuntzak sarrera-baliozkotze eta kontsulta-eraikuntza arriskutsuak jasotzen ditu. SQL injekzioaren baieztapena egiaztapen bereizi gisa erregistratu behar da.

## Django

| Zk. | Aurkikuntza | Gomendatutako zuzenketa |
| --- | --- | --- |
| 1 | Datu ez-fidagarriak `pickle` bidez deserializatzen dira. | Kendu `pickle` sarrera ez-fidagarrien tratamendutik. Erabili zerbitzariko saioa edo eskema bidez baliozkotutako JSON datuak. |
| 12 | Saio-hasieraren ondorengo birbideratze irekia. | Baimendu aplikazioak berak definitutako barne-helmugak eta ezarri helmuga lehenetsi bat. |
| 13 | `DEBUG` ezarpena eta aplikazioaren gako sekretua. | Desgaitu `DEBUG` ekoizpenean. Atera sekretua iturburu-kodetik eta aldatu argitaratuta egon bada. |
| 14 | Fitxategi-igoerek baliozkotze eskasa dute. | Mugatu tamaina eta onartutako formatuak. Egiaztatu edukia zerbitzarian eta gorde fitxategiak kode exekutagarritik bereizita. |
| 15 | Existitzen ez diren artikuluen errore-kudeaketa. | Itzuli 404 erantzun koherentea eta ez erakutsi barneko xehetasunik erabiltzaileari. |

## Bankuaren APIa eta azpiegitura

| Zk. | Aurkikuntza | Gomendatutako zuzenketa |
| --- | --- | --- |
| 2 | JWT sinadura-gakoa finkoa eta publikoa da. | Biratu gakoa, gorde sekretuen kudeaketan eta egiaztatu sinadura eta espero diren atributuak. |
| 3 | Pasahitzak testu soilean gordetzen dira. | Erabili pasahitzetarako hash-funtzio egokia. Ezarri lehendik dauden kontuak migratzeko edo pasahitzak berrezartzeko prozedura. |
| 4 | Lehenetsitako administratzaile-kontuak. | Kendu lehenetsitako kontuak eta esleitu gutxieneko baimenak izendatutako kontuei. |
| 5 | Transferentzien zenbatekoak eta SQLaren eraikuntza ez dira behar bezala kontrolatzen. | Onartu soilik zerbitzarian baliozkotutako zenbateko positiboak eta erabili parametrizatutako kontsultak. |
| 6 | Transferentziak ez dira atomikoak. | Egiaztatu saldoa eta eguneratu bi kontuak datu-baseko transakzio bakarrean. Gehitu errepikatutako eragiketen aurkako kontrolak. |
| 9 | XOR eta Base64 erabiltzen dira konfidentzialtasuna emateko. | Erabili TLS garraiorako eta liburutegi estandar bat zifratzea behar denean. |
| 10 | JWTen iraungitzea eta baliogabetzea osatu gabe daude. | Ezarri balio-denbora laburra, berritze-prozedura eta saioa ixtean aplikatu beharreko baliogabetze-politika. |
| 11 | Datu-basearen kredentzialak konfigurazioan finkatuta daude. | Atera kredentzialak bertsio-kontroletik, biratu eta esleitu gutxieneko baimenak zerbitzuko kontuari. |
| 16 | APIko segurtasun-kontrol komunak falta dira. | Zentralizatu autentifikazioa, baimenen egiaztapena, sarreren baliozkotzea eta erroreen tratamendua. |
| 17 | Erabiltzailearen sarrerak ez dira behar bezala baliozkotzen. | Definitu eremu bakoitzeko mota, luzera eta formatuak, eta aplikatu arauak zerbitzarian. |
| 18 | Saio-hasierak ez du saiakera errepikatuen aurkako babesik. | Mugatu saio-hasierako saiakerak eta erregistratu gehiegizko jarduera, datu sentikorrik gorde gabe. |
| 19 | Kontu-zenbakiek talka egin dezakete. | Bermatu bakartasuna datu-basean eta kudeatu talkak modu esplizituan. |
| 20 | Onuraduna ezabatzeko erantzuna ez da koherentea. | Egiaztatu eragiketaren emaitza eta itzuli dagokion HTTP egoera. |
| 21 | Transakzioen PDFen deskargak sarbide-kontrola behar du. | Egiaztatu dokumentuaren jabetza edo baimena eskaera bakoitzean. |
| 29 | Erantzunek barneko erroreen xehetasunak erakuts ditzakete. | Erakutsi mezu orokorrak eta gorde diagnostikoak baimendutako barne-erregistroetan. |

## Android

| Zk. | Aurkikuntza | Gomendatutako zuzenketa |
| --- | --- | --- |
| 7 | Banku-funtzioak dituzten jarduera esportatuak. | Mantendu barne-jarduerak esportatu gabe eta egiaztatu baimenak kanpotik ireki behar diren sarrera-puntuetan. |
| 8 | HTTP bidezko trafikoa eta erabiltzaileak instalatutako CAekiko konfiantza. | Behartu HTTPS ekoizpenean eta mugatu ziurtagirien konfiantza ekoizpeneko konfigurazioan. |
| 22 | JWTak logetan eta biltegiratze lokal arruntean agertzen dira. | Kendu tokenak logetatik eta erabili Android Keystore bidez babestutako biltegiratzea behar denean. |
| 23 | Androiden segurtasun-kopiak baimenduta daude. | Baztertu datu sentikorrak segurtasun-kopietatik eta egiaztatu berrezartzean ez direla itzultzen. |
| 24 | WebView osagaiak kanpotik jasotako URLak onartzen ditu. | Mugatu eskema eta domeinu baimenduak eta desgaitu JavaScript beharrezkoa ez denean. |
| 25 | Erabiltzaileak APIaren helbidea alda dezake. | Finkatu ekoizpeneko APIaren oinarrizko helbidea eta bereizi garapeneko ezarpenak. |
| 26 | Saioa ixtean token lokala ez da ezabatzen. | Ezabatu saioaren datu lokalak eta aplikatu zerbitzariko baliogabetze-politika. |
| 27 | Logek erantzun sentikorrak ikusgai uzten dituzte. | Kendu gorputz sentikorrak logetatik eta mugatu ekoizpeneko logen edukia. |
| 28 | Biometriaren kontrola interfazera mugatzen da. | Lotu biometria babestutako baliabidearen erabilerari eta egiaztatu baimena zerbitzarian. |
| 30 | SDKaren eta mendekotasunen bertsio zaharrak. | Eguneratu bateragarritasuna egiaztatuz eta mantendu mendekotasunen inbentarioa. |

## Django eranskina

Jatorrizko zenbakiak mantendu dira. 31–35 sarrerek aurreko aurkikuntzak zabaltzen dituzte, eta dagozkien zuzenketa beretan landu daitezke.

| Zk. | Aurkikuntza edo osagarria | Gomendatutako zuzenketa |
| --- | --- | --- |
| 31 | Deserializazioaren kontrola (1. aurkikuntza). | Egiaztatu sarrera ez-fidagarri guztiek datu-formatu eta eskema esplizituak erabiltzen dituztela. |
| 32 | Saio-hasieraren ondorengo birbideratzea (12. aurkikuntza). | Egiaztatu ohiko saio-hasierak eta helmuga lehenetsiak behar bezala funtzionatzen dutela. |
| 33 | Ekoizpeneko `DEBUG`, `SECRET_KEY` eta `ALLOWED_HOSTS` (13. aurkikuntza). | Definitu ekoizpeneko ostalari baimenduak eta egiaztatu konfigurazioa hedapenaren aurretik. |
| 34 | Igotako fitxategien mugak (14. aurkikuntza). | Egiaztatu tamaina- eta formatu-mugak zerbitzarian aplikatzen direla. |
| 35 | 404 erantzunaren tratamendua (15. aurkikuntza). | Gehitu falta diren baliabideetarako erregresio-proba. |
| 36 | Saio-hasierako saiakerak mugatu gabe. | Ezarri saiakera-mugak eta egiaztatu saio-hasiera arruntak funtzionatzen duela. |
| 37 | CSRF eta saio-cookieen konfigurazioa osatu gabe. | Egiaztatu CSRF babesa egoera aldatzen duten formularioetan eta konfiguratu cookieak HTTPS hedapenerako. |
| 38 | SQLite fitxategiaren kudeaketa ekoizpenean. | Bereizi garapeneko datuak, ez sartu datu-basea biltegian eta dokumentatu baimenak, migrazioak eta segurtasun-kopiak. |
| 39 | Mendekotasun zaharrak eta proba automatiko gutxi. | Eguneratu mendekotasunak, gehitu aldizkako berrikuspena eta estali saioak, igoerak eta bilaketak erregresio-probekin. |
| 40 | Erregistro-inprimakiak baliozkotze-erroreak galtzen ditu. | Mantendu baliozkotutako inprimakia errorea dagoenean eta erakutsi eremu bakoitzeko mezua. |

## Zuzenketak onartzeko egiaztapenak

- [ ] **Django.** Saioak ohiko fluxuan funtzionatzen du. Datuak eskemarekin baliozkotzen dira, birbideratzeak barnekoak dira eta aplikazioak errore egokiak itzultzen ditu.
- [ ] **Autentifikazioa.** Pasahitzak hash bidez gordetzen dira. Saio iraungiak baztertzen dira eta saioa ixtearen ondorioak aplikazioan zein zerbitzarian egiaztatzen dira.
- [ ] **Transferentziak.** Zenbatekoaren arauak betetzen dira, eragiketak atomikoak dira eta saldoek koherentzia mantentzen dute erroreen aurrean.
- [ ] **Android.** Ekoizpeneko bertsioak HTTPS erabiltzen du, barne-jardueren sarbidea mugatuta dago eta logek nahiz segurtasun-kopiek ez dute saio-datu sentikorrik gordetzen.
- [ ] **Azpiegitura.** Sekretuak bertsio-kontroletik kanpo daude eta zerbitzu-kontuek beharrezko baimenak soilik dituzte.

Egiaztapen bakoitzean jaso data, berrikusitako bertsioa, emaitza eta ebidentziaren erreferentzia. Lehenik zuzendu kodearen exekuzioarekin, autentifikazioarekin eta kontuen osotasunarekin lotutako arriskuak. Ondoren, berrikusi Android aplikazioaren babesa eta konfigurazioa, eta exekutatu erregresio-probak.
