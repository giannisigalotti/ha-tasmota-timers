# Decisioni (13/12/2026)

Gestire dal telefono, in Home Assistant, i timer interni di un dispositivo Tasmota qualsiasi.

## Decise
1. **I timer restano nel relè.** Funzionano anche con Home Assistant spento; HA li legge e li scrive, non li esegue.
2. **Generica:** vale per qualsiasi cosa controlli il Tasmota (valvole, luci, pompe), non solo irrigazione.
3. **Card propria.** Quella esistente (Tasmota Schedule Manager) è stata provata e scartata: graficamente non piace.
4. **Due viste di sintesi, con selettore: "Giorno" e "Settimana".** Servono entrambe.
   - Giorno: sette tasti per scegliere il giorno (parte da oggi); per ogni dispositivo la barra 00–24 con le fasce,
     puntino pieno = accende, puntino vuoto = spegne, linea dell'ora attuale, testo con gli orari; chi non fa nulla è attenuato.
   - Settimana: per ogni dispositivo sette righe, una per giorno, con oggi evidenziato.
5. **Dettaglio del dispositivo:** timer attivi/sospesi, scelta dell'uscita, "fascia" (inizio + durata) e
   "azione singola" (accendi/spegni a un'ora), orario / alba / tramonto **anche con scarto negativo**,
   giorni della settimana, "accendi adesso per N minuti", spegnimento di sicurezza, salvataggio e rilettura dal relè.
6. **Icona e colore per tipo** (acqua, luce, pompa).

Disegni di riferimento in `design/` (nomi e orari di esempio).

## Architettura
Integrazione custom `tasmota_timers` con la sua card Lovelace, installabile da HACS. Un solo passo di configurazione,
nessun elenco di dispositivi nell'integrazione: relè (per singola uscita), nomi, tipo, icona, colore e permesso di modifica
stanno nella configurazione di ogni card. Interfaccia in italiano e inglese.

## Stato dei passi
1. Disegno, lettura, modifica di un relè, gruppi in card indipendenti — fatti (0.4.x).
2. Ancora da fare: "accendi adesso per N minuti" e spegnimento di sicurezza (PulseTime).
3. Meccanismo precedente a campi di testo: dismesso in HA il 13/12/2026.

## Fuori dalla card
Sospensione per pioggia o altre condizioni: resta un'automazione di HA (non funzionerebbe con HA spento).

## Idea per dopo (non ora)
- Temporizzare **azioni arbitrarie su entità arbitrarie** (anche senza timer interno), con la temporizzazione
  gestita da Home Assistant. Orientamento: integrazione separata, perché senza timer nel dispositivo non
  funziona con HA spento. Prima provare `nielsfaber/scheduler-component` + `scheduler-card`.
- Unico accorgimento adesso: la card riceve fasce e azioni in un formato neutro, non legato a Tasmota.

## Copia della programmazione (realizzata il 13/12/2026, con la variante in sequenza)
- Dal dettaglio di un relè: "Copia su…" uno o più relè **della stessa card**.
- Proposta: sostituisce i timer dell'uscita di destinazione; solo destinazioni con la modifica consentita;
  non copia "timer attivi/sospesi"; si copia il programma salvato; conferma con riepilogo ed esito per ogni relè.
- Variante "in sequenza": ogni relè parte quando finisce il precedente, per non aprire più zone insieme.

## Sospensione di una singola fascia: non si fa (13/12/2026)
Resta solo "Timer attivi / sospesi" per tutto il dispositivo.

## Programmi salvati in Home Assistant (realizzati il 13/12/2026)
- Due tipi: programma di un solo relè (riusabile su qualunque relè) e programma di tutta la card (es. "Estate").
- Caricare un programma di relè compila solo il dettaglio: si scrive col tasto Salva. Quello di card mostra prima
  il riepilogo di cosa riceverà ogni relè.

## Interfaccia semplice (13/12/2026)
- Comandi secondari nel menu ⋯; fasce chiuse, se ne apre una alla volta; Salva e Annulla solo se ci sono modifiche.
- Tastino a occhio per nascondere i relè fermi (sospesi o senza giorni), con il default nell'editor della card.

## Pubblicazione (13/12/2026)
- Repository pubblico; richiesta di inclusione nell'elenco ufficiale di HACS (hacs/default) con la release 0.4.5.
