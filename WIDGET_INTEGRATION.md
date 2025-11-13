# BotGen Widget Integration Guide

## Quick Integration (Recommended)

Pour intégrer le chatbot widget sur ton site, colle ce code **juste avant la balise `</body>` de fermeture**:

```html
<!-- BotGen Chat Widget -->
<iframe
  id="botgen-widget"
  src="https://botgen.netlify.app/#/widget?bot=YOUR_BOT_ID_HERE"
  style="
    position: fixed;
    bottom: 0;
    right: 0;
    width: 100%;
    height: 100%;
    border: none;
    background: transparent;
    pointer-events: none;
    z-index: 9999;
    overflow: hidden;
  "
  allow="camera; microphone"
></iframe>

<script>
  // Make iframe clickable only when needed
  document.addEventListener('DOMContentLoaded', () => {
    const iframe = document.getElementById('botgen-widget');

    // Listen for messages from the iframe
    window.addEventListener('message', (event) => {
      // Only accept messages from our botgen app
      if (event.origin !== 'https://botgen.netlify.app' && event.origin !== 'http://localhost:3000') {
        return;
      }

      if (event.data.type === 'BOTGEN_CHAT_OPENED') {
        iframe.style.pointerEvents = 'auto';
      } else if (event.data.type === 'BOTGEN_CHAT_CLOSED') {
        iframe.style.pointerEvents = 'none';
      } else if (event.data.type === 'BOTGEN_LAUNCHER_HOVER') {
        iframe.style.pointerEvents = 'auto';
      }
    });
  });
</script>
```

## Remplace `YOUR_BOT_ID_HERE`

Récupère l'ID de ton bot depuis le dashboard BotGen:
1. Va dans le dashboard
2. Sélectionne ton chatbot
3. L'ID est visible dans l'URL ou dans le code d'intégration copié

Exemple:
```html
src="https://botgen.netlify.app/#/widget?bot=fabbef61-5410-44f6-81f3-60f6bb0473cb"
```

## Fonctionnement

### État Fermé
- ✅ Petite bulle animée en bas à droite
- ✅ N'interfère pas avec le contenu du site
- ✅ `pointer-events: none` - iframe transparent

### État Ouvert (Au clic sur la bulle)
- ✅ Modal chat s'ouvre
- ✅ `pointer-events: auto` - iframe cliquable
- ✅ Backdrop semi-transparent
- ✅ Bouton fermer en haut à droite

### Communication Parent-Iframe
Le widget envoie des messages au site parent via `postMessage`:

```javascript
// Chat ouvert
window.parent.postMessage({ type: 'BOTGEN_CHAT_OPENED' }, '*')

// Chat fermé
window.parent.postMessage({ type: 'BOTGEN_CHAT_CLOSED' }, '*')

// Hover sur launcher
window.parent.postMessage({ type: 'BOTGEN_LAUNCHER_HOVER' }, '*')
```

Le site parent écoute ces messages et met à jour `pointer-events` en conséquence.

## Customisation

### Changer la position
```html
/* Bottom Right (défaut) */
bottom: 0; right: 0;

/* Bottom Left */
bottom: 0; left: 0;

/* Top Right */
top: 0; right: 0;

/* Top Left */
top: 0; left: 0;
```

### Ajouter du padding
```html
bottom: 20px; right: 20px;
```

### Changer le z-index (si conflits)
```html
z-index: 9999; /* Augmente ou diminue selon tes besoins */
```

## HTML Complet - Exemple

```html
<!DOCTYPE html>
<html lang="fr">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Mon Site</title>
  <style>
    body {
      margin: 0;
      padding: 20px;
      font-family: Arial, sans-serif;
    }
  </style>
</head>
<body>
  <!-- Contenu du site -->
  <h1>Bienvenue sur mon site!</h1>
  <p>Contenu ici...</p>

  <!-- BotGen Widget - À la fin avant </body> -->
  <iframe
    id="botgen-widget"
    src="https://botgen.netlify.app/#/widget?bot=YOUR_BOT_ID_HERE"
    style="
      position: fixed;
      bottom: 0;
      right: 0;
      width: 100%;
      height: 100%;
      border: none;
      background: transparent;
      pointer-events: none;
      z-index: 9999;
      overflow: hidden;
    "
    allow="camera; microphone"
  ></iframe>

  <script>
    document.addEventListener('DOMContentLoaded', () => {
      const iframe = document.getElementById('botgen-widget');
      window.addEventListener('message', (event) => {
        if (event.origin !== 'https://botgen.netlify.app' && event.origin !== 'http://localhost:3000') {
          return;
        }
        if (event.data.type === 'BOTGEN_CHAT_OPENED' || event.data.type === 'BOTGEN_LAUNCHER_HOVER') {
          iframe.style.pointerEvents = 'auto';
        } else if (event.data.type === 'BOTGEN_CHAT_CLOSED') {
          iframe.style.pointerEvents = 'none';
        }
      });
    });
  </script>
</body>
</html>
```

## Problèmes Courants

### Widget ne s'affiche pas
- Vérifie que le **Bot ID** est correct
- Ouvre la console (F12) et cherche les erreurs
- Vérifie que l'URL de Netlify est correcte

### Widget apparaît en haut de la page
- Assure-toi que `position: fixed` est présent dans les styles
- Vérifie que le `z-index` est assez haut (9999 est généralement bon)

### Clic sur la bulle ne fonctionne pas
- Vérifie que le script postMessage est présent
- Ouvre la console et vérifies les erreurs
- Assure-toi que `pointer-events: none` est défini au départ

### CORS Error
- Ça devrait être OK avec `postMessage`
- Si problème, configure CORS dans Supabase Dashboard

## Support

Pour des questions:
1. Check cette documentation
2. Ouvre la console (F12) pour voir les erreurs
3. Ouvre une issue sur GitHub

---

**Made with ❤️ by BotGen**
