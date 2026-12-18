# Stampa questa chat

Apri `index.html` in un browser. Usa **Prova esempio** per vedere il flusso con dati sintetici.

1. Esporta la chat come TXT da WhatsApp. Se ricevi uno ZIP, estrailo prima.
2. Usa **Apri file TXT**, poi **Aggiungi foto** per gli allegati che vuoi includere. L'abbinamento delle immagini usa il nome del file; foto mancanti non vengono inventate.
3. Imposta il periodo e scegli se mostrare i messaggi di sistema.
4. Controlla l'anteprima, poi **Stampa / salva PDF**. Nel dialogo di sistema scegli **Salva come PDF**.

Funziona in locale senza rete. Nessun accesso all'account WhatsApp. Il parser e le interazioni sono stati verificati con input sintetici e una simulazione del DOM; anche un PDF A4 con dati sintetici è stato generato e controllato in Chromium; verificare comunque i propri documenti. Il formato delle esportazioni varia secondo piattaforma e lingua: se il parser perde una riga, conserva sempre il TXT originale.
