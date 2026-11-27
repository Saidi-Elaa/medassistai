# MedAssistAI

**MedAssistAI** est une application web d'assistance médicale basée sur l'intelligence artificielle (Google Gemini). Elle permet aux utilisateurs de discuter avec un assistant médical intelligent et d'obtenir une analyse de leurs bilans sanguins à partir d'une simple photo.

> ⚠️ MedAssistAI est un outil d'aide et d'information : il ne remplace pas l'avis d'un professionnel de santé.

## Fonctionnalités

- 🔐 **Authentification sécurisée** : inscription et connexion avec JWT, mots de passe chiffrés (BCrypt)
- 🤖 **Assistant médical IA** : chat avec Google Gemini, avec historique des conversations sauvegardé
- 🩸 **Analyse de bilans sanguins** : upload d'une photo du bilan, interprétation des résultats par l'IA
- 📊 **Tableau de bord** utilisateur
- 🛠️ **Panneau d'administration** : gestion des utilisateurs (recherche, blocage) et configuration de la clé API Gemini
- 🌍 **Multilingue** : français, anglais et arabe
- 🌙 **Mode clair / sombre**

## Technologies

| Partie | Technologies |
|---|---|
| **Frontend** | React 19, Vite, Tailwind CSS, Framer Motion, React Router, i18next |
| **Backend** | Java 17, Spring Boot 3, Spring Security, JWT, Spring Data JPA, Spring AI |
| **Base de données** | MySQL |
| **IA** | Google Gemini |

## Structure du projet

```
medassistai/
├── medassistai-frontend/   # Interface utilisateur (React + Vite)
└── medassistai-backend/    # API REST (Spring Boot)
```

## Installation et lancement

### Prérequis
- Java 17+
- Node.js 18+
- MySQL
- Une clé API Google Gemini

### 1. Base de données
Créer la base dans MySQL :
```sql
CREATE DATABASE medassistai_db;
```
Puis renseigner le mot de passe MySQL dans `medassistai-backend/src/main/resources/application.properties`.

### 2. Backend
Définir les variables d'environnement (Windows) :
```
set GEMINI_API_KEY=votre_cle_gemini
set JWT_SECRET=une_longue_chaine_secrete_d_au_moins_32_caracteres
set ADMIN_PASSWORD=votre_mot_de_passe_admin
```
Puis lancer :
```
cd medassistai-backend
mvnw spring-boot:run
```
L'API démarre sur http://localhost:8080. Un compte administrateur est créé automatiquement au premier lancement.

### 3. Frontend
```
cd medassistai-frontend
npm install
npm run dev
```
L'application est accessible sur http://localhost:5173.

## Auteur

**Elaa Saidi** — [@Saidi-Elaa](https://github.com/Saidi-Elaa)