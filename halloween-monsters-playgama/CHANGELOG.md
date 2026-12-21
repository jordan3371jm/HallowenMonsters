# Halloween Monsters — versione 2.10.1

## Correzione dal QA Playgama
- **Titolo sul telefono in orizzontale (844×390):** con l'evento di Natale, una partita da continuare, tutti gli 8 pulsanti del menu e il banner della piattaforma, il menu non entrava nello schermo. I pulsanti andavano su tre righe invece di due, le statistiche finivano sotto il banner e i nomi "Achievements" e "Leaderboard" uscivano dai pulsanti. La causa era lo spazio tra i pulsanti, diverso da quello usato per calcolare le colonne. Ora i pulsanti stanno su due righe da quattro e i nomi, più piccoli, restano dentro.

# Halloween Monsters — versione 2.10.0

## Battaglie rifatte nello stile dei giochi di cattura dei mostri
Il gioco segue le convenzioni del genere: il nemico in alto a destra, il tuo mostro in basso a sinistra, i riquadri dei PS agli angoli e i comandi grandi. La grafica è originale e a tema Halloween: nessuna immagine, nome o musica presi da altri giochi.

- **9 fondali disegnati, uno per zona.** Le prime sei si alternano a ogni ondata: Cimitero dei Sussurri, Bosco Stregato, Campi di Zucche, Palude Nebbiosa, Cripta Dimenticata, Castello della Tempesta. Le altre tre sono speciali: Valle Gelata (con la Notte Gelida), Arena della Palestra (contro i capipalestra) e Altare della Luna Rossa (contro leggendari e mitici).
- **Cosa c'è in ogni fondale:** cielo e luna, colline o mura, monumenti (chiesa, mulino, castello, tempio), pavimento in prospettiva, nebbia, particelle (fuochi fatui, lucciole, foglie, braci, polvere) e un primo piano agli angoli.
- **Meteo:** luna piena più grande, nebbia fitta, cielo arancione nella notte di Halloween, neve nella Notte Gelida.
- **Mostri sul terreno:** l'orizzonte passa dietro la piattaforma nemica, così i mostri poggiano sul terreno. Prima, su computer, la piattaforma nemica sembrava galleggiare nel cielo. Su schermi larghi i due mostri si avvicinano al centro invece di stare ai bordi.
- **Piattaforme in rilievo:** hanno spessore, ombra e luce sul terreno, nei colori della zona. Sono dorate nell'arena e rosse per i boss.
- **Riquadri dei PS:** scuri, con una striscia nel colore del tipo e il livello in un'etichetta. La barra dei PS lascia una scia chiara dei danni appena subiti e lampeggia di rosso sotto il 20%.
- **Già catturato:** accanto al nome dei selvatici che hai già nel Bestiario compare l'icona della zucca.
- **Comandi:** "Lotta" è grande, in alto; Borsa, Mostri e Fuga stanno sotto, con icone in rilievo. Il riquadro dei messaggi è scuro e incorniciato, e le mosse hanno il colore del loro tipo.
- **Inizio della lotta:** due bande si aprono e le piattaforme entrano in scena scivolando. Succede solo con le animazioni attive.
- **Nome della zona:** su schermi larghi compare nell'etichetta in alto.

## Bestiario
Si apre dal nuovo pulsante nella schermata iniziale e contiene tutti i 100 mostri in ordine: linee evolutive dei mostri iniziali, selvatici, rari, capipalestra, leggendari e mitici.
- **Cosa mostra:** i mostri mai incontrati sono sagome con "???". Quelli già visti mostrano nome, tipo e dove si incontrano. Di quelli catturati vedi anche statistiche al livello 50, abilità ed evoluzioni.
- **Conteggi e filtri:** visti e catturati, filtri (tutti, catturati, mancanti) e filtro per tipo.
- **Prima cattura:** quando catturi una specie per la prima volta compare il messaggio "I dati di ... sono stati registrati nel Bestiario!".
- **Progressi passati:** contano già. I mostri usati nelle partite precedenti risultano catturati.

