# Assistant IA Multimodal

Plateforme web permettant aux utilisateurs d'interagir avec plusieurs modèles d'intelligence artificielle (Llama, GPT, Claude, Gemini) via l'API OpenRouter.

Projet réalisé dans le cadre d'un stage de développement web.

## Fonctionnalités

- **Authentification** — connexion/inscription avec sauvegarde en base de données
- **Chat IA** — conversation avec plusieurs conversations séparées, historique persistant
- **Choix du modèle IA** — sélection du modèle préféré dans les paramètres (Llama, GPT, Claude, Gemini)
- **Génération de contenu** — titres, descriptions, hashtags, résumés, reformulation, traduction, avec choix du ton
- **Upload de documents** — analyse de fichiers PDF/DOCX par l'IA
- **Export** — copie dans le presse-papiers, export TXT et PDF des conversations
- **Paramètres de génération** — longueur de réponse, langue, créativité
- **Profil utilisateur** — nom d'affichage, statistiques d'activité
- **Interface responsive** — adaptée mobile, tablette, desktop
- **Mode sombre / clair**

## Stack technique

- **Framework** : Next.js (App Router), React, TypeScript
- **Style** : Tailwind CSS
- **Base de données** : PostgreSQL (Supabase) avec Prisma ORM
- **IA** : OpenRouter (accès à plusieurs modèles via une API unifiée)
- **Export** : jsPDF (génération de PDF)
- **Extraction de documents** : pdf-parse, mammoth

## Installation

### 1. Cloner le projet et installer les dépendances

\`\`\`bash
npm install
\`\`\`

### 2. Configurer les variables d'environnement

Créer un fichier \`.env\` à la racine avec :

\`\`\`
DATABASE_URL="postgresql://..."
DIRECT_URL="postgresql://..."
\`\`\`

Créer un fichier \`.env.local\` à la racine avec :

\`\`\`
OPENROUTER_API_KEY="sk-or-v1-..."
\`\`\`

### 3. Appliquer les migrations de la base de données

\`\`\`bash
npx prisma migrate dev
\`\`\`

### 4. Lancer le serveur de développement

\`\`\`bash
npm run dev
\`\`\`

L'application est accessible sur [http://localhost:3000](http://localhost:3000)

## Structure du projet

\`\`\`
app/
  api/              → Routes API (auth, chat, conversations, generate, settings, upload, profile)
  components/       → Composants réutilisables (Navbar)
  context/          → Contextes React (authentification, thème)
  lib/              → Utilitaires (client Prisma)
  dashboard/        → Interface de chat
  generate/         → Outil de génération de contenu
  login/ signup/    → Authentification
  profile/          → Profil utilisateur
  settings/         → Paramètres (choix du modèle IA)
prisma/
  schema.prisma     → Modèles de données (User, Conversation, Message)
  migrations/       → Historique des migrations de base de données
\`\`\`

## Modèle de données

- **User** — utilisateur (email, nom, modèle IA préféré)
- **Conversation** — conversation liée à un utilisateur
- **Message** — message individuel lié à une conversation (rôle utilisateur ou assistant)

## Auteur

Réalisé par Wiam ALAALAOUI dans le cadre d'un stage chez Atlas Web Solution.