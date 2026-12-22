import type { TextosLegales } from "./tipos";

export const it: TextosLegales = {
  terminos: {
    titulo: "Termini e condizioni",
    bajada: "Le regole di acquisto di questo sito, in parole semplici. Le accetti quando selezioni la casella al momento dell'acquisto; visitare il sito non significa accettarle.",
    secciones: [
      {
        titulo: "Cosa si vende qui",
        parrafos: [
          "Schemi all'uncinetto in PDF e corsi registrati. Sono prodotti digitali: non si spedisce nulla per posta. Alcuni schemi sono gratuiti.",
          "Le lezioni in presenza non si vendono sul sito: si organizzano su WhatsApp.",
        ],
      },
      {
        titulo: "Prezzi e pagamenti",
        parrafos: [
          "I prezzi sono in pesos argentini e sono finali. Alcuni prodotti hanno anche un prezzo in dollari, per pagare da altri paesi con PayPal.",
          "Puoi pagare con bonifico, in contanti o con PayPal, a seconda del prodotto. Vale il prezzo che vedi al momento dell'acquisto.",
        ],
      },
      {
        titulo: "Quando ricevi ciò che hai comprato",
        parrafos: [
          "I pagamenti si confermano a mano. Quando confermo che il tuo è arrivato, lo schema o il corso si sblocca nel tuo account, in «I miei acquisti».",
          "L'accesso è solo per il tuo account e non ha scadenza. Gli schemi si possono scaricare e riportano la tua email come filigrana.",
        ],
      },
      {
        titulo: "Uso personale",
        parrafos: ["Gli schemi e i corsi sono per uso personale. Non si possono rivendere, pubblicare né condividere, né interi né in parte. Neanche l'account si può condividere."],
      },
      {
        id: "devoluciones",
        titulo: "Recesso e rimborsi",
        parrafos: [
          "Hai 10 giorni di calendario per ripensarci, senza dare spiegazioni, purché tu non abbia aperto né scaricato ciò che hai comprato. Il termine parte da quando si sblocca il tuo accesso. Si chiede con il pulsante di recesso, in fondo a tutte le pagine, e ti viene restituito tutto quello che hai pagato.",
          "Una volta aperto o scaricato lo schema o il corso, non c'è rimborso per ripensamento, perché il contenuto digitale è già stato usato (Disposición 954/2025 argentina, art. 3, e Codice Civile e Commerciale argentino, art. 1116). Il sito registra la data in cui lo apri e lo scarichi per la prima volta.",
          "Questo non limita i tuoi diritti se il prodotto è difettoso.",
        ],
      },
      {
        titulo: "Se qualcosa non va",
        parrafos: ["Se il file non si apre, è incompleto, un video non funziona o non è ciò che diceva la descrizione, scrivimi, anche se l'hai già aperto. Puoi scegliere che lo sistemi, che ti dia un prodotto equivalente o che ti restituisca i soldi."],
      },
      {
        titulo: "Come si fa il rimborso",
        parrafos: ["Con lo stesso metodo con cui hai pagato e senza costi per te. Dopo il rimborso, il prodotto non è più disponibile nel tuo account."],
      },
      {
        titulo: "Domande e reclami",
        parrafos: ["Rispondo io, ai contatti indicati in «Chi vende». Se non troviamo un accordo, puoi presentare un reclamo all'autorità di tutela dei consumatori."],
      },
      {
        titulo: "Modifiche a questi termini",
        parrafos: ["Se cambiano, i nuovi valgono solo per gli acquisti successivi. Per gli acquisti precedenti restano validi i termini che hai accettato."],
      },
      {
        titulo: "Legge applicabile",
        parrafos: [
          "Si applica la legge argentina. In caso di causa, puoi avviarla nel tribunale del luogo in cui vivi. Se vivi in un altro paese, conservi la protezione delle norme sui consumatori del tuo paese.",
          "Questi termini sono in spagnolo, inglese e italiano. In caso di differenze vale la versione spagnola, salvo che la legge del tuo paese disponga diversamente.",
        ],
      },
    ],
  },
  privacidad: {
    titulo: "Informativa sulla privacy",
    bajada: "Quali tuoi dati conserva questo sito, perché, e come chiedere di correggerli o cancellarli.",
    secciones: [
      {
        titulo: "Quali dati si conservano",
        parrafos: ["Solo quelli necessari al funzionamento del sito:"],
        lista: [
          "Il tuo account: email e, se lo inserisci, il tuo nome.",
          "I tuoi acquisti: prodotto, prezzo, metodo di pagamento, data, la nota che lasci quando avvisi del pagamento e i termini che hai accettato.",
          "L'uso di ciò che hai comprato: la data in cui lo apri e lo scarichi per la prima volta.",
          "Novità via email: il tuo indirizzo, se ti iscrivi.",
          "Richieste di recesso: l'email e il numero d'ordine che scrivi.",
          "Dati tecnici della connessione, come l'indirizzo IP, che i servizi che ospitano il sito trattano per sicurezza.",
        ],
      },
      {
        titulo: "Cosa non si conserva",
        parrafos: ["Il sito non chiede né conserva dati di carte o password bancarie. I pagamenti si fanno nella tua banca o su PayPal."],
      },
      {
        titulo: "A cosa servono",
        parrafos: [
          "A darti accesso a ciò che hai comprato, confermare i pagamenti, rispondere alle domande, gestire rimborsi e reclami e inviarti le novità se le hai chieste. La data in cui apri un acquisto serve a sapere se spetta un rimborso e come prova di consegna. La tua email appare come filigrana sugli schemi che compri.",
          "I tuoi dati non si vendono né si usano per la pubblicità di altri.",
        ],
      },
      {
        titulo: "Se preferisci non dare i tuoi dati",
        parrafos: ["Puoi visitare il sito senza darne nessuno. L'email è obbligatoria per comprare, perché senza non si può darti accesso; la nota del pagamento è facoltativa. Se l'email è scritta male, non riceverai gli avvisi."],
      },
      {
        titulo: "Con chi si condividono",
        parrafos: ["Con i servizi che fanno funzionare il sito, solo per questo. Alcuni conservano dati fuori dall'Argentina, per esempio negli Stati Uniti:"],
        lista: [
          "Cloudflare: ospita il sito, il database e i file.",
          "Clerk: gestisce gli account e l'accesso.",
          "Resend: invia le email.",
          "YouTube: mostra i video. Riceve dati della tua connessione quando apri una pagina con un video.",
          "WhatsApp e PayPal: solo se scegli di usarli. Ognuno ha la propria informativa.",
        ],
      },
      {
        titulo: "Cookie",
        parrafos: ["Il sito usa solo i cookie necessari per mantenere l'accesso. Non usa cookie pubblicitari né statistici. I video si mostrano con la versione di YouTube che evita i cookie di tracciamento finché non premi play."],
      },
      {
        titulo: "Per quanto tempo si conservano",
        parrafos: ["I dati dell'account, finché ce l'hai. Quelli degli acquisti, finché servono per darti accesso e rispettare gli obblighi di legge. L'iscrizione alle novità, finché non ti cancelli con il link presente in ogni email."],
      },
      {
        titulo: "I tuoi diritti",
        parrafos: ["Puoi chiedere gratis di vedere, correggere, aggiornare o cancellare i tuoi dati, ai contatti indicati in «Responsabile dei dati». L'accesso gratuito si può chiedere ogni sei mesi, o prima se hai un interesse legittimo (Legge argentina 25.326, art. 14)."],
      },
    ],
  },
};
