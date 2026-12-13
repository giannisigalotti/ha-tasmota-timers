# Note tecniche

## Timer Tasmota
- 16 timer per dispositivo: `Timer1`…`Timer16`, condivisi fra tutte le uscite. Interruttore generale: `Timers 0|1`.
- Campi: `Enable`, `Mode` (0 orario, 1 alba, 2 tramonto), `Time` (`HH:MM`, con alba/tramonto è lo scarto, anche `-HH:MM`),
  `Window`, `Days` (7 caratteri **da domenica**, `SMTWTFS`; `-` o `0` = spento), `Repeat`, `Output`, `Action` (0 off, 1 on, 2 toggle, 3 regola).
- MQTT: domanda `cmnd/<topic>/Timer1` con messaggio vuoto, risposta `stat/<topic>/RESULT`. `Timers` vuoto risponde con un solo messaggio (verificato su 11.1.0 e 13.2.0).
- `PulseTime<n>`: spegnimento automatico dopo un tempo. Attenzione: vale per **ogni** accensione, anche manuale.
- Alba e tramonto usano `Latitude`/`Longitude` del dispositivo: di fabbrica sono quelle di Parigi, vanno impostate.

## Da risolvere nel disegno
- Una fascia sono due timer (on/off): serve una regola per riaccoppiarli in lettura; i timer spaiati vanno mostrati come azioni singole.
- Massimo 8 fasce per dispositivo.
- Fascia che scavalca la mezzanotte: lo spegnimento ha i giorni spostati di uno.
- Fascia legata al sole: spegnimento nello stesso modo, con scarto = scarto + durata.
- I nomi dati alle fasce non stanno nel dispositivo: vanno salvati in HA.
- Con zero giorni selezionati il timer è armato ma non parte: mostrarlo chiaramente.
- Scostamento fra l'ora indicata e quella reale quando si usano alba/tramonto.

## Cosa insegna Tasmota Schedule Manager (MIT, github.com/N30X420/Tasmota-Schedule-Manager)
- Funziona bene: scelta del dispositivo dall'integrazione Tasmota di HA, topic preso da `tasmota/discovery/<MAC>/config`,
  comandi in coda con attesa della risposta, permessi sui comandi websocket.
- Da fare meglio: grafica, elenco piatto di 16 righe, niente fasce, niente scarti negativi, solo topic `%prefix%/%topic%/`.
