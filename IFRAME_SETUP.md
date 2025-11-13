# Setup Widget Iframe pour Sites Externes

## Comment intégrer le widget sur ton site?

### 1. **Copie le code d'intégration** depuis ton dashboard BotGen
```html
<iframe
  src="https://tonapp.com/#/widget?bot=BOT_ID"
  width="400"
  height="600"
  style="border:none; position: fixed; bottom: 20px; right: 20px; border-radius: 12px; box-shadow: 0 5px 40px rgba(0,0,0,0.16);">
</iframe>
```

### 2. **Colle ce code juste avant `</body>` sur ton site**

```html
  <!-- Chat Widget BotGen -->
  <iframe
    src="https://botgen.vercel.app/#/widget?bot=your-bot-id-here"
    width="400"
    height="600"
    style="border:none; position: fixed; bottom: 20px; right: 20px; border-radius: 12px; box-shadow: 0 5px 40px rgba(0,0,0,0.16); z-index: 9999;">
  </iframe>
</body>
```

## Problèmes possibles?

### 1. **CORS Error** (La requête est bloquée)
```
Access to XMLHttpRequest at 'https://qzbeklyvegdaxmfpiwxs.supabase.co/...'
from origin 'https://example.com' has been blocked by CORS policy
```

**Solution:** Configure CORS dans Supabase:

1. **Supabase Dashboard → Project Settings → API**
2. Regarde **"JWT Secret"** section
3. Tu dois configurer CORS via:
   - Soit le **API Key Management**
   - Soit en créant une **Function** qui gère CORS

**Meilleure solution: Utilise une fonction Supabase Edge Function pour les appels API publics**

Ou ajoute à ton `index.html`:
```html
<meta http-equiv="Access-Control-Allow-Origin" content="*">
```

### 2. **Widget ne charge pas**
- Vérifie que le **Bot ID** est correct (copié depuis le dashboard)
- Ouvre la console (F12) et cherche les erreurs
- Vérifie que l'URL de ton app est correct

### 3. **Messages ne s'envoient pas**
- Vérifie que Supabase RLS policies permettent les inserts publics
- Vérifie les erreurs dans la console du navigateur
- Che que le webhook N8N est valide (optionnel)

## Customisation

### Taille
```html
width="400"   <!-- Largeur en pixels -->
height="600"  <!-- Hauteur en pixels -->
```

### Position
```css
position: fixed;
bottom: 20px;    <!-- Distance du bas -->
right: 20px;     <!-- Distance de la droite -->
z-index: 9999;   <!-- Assure qu'il est au-dessus du contenu -->
```

### Style
```css
border-radius: 12px;  <!-- Coins arrondis -->
box-shadow: 0 5px 40px rgba(0,0,0,0.16);  <!-- Ombre -->
```

## Test Local

Pour tester sur `localhost:3000`:

1. Lance l'app: `npm run dev`
2. L'iframe ne marche pas vraiment en local (CORS + localhost issues)
3. **Déploie d'abord**, puis test sur le site déployé

## Déploiement Recommandé

### **Option 1: Vercel (Recommandé)**
```bash
npm install -g vercel
vercel login
vercel
```

L'app sera en `https://ton-app.vercel.app`

### **Option 2: Netlify**
Drag & drop le dossier `dist/` (après `npm run build`)

### **Option 3: Ton propre serveur**
```bash
npm run build
# Upload le dossier dist/ à ton serveur
```

## Architecture

Quand tu mets l'iframe sur un site:

```
┌─────────────────────────────────┐
│  Ton Site (example.com)         │
│  ┌───────────────────────────┐  │
│  │ Iframe BotGen             │  │
│  │ ┌─────────────────────┐   │  │
│  │ │ ChatWidget          │   │  │
│  │ │ (React App)         │   │  │
│  │ │                     │   │  │
│  │ │ ↕ Messages          │   │  │
│  │ └─────────────────────┘   │  │
│  │         ↓                 │  │
│  │    Supabase API           │  │
│  └───────────────────────────┘  │
└─────────────────────────────────┘
        ↓
  ┌──────────────────────┐
  │ Supabase             │
  │ - Conversations      │
  │ - Messages           │
  │ - Chatbots Config    │
  └──────────────────────┘
        ↓
  ┌──────────────────────┐
  │ N8N (optionnel)      │
  │ - Webhook Processing │
  │ - Bot Responses      │
  └──────────────────────┘
```

## RLS Policies pour Iframe Public

Assure-toi que ces policies existent dans Supabase:

```sql
-- Messages (public read/write)
CREATE POLICY "Allow public insert messages"
  ON messages FOR INSERT WITH CHECK (true);

-- Conversations (public read/write)
CREATE POLICY "Allow public insert conversations"
  ON conversations FOR INSERT WITH CHECK (true);

CREATE POLICY "Allow public read conversations"
  ON conversations FOR SELECT USING (true);
```

Les policies sont **déjà créées** si tu as suivi `DATABASE_SCHEMA.sql`.
