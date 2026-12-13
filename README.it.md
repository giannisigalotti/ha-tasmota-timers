# Tasmota Timers per Home Assistant

[English](README.md)

Guarda dal telefono cosa faranno i **timer interni dei tuoi relè Tasmota**, giorno per giorno e sulla settimana.
I timer restano nel relè: funzionano anche con Home Assistant spento.

Toccando un relè ne cambi i timer: fasce e azioni singole, orario o alba/tramonto con scarto, giorni,
sospendi e riattiva. Sul relè non si scrive nulla finché non premi **Salva**, poi il relè viene riletto per controllo.
"Copia su…" copia un programma su altri relè della stessa card, con gli stessi orari o uno dopo l'altro.
**Programmi**: salvi in Home Assistant i timer di un relè, o di tutti i relè di una card, e li ricarichi quando serve.
La modifica è consentita solo agli amministratori, e solo sui relè per cui la attivi nell'editor della card.

## Cosa fa
- Una card per ogni gruppo di relè (anche le singole uscite di un multicanale): puoi metterne quante vuoi.
- Vista **Giorno** (barra 00–24 per relè, con l'ora attuale) e vista **Settimana**, dove i giorni uguali stanno su una sola riga. Con il tasto a occhio nascondi i relè senza nulla in programma (il valore di partenza si sceglie nella card).
- Le coppie accendi/spegni diventano fasce, anche a cavallo della mezzanotte; alba e tramonto con scarto.
- Tutto si imposta nell'editor della card: titolo, vista iniziale, legenda e, per ogni relè, nome, tipo, icona e colore.
- Segnala i timer senza giorni, i timer sospesi e la posizione del dispositivo lontana da casa.
- Italiano e inglese, tema chiaro e scuro.

## Requisiti
- Home Assistant 2026.3 o successivo, con l'integrazione MQTT.
- Dispositivi Tasmota con discovery MQTT (`SetOption19 0`, quella usata dall'integrazione Tasmota).

## Installazione
1. HACS → ⋮ → *Repository personalizzati* → aggiungi `https://github.com/giannisigalotti/ha-tasmota-timers` come *Integrazione*, poi scaricala.
2. Riavvia Home Assistant.
3. *Impostazioni → Dispositivi e servizi → Aggiungi integrazione → Tasmota Timers*.
4. Aggiungi la card **Tasmota Timers** a una dashboard e scegli i relè.

Senza HACS: copia `custom_components/tasmota_timers` nella cartella `custom_components`, poi segui i passi 2–4.

## Come legge i dispositivi
Per leggere invia `Timers` (e `Latitude`/`Longitude` per alba e tramonto) con messaggio vuoto, che in Tasmota
è una domanda. La lettura avviene quando si apre la card o si preme "rileggi".

## Licenza
MIT
