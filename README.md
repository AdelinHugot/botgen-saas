# BotGen - AI Chatbot SaaS Platform

Une plateforme SaaS complète pour créer, gérer et déployer des chatbots IA sur vos sites web.

## 🚀 Features

- **Dashboard Admin** - Créer et gérer plusieurs chatbots
- **Chat Widget** - Widget embeddable en iframe pour intégrer sur n'importe quel site
- **Upload d'avatars** - 8 templates prédéfinis + upload personnalisé
- **Authentification** - Gestion des utilisateurs avec Supabase Auth
- **Conversations** - Historique complet des conversations avec les visiteurs
- **N8N Integration** - Webhook support pour processus IA personnalisés
- **Interface Française** - UI entièrement en français
- **Real-time** - Messages sauvegardés en temps réel avec Supabase

## 🏗️ Architecture

```
Frontend (React + TypeScript + Vite)
        ↓
    Supabase
    - Auth (gestion utilisateurs)
    - PostgreSQL (données)
    - Storage (avatars)
        ↓
    N8N Webhooks (optionnel)
    - Traitement des messages
    - Réponses IA personnalisées
```

## 📋 Tech Stack

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS
- **Backend**: Supabase (PostgreSQL + Auth + Storage)
- **Routing**: React Router
- **State Management**: React Context + Hooks
- **Build**: Vite
- **Deployment**: Netlify / Vercel

## 🛠️ Installation & Setup

### Prerequisites
- Node.js 18+
- Compte Supabase
- Git

### 1. Clone & Install
```bash
git clone https://github.com/yourusername/botgen-saas.git
cd botgen-saas
npm install
```

### 2. Configure Supabase
Voir `DATABASE_SCHEMA.sql` pour créer les tables:
1. Va dans **Supabase Dashboard**
2. SQL Editor
3. Copie-colle et exécute le contenu de `DATABASE_SCHEMA.sql`

### 3. Create Storage Bucket
Voir `BUCKET_SETUP.md` pour créer le bucket `bot-avatars`

### 4. Environment Variables
Crée un fichier `.env` (optionnel - les clés sont en dur pour dev):
```
VITE_SUPABASE_URL=https://your-project.supabase.co
VITE_SUPABASE_ANON_KEY=your-anon-key
```

### 5. Development Server
```bash
npm run dev
```
L'app sera accessible sur `http://localhost:3000`

## 📦 Build & Deployment

### Build for Production
```bash
npm run build
```

### Deploy sur Netlify
1. Connecte ton repo GitHub à Netlify
2. Build command: `npm run build`
3. Publish directory: `dist`
4. Deploy! 🚀

### Deploy sur Vercel
```bash
npm install -g vercel
vercel
```

## 📖 Utilisation

### Créer un Chatbot
1. Connecte-toi au dashboard
2. Clique "Nouveau Chatbot"
3. Remplis les informations:
   - Nom du chatbot
   - Nom du client
   - URL du webhook N8N (optionnel)
   - Couleur du thème
   - Avatar
   - Message de bienvenue

### Intégrer sur un Site
1. Copie le code d'intégration depuis le dashboard
2. Ajoute ce code juste avant `</body>` sur ton site:

```html
<iframe
  src="https://botgen.netlify.app/#/widget?bot=BOT_ID"
  width="400"
  height="600"
  style="border:none; position: fixed; bottom: 20px; right: 20px; border-radius: 12px; z-index: 9999;">
</iframe>
```

3. Les visiteurs peuvent immédiatement utiliser le chatbot!

### Voir les Conversations
1. Va sur le chatbot dans le dashboard
2. Tous les conversations avec les visiteurs sont listées
3. Clique sur une conversation pour voir l'historique complet

## 🔐 Sécurité

- **Auth**: Supabase Auth (JWT)
- **RLS**: Row Level Security sur les tables Supabase
- **Public Policies**: Messages et conversations accessibles anonymement (par bot ID)
- **Private Policies**: Chatbots accessibles uniquement par l'admin

## 📝 API Reference

### Créer un chatbot
```typescript
const bot = await createChatbot({
  name: "Support Bot",
  clientName: "Acme Inc",
  webhookUrl: "https://n8n.example.com/webhook/...",
  widgetConfig: {
    themeColor: "#3b82f6",
    avatarUrl: "https://...",
    welcomeMessage: "Bonjour!"
  }
});
```

### Envoyer un message
```typescript
const response = await postMessage(
  chatbotId,
  visitorId,
  "Bonjour, je voudrais de l'aide"
);
```

### Récupérer les conversations
```typescript
const conversations = await getConversationsForBot(chatbotId);
```

## 📂 Structure du Projet

```
botgen/
├── components/           # Composants React
│   ├── ChatWidget.tsx    # Widget principal
│   ├── ChatbotForm.tsx   # Formulaire de création
│   ├── AvatarSelector.tsx # Sélecteur d'avatars
│   └── ...
├── pages/               # Pages de l'app
│   ├── DashboardPage.tsx
│   ├── WidgetPage.tsx
│   └── AuthPage.tsx
├── services/            # Logique métier
│   ├── api.ts          # Appels API Supabase
│   ├── auth.ts         # Authentification
│   ├── storage.ts      # Upload fichiers
│   └── init.ts         # Initialisation
├── contexts/            # React Context
│   └── AuthContext.tsx  # Gestion auth globale
├── hooks/              # Custom Hooks
│   └── useLocalStorage.ts
├── i18n/               # Traductions
│   └── fr.ts           # Français
├── types.ts            # TypeScript types
├── App.tsx             # Root component
├── index.tsx           # Entry point
├── DATABASE_SCHEMA.sql # Schéma Supabase
├── BUCKET_SETUP.md     # Setup storage
├── IFRAME_SETUP.md     # Setup widget iframe
├── SETUP.md            # Installation guide
└── package.json
```

## 🐛 Troubleshooting

### CORS Error
Si tu as une erreur CORS quand tu utilises l'iframe:
1. Configure CORS dans Supabase Dashboard
2. Ou déploie l'app d'abord
3. Voir `IFRAME_SETUP.md`

### Widget ne charge pas
- Vérifie le Bot ID dans l'URL
- Vérifie la console (F12) pour les erreurs
- Vérifie que l'app est accessible depuis le site

### Messages ne s'envoient pas
- Vérifie les RLS policies dans Supabase
- Vérifie que le webhook N8N est valide (optionnel)
- Check console pour les erreurs réseau

## 📚 Documentation Complète

- `SETUP.md` - Installation et configuration
- `DATABASE_SCHEMA.sql` - Schéma de la DB
- `BUCKET_SETUP.md` - Création du bucket storage
- `IFRAME_SETUP.md` - Intégration du widget sur des sites
- `i18n/fr.ts` - Traductions

## 🤝 Contribution

Les contributions sont bienvenues!

1. Fork le repo
2. Crée une branche (`git checkout -b feature/amazing-feature`)
3. Commit tes changes (`git commit -m 'Add amazing feature'`)
4. Push la branche (`git push origin feature/amazing-feature`)
5. Ouvre une Pull Request

## 📄 License

MIT License - voir `LICENSE` pour plus de détails

## 🙋 Support

Pour des questions ou problèmes:
1. Check la documentation (`*.md` files)
2. Ouvre une issue sur GitHub
3. Regarde la console du navigateur (F12) pour les erreurs

---

**Made with ❤️ using React & Supabase**

Besoin d'aide? Regarde les guides dans `*.md` ou ouvre une issue! 🚀
