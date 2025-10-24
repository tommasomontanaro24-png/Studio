# Manuale Utente - Consulente del Lavoro SaaS

## Indice

1. [Introduzione](#introduzione)
2. [Primi Passi](#primi-passi)
3. [Dashboard Principale](#dashboard-principale)
4. [Gestione Aziende](#gestione-aziende)
5. [Gestione Dipendenti](#gestione-dipendenti)
6. [Presenze e Assenze](#presenze-e-assenze)
7. [Calcolo Buste Paga](#calcolo-buste-paga)
8. [Documenti e Firme](#documenti-e-firme)
9. [Adempimenti](#adempimenti)
10. [Report e Analytics](#report-e-analytics)
11. [Portale Aziende](#portale-aziende)
12. [Impostazioni](#impostazioni)
13. [Supporto Tecnico](#supporto-tecnico)

## Introduzione

Benvenuti nel sistema Consulente del Lavoro SaaS, la piattaforma completa per la gestione delle risorse umane e delle buste paga progettata specificamente per gli studi italiani di consulenza del lavoro.

### Caratteristiche Principali

- **Gestione Multi-Tenant**: Gestisci più aziende clienti da un'unica piattaforma
- **Calcolo Buste Paga**: Motore automatico con supporto CCNL
- **Monitoraggio Presenze**: Importazione e gestione completa
- **Documenti Digitali**: Repository con firma digitale
- **Adempimenti Automatici**: UNIEMENS, F24, CU, 770
- **AI Assistiva**: Rilevazione anomalie e suggerimenti
- **Portale Clienti**: Accesso dedicato per aziende e dipendenti

### Requisiti di Sistema

- Browser moderno (Chrome, Firefox, Safari, Edge)
- Connessione internet stabile
- JavaScript abilitato

## Primi Passi

### Accesso al Sistema

1. Navigate all'indirizzo del vostro studio (es. https://vostrostudio.consulente-lavoro-saas.it)
2. Inserite le credenziali fornite dal vostro amministratore
3. Cambiate la password al primo accesso

### Configurazione Iniziale

Al primo accesso, il sistema vi guiderà attraverso una configurazione iniziale:

1. **Dati dello Studio**: Inserite le informazioni del vostro studio
2. **Branding**: Caricate logo e configurate i colori
3. **Fatturazione**: Configurate i dati per la fatturazione
4. **Prime Aziende**: Aggiungete le prime aziende clienti
5. **Utenti**: Invitate i vostri collaboratori

## Dashboard Principale

La dashboard principale fornisce una panoramica completa del vostro studio:

### Widget Principali

- **Aziende Clienti**: Numero totale e trend
- **Dipendenti**: Totale dipendenti gestiti
- **Costo Mensile**: Somma delle retribuzioni
- **Ore Straordinari**: Monitoraggio mensile

### Grafici Interattivi

- **Andamento Costi**: Ultimi 6 mesi
- **Distribuzione Costi**: Per azienda e tipologia
- **Presenze/Assenze**: Mese corrente

### Attività Recenti

Elenco delle ultime azioni svolte nel sistema con indicazione di data, ora e utente.

## Gestione Aziende

### Aggiungere una Nuova Azienda

1. Navigate in "Aziende" → "Nuova Azienda"
2. Compilate i dati anagrafici:
   - Ragione Sociale
   - Partita IVA
   - Codice Fiscale
   - Indirizzo completo
   - Contatti

3. Selezionate il CCNL applicato:
   - Commercio
   - Metalmeccanico
   - Turismo
   - Edilizia
   - Altro

4. Configurate le impostazioni:
   - Ore lavorative settimanali
   - Giorno di pagamento
   - Politica ferie
   - Parametri straordinari

### Modifica Azienda

1. Selezionate l'azienda dall'elenco
2. Cliccate su "Modifica"
3. Apportate le modifiche necessarie
4. Salvate

### Disattivare Azienda

Per disattivare temporaneamente un'azienda:
1. Selezionate l'azienda
2. Cliccate su "Disattiva"
3. Confermate l'operazione

L'azienda verrà messa in stato "Sospesa" mantenendo tutti i dati.

## Gestione Dipendenti

### Aggiungere un Nuovo Dipendente

1. Navigate in "Dipendenti" → "Nuovo Dipendente"
2. Inserite i dati personali:
   - Nome e Cognome
   - Codice Fiscale
   - Data di Nascita
   - Indirizzo
   - Contatti

3. Compilate i dati contrattuali:
   - Data assunzione
   - Mansione
   - Livello contrattuale
   - Classificazione
   - Tipo contratto (CDI, CDD, Apprendistato)
   - Ore settimanali
   - Retribuzione lorda annuale

4. Assegnate l'azienda di appartenenza
5. Salvate

### Importazione Massiva

Per importare più dipendenti:
1. Preparate un file Excel con le colonne richieste
2. Navigate in "Dipendenti" → "Importa"
3. Caricate il file
4. Mappate le colonne
5. Verificate i dati
6. Confermate l'importazione

### Modifica Dipendente

1. Cercate il dipendente
2. Cliccate sul nome
3. Modificate i dati necessari
4. Salvate

### Cessazione Rapporto

1. Selezionate il dipendente
2. Cliccate su "Cessa Rapporto"
3. Inserite la data di cessazione
4. Selezionate la motivazione
5. Il sistema genererà automaticamente le lettere necessarie

## Presenze e Assenze

### Inserimento Presenze

#### Metodo 1: Inserimento Manuale
1. Navigate in "Presenze"
2. Selezionate l'azienda e il periodo
3. Per ogni dipendente:
   - Inserite ore lavorate
   - Segnalate eventuali straordinari
   - Indicate assenze con motivazione

#### Metodo 2: Importazione File
1. Navigate in "Presenze" → "Importa"
2. Scaricate il template Excel
3. Compilate con i dati
4. Caricate il file
5. Verificate e confermate

#### Metodo 3: Registrazione Web
I dipendenti possono registrare presenze tramite:
- Check-in/out web
- Badge elettronici
- App mobile (in sviluppo)

### Gestione Assenze

#### Tipi di Assenza
- **Malattia**: Con certificato medico
- **Ferie**: Prenotate in anticipo
- **Permesso**: Ore o giorni
- **Legge 104**: Assistenza familiari
- **Maternità/Paternità**: Periodo previsto
- **Altro**: Altri casi

#### Flusso Approvazione
1. Dipendente richiede assenza
2. HR approva/rifiuta
3. Notifica allo studio
4. Aggiornamento presenze

### Validazioni Automatiche

Il sistema verifica automaticamente:
- Coerenza oraria
- Straordinari anomali
- Assenze non giustificate
- Congruenza con contratto

## Calcolo Buste Paga

### Processo di Calcolo

1. **Selezione Periodo**: Mese e anno di riferimento
2. **Importazione Presenze**: Dati ore lavorate
3. **Calcolo Automatico**:
   - Retribuzione base
   - Straordinari
   - Indennità
   - Contributi sociali
   - Tasse

### Elementi di Retribuzione

#### Voci Fisse
- Stipendio base
- Superminimo
- Indennità di contingenza
- EDR

#### Voci Variabili
- Ore straordinario
- Lavoro notturno
- Lavoro festivo
- Indennità trasferta
- Premi produzione

#### Contributi e Tasse
- INPS a carico lavoratore
- INPS a carico datore
- IRPEF
- Addizionali regionali/comunali
- Fondo pensione

### CCNL Supportati

#### Commercio
- Settore Terziario
- Cooperative
- Aziende di vendita

#### Metalmeccanico
- Industria
- Artigianato
- Installazione

#### Turismo
- Alberghi
- Ristoranti
- Agenzie di viaggio

#### Edilizia
- Imprese edili
- Artigiani
- Cooperative

### Generazione Busta Paga

1. **Anteprima**: Visualizzazione pre-calcolo
2. **Modifiche**: Aggiunta voci straordinarie
3. **Validazione**: Controllo coerenza
4. **Conferma**: Generazione definitiva
5. **PDF**: Creazione documento firmabile

### Invio Buste Paga

#### Modalità Disponibili
- Email automatica
- Portale dipendenti
- Consegna manuale
- PEC (per aziende che richiedono)

#### Tempistiche
- Generazione: entro il 25 del mese
- Invio: entro il 27 del mese
- Saldo: entro il 27 del mese

## Documenti e Firme

### Repository Documentale

#### Struttura Cartelle
```
Studio/
├── Aziende/
│   ├── Azienda 1/
│   │   ├── Contratti/
│   │   ├── Documenti Generici/
│   │   └── Scadenze/
│   └── Azienda 2/
├── Dipendenti/
│   ├── Dipendente 1/
│   │   ├── Contratti/
│   │   ├── Cedolini/
│   │   └── Documenti Personali/
│   └── Dipendente 2/
└── Template/
    ├── Contratti/
    ├── Lettere/
    └── Moduli/
```

### Tipi di Documenti

#### Contratti
- Contratto di lavoro
- Apprendistato
- Part-time
- Tempo determinato
- Patti aggiuntivi

#### Lettere
- Assunzione
- Proroga
- Trasformazione
- Cessazione
- Disciplinari
- Informativa privacy

#### Moduli
- DIMI
- DURC
- F24
- UNIEMENS
- CU
- 770

### Firma Digitale

#### Processo di Firma
1. Upload documento
2. Selezione firmatari
3. Posizionamento firme
4. Invio per firma
5. Notifica completamento

#### Tipi di Firma
- **OTP SMS**: Codice via SMS
- **Firma digitale**: Con certificato
- **Firma elettronica**: Semplice
- **PEC**: Con ricevuta

#### Conservazione a Norma
- Documenti immutabili
- Timestamp legalmente valido
- Backup geografici
- Conservazione 10+ anni

## Adempimenti

### Mensili

#### UNIEMENS
- **Scadenza**: 16 del mese
- **Contenuto**: Dati retributivi e contributivi
- **Invio**: Tramite Uniemens Web
- **Errori comuni**: Codici fiscali, periodi

#### F24
- **Scadenza**: 16 del mese (salvo sabato/domenica)
- **Contenuto**: Contributi INPS, INAIL, IRPEF
- **Modalità**: Online o sportello bancario
- **Errori comuni**: Codice tributo, importi

### Annuali

#### Certificazione Unica (CU)
- **Scadenza**: 31 Marzio (dipendenti), 30 Aprile (Agenzia Entrate)
- **Contenuto**: Redditi da lavoro dipendente
- **Invio**: Telematico
- **Errori comuni**: Dati anagrafici, importi

#### Modello 770
- **Scadenza**: 30 Ottobre
- **Contenuto**: Dichiarazione sostitutiva
- **Invio**: Telematico
- **Errori comuni**: Codici, ritenute

### Gestione Scadenze

#### Calendario Integrato
- Visualizzazione mensile/annuale
- Colori per tipologia
- Notifiche automatiche
- Assegnazione compiti

#### Notifiche
- **Email**: 7 giorni prima
- **SMS**: 3 giorni prima
- **Dashboard**: Alert visivi
- **Mobile**: Push notification

## Report e Analytics

### Report Standard

#### Costi del Personale
- Per azienda
- Per mese/anno
- Per centro di costo
- Confronti periodici

#### Presenze e Assenze
- Tasso di assenza
- Straordinari
- Permessi
- Ferie residue

#### Turnover
- Assunzioni
- Cessazioni
- Motivazioni
- Costi

### Report Personalizzati

#### Creazione Report
1. Selezionate tipo report
2. Scegliete filtri
3. Selezionate colonne
4. Salvate configurazione
5. Pianificate invio

#### Formati Disponibili
- PDF
- Excel
- CSV
- JSON (API)

### Dashboard Analytics

#### KPI Principali
- Costo del lavoro % fatturato
- Ore straordinario % totale
- Assenteismo % presenze
- Turnover rate
- Tempo medio assunzione

#### Grafici Interattivi
- Andamento temporale
- Confronti aziendali
- Distribuzioni
- Trend analysis

## Portale Aziende

### Accesso Azienda

Le aziende accedono tramite:
- URL dedicato
- Credenziali fornite dallo studio
- Ruolo HR_COMPANY

### Funzionalità Disponibili

#### Dashboard Azienda
- Dipendenti attivi
- Costo mensile
- Straordinari
- Assenze

#### Upload Presenze
1. Accesso sezione "Presenze"
2. Download template
3. Compilazione dati
4. Upload file
5. Verifica errori
6. Invio allo studio

#### Documenti
- Download cedolini propri
- Visualizzazione prospetti
- Accesso lettere contrattuali
- Storico documenti

#### Comunicazioni
- Messaggi con lo studio
- Notifiche scadenze
- Richieste supporto

### Accesso Dipendente

I dipendenti possono:
- Visualizzare propri cedolini
- Scaricare documenti
- Richiedere ferie
- Comunicare con HR

## Impostazioni

### Configurazione Studio

#### Dati Principali
- Ragione sociale
- Partita IVA
- Indirizzo
- Contatti
- Logo

#### Impostazioni Sistema
- Fuso orario
- Lingua
- Formato data
- Valuta

#### Branding
- Colori principali
- Logo
- Email template
- Documenti intestati

### Gestione Utenti

#### Ruoli Disponibili
- **Admin Studio**: Accesso completo
- **Operatore**: Accesso limitato
- **HR Azienda**: Portale azienda
- **Dipendente**: Accesso base

#### Permessi Dettagliati
- Visualizzazione dati
- Creazione record
- Modifica record
- Eliminazione record
- Report
- Impostazioni

### Configurazione CCNL

#### Parametri Configurabili
- Livelli retributivi
- Indennità
- Straordinari
- Ferie
- Permessi
- Scatti anzianità

#### Aggiornamenti
- Import tabelle
- Verifica modifiche
- Applicazione retroattiva
- Storico modifiche

## Supporto Tecnico

### Risorse Disponibili

#### Documentazione
- Manuale utente
- Video tutorial
- FAQ
- Best practices

#### Assistenza
- Email: support@consulente-lavoro-saas.it
- Telefono: +39 02 1234567
- Chat in-app
- Ticket system

### Risoluzione Problemi

#### Problemi Comuni

**Non riesco ad accedere**
- Verificate credenziali
- Reset password
- Controllate blocchi account

**Dati non salvati**
- Verificate connessione
- Controllate permessi
- Verificate validazioni

**Report non generati**
- Controllate filtri
- Verificate dati
- Controllate permessi

**Performance lente**
- Verificate connessione
- Pulizia cache browser
- Contatto supporto

### Sicurezza

#### Best Practices
- Password complesse
- 2FA abilitato
- Logout sicuro
- PC protetti

#### Conformità
- GDPR
- Privacy
- Sicurezza dati
- Audit trail

---

**Nota**: Questo manuale è soggetto a aggiornamenti. Per la versione più recente, visitate sempre la documentazione online.