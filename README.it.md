# Tasmota Timers per Home Assistant

[English](README.md)

[![Validate](https://github.com/giannisigalotti/ha-tasmota-timers/actions/workflows/validate.yml/badge.svg)](https://github.com/giannisigalotti/ha-tasmota-timers/actions/workflows/validate.yml)
[![Tests](https://github.com/giannisigalotti/ha-tasmota-timers/actions/workflows/tests.yml/badge.svg)](https://github.com/giannisigalotti/ha-tasmota-timers/actions/workflows/tests.yml)

Guarda e modifica dal telefono i **timer interni dei tuoi relè Tasmota**: irrigazione, luci, pompe, qualsiasi cosa
sia comandata da un Tasmota. I timer restano nel relè, quindi funzionano anche con Home Assistant spento.

<p>
  <img src="https://raw.githubusercontent.com/giannisigalotti/ha-tasmota-timers/main/docs/images/day-it.png" width="260" alt="Vista Giorno">
  <img src="https://raw.githubusercontent.com/giannisigalotti/ha-tasmota-timers/main/docs/images/week-it.png" width="260" alt="Vista Settimana">
  <img src="https://raw.githubusercontent.com/giannisigalotti/ha-tasmota-timers/main/docs/images/edit-it.png" width="260" alt="Modifica di un relè">
</p>

*Schermate con dati di esempio.*

## Cosa fa
- **Una card per ogni gruppo di relè**, anche le singole uscite di un multicanale. Puoi metterne quante vuoi.
- Vista **Giorno** (una barra 00–24 per relè, con l'ora attuale) e vista **Settimana**, dove i giorni uguali stanno
  su una sola riga.
- Le coppie di timer accendi/spegni diventano fasce, anche a cavallo della mezzanotte; alba e tramonto con scarto.
- **Modifica**: fasce e azioni singole, giorni, sospendi e riattiva. Sul relè non si scrive nulla finché non premi
  **Salva**, poi il relè viene riletto per controllo.
- **Copia** di un programma su altri relè della card, con gli stessi orari o uno dopo l'altro.
- **Programmi**: salvi in Home Assistant i timer di un relè, o di tutta una card, e li ricarichi quando serve.
- Si possono nascondere i relè che non hanno nulla in programma.
- Segnala i timer senza giorni, i timer sospesi e la posizione del dispositivo lontana da casa.
- Italiano e inglese, tema chiaro e scuro.

## Requisiti
- Home Assistant 2026.3 o successivo, con l'integrazione MQTT.
- Dispositivi Tasmota annunciati con il discovery MQTT (`SetOption19 0`, quello usato dall'integrazione Tasmota).
  Provato con Tasmota 11.1.0 e 13.2.0.

## Installazione
[![Open in HACS](https://my.home-assistant.io/badges/hacs_repository.svg)](https://my.home-assistant.io/redirect/hacs_repository/?owner=giannisigalotti&repository=ha-tasmota-timers&category=integration)

1. Scaricala: con il pulsante qui sopra, oppure cerca **Tasmota Timers** nel Marketplace
   (Home Assistant 2026.11 o successivo) o in HACS (2026.10 o precedente).
2. Riavvia Home Assistant.
3. **Impostazioni → Dispositivi e servizi → Aggiungi integrazione → Tasmota Timers**. Non c'è nulla da configurare.
4. Modifica una dashboard, aggiungi la card **Tasmota Timers** e scegli i relè.

La card è registrata dall'integrazione: non serve aggiungere risorse alle dashboard.
Senza HACS, copia `custom_components/tasmota_timers` nella cartella `custom_components` e segui i passi 2–4.

## Opzioni della card
Si imposta tutto nell'editor grafico della card. L'editor può metterci qualche secondo a mostrare i campi.

| Opzione | Significato | Valore iniziale |
|:--|:--|:--|
| `title` | Titolo della card | nessuno |
| `view` | Vista iniziale: `day` (Giorno) o `week` (Settimana) | `day` |
| `show_view_switch` | Selettore Giorno / Settimana | acceso |
| `show_legend` | Legenda sotto le barre | acceso |
| `hide_idle` | All'apertura nasconde i relè fermi (sospesi, o senza timer con giorni) | spento |
| `outputs` | Relè della card, in ordine | |

Per ogni relè: `name`, `type` (`water`, `light`, `pump`, `other`), `icon`, `color` ed `editable`.

```yaml
type: custom:tasmota-timers-card
title: Giardino
view: week
outputs:
  - device: AABBCCDDEEFF   # MAC del dispositivo Tasmota
    output: 1
    name: Prato
    type: water
    editable: true
```

## Come si usa
- Tocca un relè per aprirlo, tocca un timer per cambiarlo. **Salva** e **Annulla** compaiono solo se hai modificato qualcosa.
- In **⋯** c'è il resto: copia su altri relè, carica o salva un programma, rileggi dai relè.
- Il tasto a occhio mostra o nasconde i relè fermi.
- Per modificare i timer serve un amministratore, e sul relè deve essere attivo **Consenti di modificare i timer**
  nella card.

## Da sapere
- **Un timer con dei giorni selezionati aziona davvero il relè.** Controlla orari e giorni prima di salvare.
- Un dispositivo Tasmota ha 16 timer **condivisi fra tutte le uscite**; una fascia ne usa due.
- *Timer attivi / sospesi* è un interruttore unico per tutto il dispositivo.
- Alba e tramonto usano `Latitude` e `Longitude` del dispositivo; di fabbrica sono quelle di Parigi.
  Lo scarto arriva a 11:59.
- I programmi sono salvati in Home Assistant, non nel relè, e si cancellano rimuovendo l'integrazione.
- Caricando un programma di card, i relè per cui il programma non ha timer vengono svuotati; il riepilogo mostrato
  prima di applicare lo dice.

## Come parla con i dispositivi
Solo via MQTT, sul tuo broker. Per leggere invia `Timers` (e `Latitude` / `Longitude`) con messaggio vuoto, che in
Tasmota è una domanda, quando si apre la card o si preme "rileggi". Scrive solo quando salvi, copi o applichi un programma.

## Rimozione
Togli la card dalle dashboard, poi l'integrazione da **Dispositivi e servizi**, poi disinstallala da HACS.
I timer già scritti nei relè restano dove sono.

## Day Bands, o timer nel relè?
Queste card tengono la programmazione **dentro il relè Tasmota**: gira anche con Home Assistant spento, ma solo per
dispositivi Tasmota. Per tutto il resto (valvole, luci, pompe, script e scene di qualunque integrazione) c'è
[Day Bands](https://github.com/giannisigalotti/ha-daybands), dove **è Home Assistant a commutare**, quindi deve
essere acceso.

## Problemi e idee
Apri una [segnalazione](https://github.com/giannisigalotti/ha-tasmota-timers/issues).

## Altre integrazioni
Le altre integrazioni per Home Assistant dello stesso autore sono elencate nel [profilo GitHub](https://github.com/giannisigalotti).

## Licenza
MIT
