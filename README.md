# Venice Marathon 🏃‍♂️🇮🇹

Application mobile de suivi de course à pied et de gestion de sessions sportives, développée dans le cadre d'un projet académique (projet scolaire).

---

## 📂 Structure du Projet

Le projet est divisé en trois composants principaux :
1. **`Venicemarathon-App`** : Application mobile multiplateforme (Android/iOS) développée en **React Native / Expo (JavaScript)**.
2. **`Venicemarathon-Api`** : Serveur backend RESTful développé en **Kotlin (Ktor)**.
3. **`Venicemarathon-Bdd`** : Scripts SQL de configuration de la base de données PostgreSQL sur **Supabase**.

---

## 🏗️ Architecture

### 📱 Application Mobile (`Venicemarathon-App`)
L'application respecte les principes de la **Clean Architecture** et du design pattern **MVVM** :
- **`presentation/`** : Écrans, composants UI (cartes, modales, bottom sheets), hooks personnalisés (`useRunTracker`) et contextes React (Authentification, Thème sombre, Langue i18n, Unité métrique).
- **`domain/`** : Modèles métiers et cas d'utilisation (*Use Cases*).
- **`data/`** : Repositories, mappers et services API distants (`HttpClient`, `RunApiService`, `AuthApiService`).
- **`di/`** : Conteneur d'injection de dépendances.
- **`test/`** : Suite complète de tests unitaires avec Jest (28 suites, 116 tests).

### ⚙️ API Backend (`Venicemarathon-Api`)
L'API suit une architecture propre en couches :
- **`route/`** : Endpoints REST (Authentification JWT, gestion des courses et des points GPS).
- **`service/`** : Logique métier et validation.
- **`repository/`** : Accès aux données avec **Exposed ORM** sur PostgreSQL.
- **`dto/` & `mapper/`** : Objets de transfert de données et validation des requêtes.

---

## 💡 Choix Techniques

- **React Native & Expo (JavaScript)** : Choisi car c'est une exigence obligatoire du projet, permettant un développement multiplateforme fluide, des performances natives et une compilation APK simplifiée.
- **Kotlin & Ktor (Backend API)** : Choisi car **Kotlin et Ktor** constituent la technologie backend que je maîtrise le mieux, garantissant un serveur rapide, asynchrone, léger et parfaitement typé.
- **Supabase (PostgreSQL)** : Hébergement Cloud robuste et sécurisé pour stocker les utilisateurs, les courses et les tracés GPS détaillés (`runs` et `run_points`).
- **Leaflet & OpenStreetMap (OsmMapView)** : Intégration autonome dans une WebView pour afficher les cartes et les tracés sans dépendre des services propriétaires Google Maps, garantissant le fonctionnement dans les APKs autonomes (*standalone*).
- **Persistance locale (`expo-secure-store`)** : Sauvegarde sécurisée des préférences utilisateur (mode sombre, langue, unité de distance `km`/`mi`, marqueur personnalisé) conservée même après la fermeture ou la déconnexion de l'application.
- **Internationalisation (i18n)** : Support natif de 6 langues (`fr`, `en`, `es`, `it`, `pt`, `de`).

---

## 🚀 Installation & Démarrage

### 1. Base de Données (Supabase)
1. Exécuter le script SQL situé dans **`Venicemarathon-Bdd/venice-marathon-bdd.sql`** sur votre instance Supabase PostgreSQL pour créer les tables `users`, `runs` et `run_points`.

### 2. Backend API (`Venicemarathon-Api`)
1. Ouvrir le dossier `Venicemarathon-Api`.
2. Configurer les variables d'environnement (`.env` ou `application.conf`) avec les accès Supabase et le secret JWT.
3. Lancer l'API :
   ```bash
   ./gradlew run
   ```
   L'API démarre sur le port `8080` (Documentation Swagger disponible sur `/swagger`).

### 3. Application Mobile (`Venicemarathon-App`)
1. Ouvrir le dossier `Venicemarathon-App`.
2. Installer les dépendances npm :
   ```bash
   npm install
   ```
3. Lancer l'application en mode développement (Expo) ou compiler l'APK :
   ```bash
   npx expo start
   ```
   Pour compiler l'APK Android release :
   ```bash
   cd android && ./gradlew assembleRelease
   ```
4. Exécuter la suite de tests unitaires :
   ```bash
   npm run test:ci
   ```

---

## 👥 Auteur
Projet scolaire - **VeniceMarathon**