## Schermata iniziale
- **Schermi orizzontali** (telefono girato, tablet, computer): logo e mostri a sinistra, menu a destra, tutto visibile senza scorrere. Prima, sul telefono in orizzontale, "Inizia Gioco" finiva sotto il bordo, e sul computer il logo era tagliato in alto.
- **Sfondo e statistiche:** nuovo sfondo con falce di luna e colline. Monete, partite giocate, ondata migliore e serie stanno in una sola riga.

## Correzioni
- **Finestre a tutto schermo:** sulle pagine lunghe (per esempio la scheda di un mostro nel Bestiario, sul telefono) finivano in fondo alla pagina invece di comparire sullo schermo. Era colpa dell'effetto di transizione tra le schermate, che ora si applica solo durante il passaggio.

# Halloween Monsters — versione 2.9.2

## Correzioni dal QA Playgama
- **Pubblicità premiate non supportate:** dove la piattaforma non offre le pubblicità premiate il pulsante "Monete Gratis" sparisce dal titolo e dal Meta Negozio (il QA lo segnalava come annuncio non disponibile ma visibile). La cura della squadra sulla mappa resta disponibile, sempre 2 volte per ondata, ma senza annuncio.
- **Continua partita:** il pulsante usava ancora l'emoji ▶️; ora ha l'icona disegnata.
- **Audio disattivato dalla piattaforma:** se il gioco partiva con l'audio già tolto da Playgama, il primo tocco faceva sentire per un attimo un suono, perché il volume scendeva a zero con una sfumatura. Ora parte direttamente a zero e il contesto audio resta sospeso finché la piattaforma non riattiva il suono.
- **Impostazioni:** in inglese il titolo diceva "Language / Language"; ora la seconda parte compare solo nelle altre lingue.

# Halloween Monsters — versione 2.9.0

## Icone disegnate al posto delle emoji
Le emoji cambiavano aspetto da un sistema all'altro (e alcune su Windows non si vedevano) e il requisito 4.3.2 di Playgama chiede di non usarle come icone. Ora il gioco ha un set di 95 icone disegnate in SVG, con contorno scuro e colori pieni, nello stile della moneta e dei pulsanti già presenti (`src/icons/gameIcons.ts`).

- **Mappa:** selvatico (fantasma), allenatore (cappello da strega), negozio (pozione), evento (punto di domanda, pacco regalo a Natale), capopalestra (spade), falò (fuoco), segnaposto della tappa attuale.
- **Oggetti:** ogni oggetto ha la sua icona; le tre pozioni di sangue hanno colori diversi (rossa, cremisi, viola). Valgono in Bottega, inventario, borsa della battaglia e lancio della cattura.
- **Battaglia:** comandi Lotta, Borsa, Mostri, Fuga; schede della borsa; meteo; mostri cromatici e addobbati; ricompense; pipistrelli sullo sfondo.
- **Menu:** Meta Negozio (categorie e potenziamenti), Impostazioni (le bandiere delle lingue sono diventate sigle, EN, IT...), Statistiche, Risultati, Obiettivi, classifica (medaglie d'oro, d'argento e di bronzo), negozio, pubblicità premiate, sconfitta, vittoria finale, autopilota.
- **Natale:** fiocchi di neve, albero, regalo, pupazzo di neve e le icone degli eventi di festa.
- **Messaggi ed eventi:** l'emoji all'inizio di un messaggio diventa la stessa icona disegnata; i testi tradotti non mostrano più emoji.

# Halloween Monsters — versione 2.8.2

- **Natale Stregato fino al 10 gennaio** (prima finiva il 6). La Befana resta il 6 gennaio con il suo regalo da 250 Monete Maledette; dal 7 al 10 il riquadro dell'evento dice "Neve stregata fino al 10 gennaio" e i regali giornalieri continuano.

