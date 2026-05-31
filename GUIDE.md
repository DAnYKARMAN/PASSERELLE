# Passerelle — guide de mise en route (version sans Supabase)

Cette version n'utilise PLUS Supabase. Tout passe par LiveKit et OpenAI,
dont les clés sont déjà dans Netlify. Tu n'as AUCUNE ligne à modifier
dans les fichiers.

## Ce qu'il y a dans le dossier

```
passerelle/
├── index.html                  → la page (rien à modifier dedans)
├── netlify.toml                → réglages Netlify (ne pas toucher)
├── package.json                → liste l'outil LiveKit
└── netlify/functions/
    ├── livekit-token.js         → accès à la salle audio
    ├── translate.js             → écoute + traduit (OpenAI)
    └── speak.js                 → texte -> voix (OpenAI)
```

## Pourquoi pas un simple glisser-déposer sur Netlify ?

Parce que le projet contient des "fonctions serveur" (le dossier
netlify/functions). Le glisser-déposer Netlify ne les fait pas tourner.
Ce sont elles qui protègent tes clés secrètes. Il faut donc passer par
GitHub. Bonne nouvelle : sur GitHub aussi, ça se fait par glisser-déposer.

## Étape 1 — Mettre le dossier sur GitHub (à la souris)

1. Va sur github.com et connecte-toi.
2. En haut à droite : bouton "+" -> "New repository".
3. Nom : par exemple "passerelle". Laisse le reste par défaut.
   Clique "Create repository".
4. Sur la page suivante, repère la phrase
   "uploading an existing file" et clique dessus.
5. Glisse-dépose TOUS les fichiers du projet dans la zone.
   IMPORTANT : garde la structure des dossiers. Le plus sûr est de
   glisser le dossier "netlify" entier d'un coté, et les fichiers
   index.html, netlify.toml, package.json de l'autre.
6. En bas, clique le bouton vert "Commit changes".

## Étape 2 — Relier GitHub à Netlify (quelques clics)

1. Sur netlify.com : "Add new site" -> "Import an existing project".
2. Choisis "GitHub", autorise l'accès, sélectionne ton dépôt "passerelle".
3. Ne change rien aux réglages, clique "Deploy".
4. Netlify installe tout et met le site en ligne (1-2 minutes).

Tes clés déjà enregistrées dans Netlify (LIVEKIT_API_KEY,
LIVEKIT_API_SECRET, LIVEKIT_URL, OPENAI_API_KEY) seront utilisées
automatiquement. Rien à refaire.

## Étape 3 — Tester

1. Ouvre l'adresse de ton site -> tu es l'hôte. Choisis Français, "Créer".
2. Copie le lien, ouvre-le sur un AUTRE appareil (ou onglet privé)
   -> tu es l'invité. Choisis Russe, "Rejoindre".
3. Autorise le micro des deux côtés.
4. Maintiens le bouton rond, parle, relâche -> la traduction apparaît
   chez l'autre, qui appuie sur "Écouter".
5. En haut, bascule "Audio pur" pour vous entendre en direct.

## En cas de souci

- Rien ne se traduit -> vérifie OPENAI_API_KEY dans Netlify.
- Pas de connexion audio -> vérifie les 3 variables LIVEKIT_* dans Netlify.
- Le micro ne marche que sur une adresse https (celle de Netlify),
  pas en ouvrant le fichier directement depuis ton ordinateur.
- Les deux personnes doivent ouvrir EXACTEMENT le même lien (avec ?s=...).
```