# Halloween Monsters — versione 2.8.1

## Playtest su cellulare, tablet e computer
Partite automatiche (autopilota) e giro di tutti i menu su iPhone SE (320×568), Pixel 7, iPhone 13 in orizzontale, iPad in verticale e in orizzontale, Galaxy Fold chiuso (280×653), computer 1280×720 e 1920×1080 (anche con l'evento di Natale). Nessun errore nella console, nessuno scorrimento orizzontale.

## Correzioni
- **Telefono in orizzontale, battaglia:** il riquadro del tuo mostro copriva il mostro nemico. Ora i due mostri stanno al centro dell'arena.
- **Schermi bassi (iPhone SE):** nella schermata iniziale l'ultima fila di pulsanti (Statistiche, Impostazioni) finiva sotto il banner pubblicitario. Su schermi alti fino a 620 px mostri, logo e pulsanti si compattano.
- **Schermata iniziale:** i pulsanti del menu sono centrati anche quando non riempiono la riga (su tablet restava un buco a destra).
- **Schermi stretti (280 px):** "Inizia Gioco", "Monete Gratis", "Indietro" delle Statistiche e i nodi della mappa uscivano dal bordo destro.
- **Obiettivi:** su schermi da 320 px "Giornaliere" usciva dalla scheda.
- **Autopilota:** il riquadro "Gioca al posto tuo" copriva il titolo della scelta del mostro, l'intestazione della Bottega della Strega (dolcetti e ritorno alla mappa) e la parte alta degli eventi.

## Bilanciamento
Simulate 1200 partite normali e 2000 con il Natale (stessa IA dell'autopilota, senza Meta Negozio): ondata mediana 20 in entrambi i casi, nessun blocco e nessuna azione non valida.
- Con il Natale le sconfitte nelle ondate 1-5 salivano dal 7,8% al 9,9%, per via dei selvatici di Ghiaccio e della Notte Gelida fin dalla prima lotta. Ora arrivano dall'ondata 3 (9,1% di sconfitte, differenza nel margine del caso). I mostri addobbati e gli eventi di festa non cambiano.
- Simulatore: nuova opzione `XMAS=1` per provare l'evento di Natale.

# Halloween Monsters — versione 2.8.0

## Restyling grafico
Controllate tutte le schermate a 360×640 (cellulare) e 1280×720 (computer), con e senza l'evento di Natale.

- **Caratteri da videogioco**, inclusi nel pacchetto (nessun download esterno): Creepster per il logo e la sconfitta (lettere colanti), Lilita One per titoli e pulsanti, Nunito per i testi. Prima tutto il gioco usava il carattere di sistema.
- **Logo** "HALLOWEEN / MOSTRI" con riempimento a fiamma, contorno scuro e bagliore, al posto della scritta sfocata.
- **Battaglia:** terreno con profondità e luce lunare, erba scura in primo piano, fuochi fatui, vignettatura ai bordi. La luna non sta più dietro al mostro nemico. Gli sprite si adattano all'altezza dell'arena, così il riquadro del tuo mostro non copre più la piattaforma nemica quando è aperto il menu delle mosse.
- **Mappa:** su computer il percorso sta a sinistra e squadra, inventario e cura a destra, tutto visibile senza scorrere (prima il percorso finiva sotto il bordo dello schermo). Le tappe future mostrano il loro colore (prima erano quasi nere) e i collegamenti sono più visibili. Il negozio ha l'icona ⚗️ al posto del minimarket "24".
- **Bottega della Strega** (negozio della mappa) rifatta: pozioni, cattura e strumenti in sezioni, icona grande, quanti ne possiedi e prezzo in evidenza (rosso se non bastano i dolcetti, MAX se la scorta è piena). Intestazione fissa con dolcetti e ritorno alla mappa.
- **Eventi e falò:** carta con medaglione luminoso (viola per gli eventi, arancione per il falò); l'emoji dell'evento va nel medaglione invece di ripetersi nel testo.
- **Meta Negozio:** i potenziamenti che non puoi ancora permetterti restano leggibili (prima erano tutti grigi e trasparenti); i livelli comprati sono tacche dorate, quelli bloccati hanno il lucchetto.
- **Sconfitta:** titolo colante rosso, squadra caduta in grigio, ondata, medaglie e dolcetti in tre riquadri.

## Correzioni
- Statistiche: il riquadro "Monsters" era in inglese in tutte le lingue.
- Meta Negozio in italiano: "Super Blood Potion" ora è "Super Pozione di Sangue".
- Obiettivi su cellulare: le schede "Giornaliere (0)", "Settimanali (0)" erano tagliate; ora il numero compare come pallino rosso solo quando c'è una ricompensa da riscuotere.
- Schermata iniziale su cellulare: fantasma e pipistrello in alto non escono più dallo schermo.

# Halloween Monsters — versione 2.7.0

## Evento stagionale: Natale Stregato 🎄
Dal 1° dicembre al 6 gennaio (Epifania) le terre stregate si coprono di neve (dalla 2.8.2 fino al 10 gennaio). L'evento si accende e si spegne da solo con la data del dispositivo; per provarlo fuori stagione si aggiunge `?natale=1` all'indirizzo (`?natale=0` lo spegne).

- **Calendario dell'Avvento Maledetto.** Nella schermata iniziale, al posto del sottotitolo, c'è il riquadro dell'evento con un regalo da aprire ogni giorno: 40 Monete Maledette, +5 per ogni regalo già aperto nell'edizione (fino a 90). Giorni speciali: Vigilia 200, Natale 300, 31 dicembre e 1° gennaio 150, Befana (6 gennaio) 250. Su computer mostra anche il conto alla rovescia per Natale.
- **Meteo Notte Gelida ❄️.** Una lotta su quattro durante l'evento: mosse Ghiaccio +20%, neve che cade nell'arena e luna azzurra.
- **Mostri addobbati.** Il 22% dei nemici non boss compare addobbato (🎄 accanto al nome, fiocco 🎀): la lotta dà il 50% di dolcetti in più e +20 Monete Maledette. Le statistiche non cambiano. Se lo catturi, resta addobbato.
- **Più mostri di ghiaccio.** Un selvatico su quattro viene dai mostri di tipo Ghiaccio adatti al livello (Freddolino, Pinguombroso e le loro evoluzioni).
- **Eventi di festa sulla mappa.** Due eventi su tre sono natalizi e i nodi evento diventano pacchi regalo 🎁 (il negozio ha un alberello 🎄): calza della Befana (dolcetti o carbone dolce), albero stregato che cura, regalo sotto l'albero (uno strumento a sorpresa), campane di mezzanotte (+5 PP), slitta fantasma (+60 dolcetti), cioccolata calda della strega, Fantasma del Natale Passato (Caramella Rara), pupazzo di neve maledetto e Krampus che ruba i dolcetti (o maledice la squadra se non ne hai).
- **Neve** che cade su schermata iniziale e mappa (spenta con "Animazioni" disattivate nelle Impostazioni o con la riduzione del movimento del sistema).
- Tutti i testi tradotti in italiano, inglese, francese, spagnolo e turco.
- Telemetria: evento `xmas_gift` (giorno e monete) a ogni regalo aperto.

## Codice
- Regole e date dell'evento in `src/christmas.ts`. `buildEncounter` accetta `{ christmas: true }`; il simulatore di bilanciamento non lo passa, quindi i suoi risultati non cambiano.
- Nuovo campo `xmasGifts` nei dati permanenti (giorni dei regali aperti), nuovo campo `festive` nei mostri.

# Halloween Monsters — versione 2.6.1

## Prestazioni
Misure su un cellulare simulato (processore rallentato 4 volte), lavoro del thread principale del browser:

| | 2.6.0 | 2.6.1 |
|---|---|---|
| Menu principale fermo | ~290 ms al secondo | ~60 ms al secondo (−79%) |
| Lotte (autopilota) | ~560 ms al secondo | ~480 ms al secondo (−14%), impaginazione −55% |
| Motore di battaglia (200 partite simulate) | ~78 s | ~21 s (3,7 volte più veloce) |

- **Motore di battaglia.** Le copie dello stato usavano `JSON.parse(JSON.stringify(...))` e a ogni messaggio della lotta si copiavano per intero le due squadre per le animazioni (86% del tempo del motore). Ora c'è una copia diretta (`src/clone.ts`) e si ricopiano solo i mostri cambiati dall'istantanea precedente. Le regole non cambiano: il simulatore dà gli stessi risultati.
- **Animazioni CSS.** Il bagliore del titolo, la luce della luna, l'anello dei nodi della mappa e il pulsante "Ferma" animavano `filter` e `box-shadow`, che costringono a ridisegnare a ogni frame. Ora animano solo trasformazione e opacità, che calcola la scheda grafica. L'aspetto è lo stesso.
- **Barre PS ed EXP** si accorciano con `scaleX` invece di cambiare larghezza (prima l'impaginazione veniva ricalcolata a ogni frame).
- **Testo della lotta** che si scrive lettera per lettera: ora aggiorna solo il riquadro del messaggio, non tutta la schermata di battaglia, e con metà degli aggiornamenti (stessa velocità di lettura).
- **Effetti su canvas:** i bagliori sfumati sono disegnati una volta per colore e poi solo scalati (prima un gradiente nuovo per ogni particella a ogni frame), e le dimensioni del canvas non vengono più lette a ogni frame.
- **Telemetria `performance_sample`:** misura i frame 6 secondi ogni 30 invece che sempre. Il suo ciclo `requestAnimationFrame` costringeva il browser ad aggiornare tutte le animazioni a ogni frame durante le lotte. L'evento resta uguale e ogni ~30 secondi.
- **Salvataggio della partita durante le lotte:** i salvataggi di turni ravvicinati diventano una sola scrittura (dopo 300 ms, o subito se la pagina viene nascosta o chiusa). La protezione contro le ricariche resta: il turno è salvato prima che finiscano le sue animazioni.
- Tolta la sfocatura dello sfondo (`backdrop-blur`) dai pannelli di menu e mappa, che stanno sopra particelle animate: sfondo un po' più scuro al suo posto.
- Rimossi il CSS e un componente di animazioni della vecchia schermata di battaglia non più usati (foglio di stile compilato da 114 a 106 KB).

# Halloween Monsters — versione 2.6.0

## Niente più lotte ripetute ricaricando la pagina
- La partita si salva a ogni turno di lotta, non solo sulla mappa. Chi ricarica a metà lotta la ritrova com'era, con lo stesso nemico, gli stessi PS e gli stessi strumenti.
- Prima ricaricando si poteva sfuggire a una lotta persa (anche contro un capopalestra) e cambiare il selvatico finché non usciva un leggendario o uno shiny.
- Una lotta già persa porta al game over (con le solite possibilità di rianimazione); una lotta già vinta assegna i premi e torna alla mappa.

## Mappa con due strade
- Dalla seconda tappa al falò quasi ogni tappa offre una scelta: selvatico (catture) o allenatore (più monete), negozio o lotta, evento o lotta, negozio o allenatore.
- Le tappe restano 10 (le ultime due sono sempre falò e capopalestra). La prima ondata inizia sempre con due selvatici e un allenatore.
- Le partite salvate con la versione precedente continuano con la loro mappa.
- L'autopilota con la squadra ferita preferisce negozi ed eventi alle lotte.

## Mostri con un'identità
- Ogni specie cresce in modo diverso: chi ha tanta difesa di base guadagna più difesa a ogni livello, chi è veloce più velocità. In media la crescita è quella di prima; rari, leggendari e mitici crescono un po' di più.
- Le mosse nuove vengono dal tipo del mostro e da un tipo secondario della sua famiglia (es. Tizzonetto → Tuono, Fanghiglia → Veleno), in ordine di potenza. Prima ogni mostro poteva imparare mosse di qualunque tipo.

## Squadra che cresce insieme
- I mostri in panchina ricevono il 35% dell'EXP (prima 15%), e il 50% in più se sono 5 o più livelli sotto il più forte della squadra.
- Condividi EXP Base ora dà il 50% (prima 25%), Condividi EXP Totale il 75% (prima 50%).

## Difficoltà in una tabella sola
- Tutti gli aumenti per ondata delle statistiche nemiche sono in un'unica tabella (`WAVE_SCALING` in `src/battle/encounters.ts`) invece di cinque moltiplicatori uno sopra l'altro.
- Prime ondate un po' più morbide, aumenti dopo l'ondata 10 un po' più forti per compensare la squadra più forte.
- Simulazione (200 partite dell'autopilota senza Meta Negozio): ondata media 20 (prima 18), sconfitte nelle ondate 1-5 dal 9% al 6%.

## Schermo
- Menu principale più compatto: "Inizia Gioco", "Monete Gratis" e tutte le schede restano sopra il banner anche su cellulari piccoli (360×640) e su computer a 1280×720. "Monete Gratis" è subito sotto "Inizia Gioco".
- Le notifiche (risultati sbloccati, accessi giornalieri…) compaiono una alla volta, più in basso: non coprono più il titolo dell'ondata né il pulsante "Ferma" dell'autopilota.

## Codice
- Rimosse 10 librerie non usate e il codice dei vecchi generatori di nemici.
- Dati permanenti e bonus del Meta Negozio spostati da `App.tsx` a `src/progress.ts`, mappa in `src/map.ts`, crescita in `src/battle/growth.ts`, mosse per specie in `src/battle/learnsets.ts`.
- Meta Negozio, Statistiche, Impostazioni e coriandoli si caricano solo quando servono; React sta in un file a parte che resta in cache tra una versione e l'altra. Codice caricato all'avvio: da 571 KB a 530 KB.
- Rimosso `halloween-monsters-playgama.zip` (copia dei sorgenti ferma alla 2.3.3, i sorgenti sono già nel repository). `halloween-monsters-playgama-build.zip` è ricostruito con la 2.6.0.

# Halloween Monsters — versione 2.5.0

## Difficoltà progressiva dopo l'ondata 5
- Le ondate 1-5 restano come prima.
- Dall'ondata 6 alla 10 i nemici diventano più forti del 3% a ogni ondata (PS, attacco e difesa; velocità a metà): +15% all'ondata 10.
- Dall'ondata 11 in poi l'aumento è più ripido, +5% a ogni ondata: +40% all'ondata 15, +65% alla 20, +115% alla 30.
- Si somma alla crescita di livello e al +1% per ondata già presenti.
- Simulazione (150 partite dell'autopilota senza potenziamenti del Meta Negozio): l'ondata media raggiunta passa da 28 a 17; tra la 6 e la 10 quasi nessuno perde, la selezione vera parte dalla 11. Con i potenziamenti farmati si va più avanti.

## Pozione Totale (cura totale)
- Nuova pozione: ripristina 200 PS e cura tutti gli stati alterati.
- Nel negozio delle caramelle a 200 🍬.
- Nel Meta Negozio: "Pozione Totale Extra Iniziale", 300 monete, fino a 3 livelli (+1 pozione a inizio partita per livello, e +1 di capienza).
- L'autopilota la usa per curarsi, la compra nei negozi dall'ondata 12 e prende il potenziamento nel Meta Negozio.

# Halloween Monsters — versione 2.4.1

## Autopilota: niente elementi sovrapposti
- In battaglia il pulsante "🤖 Ferma" sta dentro l'etichetta della lotta in alto (prima il riquadro dell'autopilota copriva in parte l'etichetta "Selvatico").
- Sulla mappa, con l'autopilota attivo, il titolo dell'ondata scende sotto il riquadro invece di finirci sotto.
- Controllato a 320 px, 420 px e in una finestra quadrata 700×700.

# Halloween Monsters — versione 2.4.0

## Autopilota (Impostazioni → 🤖 Autopilota)
- Nuova opzione che gioca al posto del giocatore per farmare monete e potenziarsi per le partite successive.
- In battaglia: sceglie la mossa migliore (superefficace, colpo di grazia più preciso), cura con la pozione giusta quando i PS sono bassi, toglie sonno/paralisi/putrefazione con l'Elisir, cambia mostro quando lo scontro è sfavorevole, rianima i compagni con le Lacrime di Banshee, usa Cristalli PP, Caramelle Rare, Nettare e la Pozione della Non-Morte contro i capipalestra.
- Cattura i selvatici finché la squadra non è piena: indebolisce il mostro senza mandarlo KO e lancia lo strumento più economico con buone probabilità (la Sfera del Re delle Zucche solo per mostri rari, shiny o leggendari).
- Sulla mappa sceglie il percorso (falò se la squadra è stanca, selvatici per catturare, allenatori per le monete), mette in testa il mostro più in forma, compra pozioni e strumenti di cattura nei negozi, impara le mosse nuove solo se migliori.
- Tra una partita e l'altra riscuote sfide e trofei completati e, con "Potenziamenti automatici", spende le monete nel Meta Negozio; con "Continua a farmare" ricomincia da solo dopo la sconfitta. Usa l'Amuleto del Becchino se c'è.
- Battaglie accelerate mentre è attivo. Riquadro in alto con partite giocate, monete guadagnate e pulsante "Ferma".
- Non guarda mai pubblicità e non fa acquisti: aspetta se la piattaforma mette in pausa il gioco. Si spegne a ogni riavvio del gioco.
- Simulazione (200 partite, senza potenziamenti): l'autopilota arriva in media all'ondata 27 (il vecchio bot di prova all'ondata 6).

# Halloween Monsters — versione 2.1.0

## Evoluzioni come in Pokémon
- Ogni evoluzione si incontra solo dal livello in cui la forma precedente si evolve (es. Aracnoscuro dal 14, Vedovamantis dal 32, le evoluzioni degli starter dal 16). Vale per selvatici, incontri doppi, allenatori e aiutanti dei capipalestra.
- Le forme base spariscono 8 livelli dopo la loro evoluzione; i mostri rari compaiono dal loro livello, i leggendari dal 25 e i mitici dal 30.
- Un mostro catturato oltre il suo livello di evoluzione si evolve al primo aumento di livello (prima non si evolveva più).

## Banner
- Banner pubblicitario in basso (Advanced Banners del Bridge) su computer, tablet e cellulari, anche in battaglia. Lo spazio viene riservato: il banner non copre mai pulsanti o comandi. Più basso sui cellulari (7% in verticale), nascosto automaticamente durante le pubblicità a schermo intero.

## Bilanciamento
- Primo capopalestra più equo (un livello in meno, niente PS extra); capipalestra successivi con PS boss ×1,2 invece di ×1,3.
- Allenatori e capipalestra leggermente meno aggressivi; i mostri rari sono un po' meno frequenti (12%).

# Halloween Monsters — versione 2.0.0

## Playgama Bridge v2 e pubblicità
- Eventi corretti della v2: `PAUSE_STATE_CHANGED` e `AUDIO_STATE_CHANGED` (prima si ascoltavano eventi inesistenti), `isAudioEnabled` letto come proprietà.
- Pubblicità premiate: una sola pubblicità per ricompensa (prima la cura ne chiedeva 2–3 di fila, e la seconda veniva scartata in silenzio dal Bridge mentre la prima risultava ancora in corso: era la causa principale degli errori).
- Attesa che nessun annuncio sia in corso prima di richiederne uno, un nuovo tentativo automatico se la richiesta viene ignorata, gestione delle piattaforme che non inviano `closed` dopo `rewarded`.
- La ricompensa arriva solo dopo lo stato `rewarded`: rimossa la "pubblicità simulata" che regalava il premio quando l'annuncio falliva (non ammesso da Playgama).
- Interstitial solo nelle pause naturali (fine ondata, uscita dal game over), non più sopra il pulsante "Rianima".
- Rianimazione con pubblicità limitata a una volta per run.
- Storage: lettura e scrittura di tutte le chiavi con una sola chiamata, niente `localStorage` diretto sulle piattaforme.
- Lingua presa da `platform.language` (prima partiva sempre in inglese), `game_ready` inviato una sola volta a gioco pronto.
- Analytics con `analytics.send`, messaggi `level_started/completed/failed`, `performance_sample` ogni 30 s durante le lotte, classifica `best_wave`.
- Rimosse risorse esterne (Font Awesome da CDN) e gli script della sandbox; niente barra di scorrimento della pagina.

## Battaglia (motore riscritto)
- Tabella dei tipi in stile Pokémon con superefficace, poco efficace e **nessun effetto** (Tuono→Osso, Veleno→Osso).
- STAB ×1,5, brutti colpi, variazione del danno, modificatori di statistica per le mosse di stato (prima Riflesso, Terrore, Scudo d'Osso, Fotosintesi ecc. non facevano nulla).
- Stati alterati ribilanciati: un solo stato maggiore alla volta, durata limitata (3–4 turni, sonno 1–3), immunità di tipo (es. i mostri Fuoco non si scottano), probabilità secondarie ridotte di circa il 60%.
- IA nemica che sceglie la mossa migliore (più furba per allenatori e capipalestra).
- Cattura con probabilità mostrata in percentuale, più facile con PS bassi e stati alterati; i mostri catturati si allineano al livello della squadra.
- EXP a tutti i mostri scesi in campo, curva di livello rivista, nodo **Falò** prima del capopalestra, +10% PS dopo ogni vittoria.
- Corretti vari bug: sconfitta conteggiata come fine run quando restavano mostri vivi, danni da stato sommati male, modale "nuova mossa" sul mostro sbagliato, mostri esausti che restavano "attivi", nodi negozio/evento ripetibili.

## Grafica e audio
- Nuova schermata di battaglia in stile Pokémon: arena notturna con piattaforme, riquadri PS animati, box dialoghi con testo progressivo, menu Lotta/Borsa/Mostri/Fuga.
- Effetti visivi su canvas per ogni tipo di mossa, cure, stati, aumenti/cali, cattura con scosse, evoluzione, numeri di danno, scuotimento.
- Effetti sonori per ogni tipo di mossa, colpi, KO, cattura, menu, level up; musica per menu e battaglie (tutto CC0, crediti nelle Impostazioni).
- Icone dei tipi vettoriali, indicatore di efficacia sulle mosse.
- Nuovo artwork di **Mascherarca** (PNG con trasparenza).

## Meta Negozio, missioni, impostazioni
- Impostazioni collegate davvero al gioco (prima effetti/scuotimento/animazioni non avevano effetto) + musica, effetti sonori, battaglie veloci.
- Elisir Infinito, Palestra del Becchino, Borsa del Guaritore e Incantatore di Mostri corretti e con descrizioni aggiornate; gli strumenti tenuti si applicano anche ai mostri catturati.
- Nettare di Zucca e Pozione della Non-Morte acquistabili nel negozio (prima irraggiungibili); capienza base delle cure portata a 5.
- Missioni giornaliere, settimanali e mensili ampliate (4 per periodo, nuovi tipi) e 12 nuovi obiettivi.
