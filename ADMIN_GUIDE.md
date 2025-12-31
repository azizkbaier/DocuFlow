# DocuFlow - Guide Complet

## 🚀 Installation et Démarrage

### Prérequis
- Node.js 18+
- MongoDB (Atlas ou local)
- Python 3.10+ (optionnel pour l'IA)

### 1. Configuration Backend

```bash
cd DocuFlow
npm install
```

Créez un fichier `.env`:
```env
PORT=3000
MONGO_URI=mongodb://localhost:27017/DocuFlow
JWT_SECRET=votre_long_secret_aleatoire
```

### 2. Créer un Administrateur

```bash
npm run seed
```

Cela crée un compte admin:
- **Email**: `admin@docuflow.com`
- **Mot de passe**: `Admin@123456`

⚠️ **Changez le mot de passe après la première connexion!**

### 3. Démarrer le Backend

```bash
npm run dev
```

Le serveur démarre sur `http://localhost:3000`

### 4. Configuration Frontend

```bash
cd client
npm install
npm run dev
```

L'application React ouvre sur `http://localhost:5173`

---

## 👥 Système de Rôles

Le projet utilise 3 rôles:

### 👤 Client
- Peut créer et gérer ses propres documents
- Accès au dashboard personnel
- Modifie ses paramètres

### 👨‍💼 Agent
- Gère les documents des clients
- Peut créer des clients
- Rapports de traitement

### 🛡️ Admin
- Accès complet à la console d'administration
- Créer, modifier, supprimer des utilisateurs
- Assigner des rôles
- Voir les statistiques globales
- Voir les diagrammes Succès/Échecs par catégorie

---

## 📝 Page de Connexion - Améliorée

La page de login permet maintenant de:
1. **Sélectionner son rôle** avant de se connecter (Client/Agent/Admin)
2. **Vérifier les permissions** - impossible de se connecter avec un mauvais rôle
3. **Design moderne** avec gradient et animations

```
Vous êtes un: [Client] [Agent] [Admin] ← Sélectionnez d'abord
               ↓
Email: admin@docuflow.com
Mot de passe: ••••••••
```

---

## 🛡️ Console Admin - Détails

Accédez via: `http://localhost:5173/admin` (si connecté en admin)

### Features:

#### 📊 Statistiques en Temps Réel
- Nombre total d'utilisateurs (par rôle)
- Nombre total de documents (par type)
- Succès/Échecs globaux

#### 📈 Diagrammes par Catégorie
Pour chaque type de document (Facture, Chèque, Reçu):
- Taux de succès (barre verte)
- Taux d'échecs (barre rouge)
- Nombres exacts

#### 👥 Gestion des Utilisateurs
- **Lister**: Tous les utilisateurs avec filtrage par rôle
- **Créer**: Nouveau compte client/agent/admin
- **Modifier**: Changer le rôle d'un utilisateur
- **Supprimer**: Supprimer un compte (et ses documents)

#### 🔄 Rafraîchir les Données
Bouton ↻ pour mettre à jour l'affichage

---

## 🔌 API Admin (Backend)

```
GET  /api/admin/stats              → Statistiques globales
GET  /api/admin/users              → Lister les utilisateurs
POST /api/admin/users              → Créer un utilisateur
PUT  /api/admin/users/:id          → Modifier un utilisateur
DELETE /api/admin/users/:id        → Supprimer un utilisateur
```

Nécessite: Header `Authorization: Bearer <token>` + rôle `admin`

---

## 📄 Modèles de Données

### User
```javascript
{
  name: String,
  email: String,
  password: String (hashé),
  role: "admin" | "agent" | "client",
  createdAt: Date,
  updatedAt: Date
}
```

### Document
```javascript
{
  nom: String,
  urlImage: String,
  type: "facture" | "cheque" | "recu",
  status: "success" | "failed",
  owner: ObjectId (User),
  createdAt: Date,
  updatedAt: Date
}
```

---

## 🧪 Test Rapide

1. **Démarrez tout** (backend + frontend)
2. **Allez à** `http://localhost:5173/login`
3. **Sélectionnez "Admin"**
4. **Connectez-vous**:
   - Email: `admin@docuflow.com`
   - Mot de passe: `Admin@123456`
5. **Vous êtes redirigé vers** `/admin`
6. **Créez un client** depuis le formulaire
7. **Créez un document** depuis l'onglet Documents

---

## 🎨 Couleurs du Thème

- **Primaire**: Gradient violet-rose (`#667eea` → `#764ba2`)
- **Succès**: Vert (`#22c55e`)
- **Erreur**: Rouge (`#ef4444`)
- **Fond**: Blanc/Gris léger

---

## 🐛 Dépannage

### "Port 3000 déjà utilisé"
```bash
# Tuer le processus
lsof -ti:3000 | xargs kill -9
```

### "Connexion MongoDB échouée"
- Vérifiez `MONGO_URI` dans `.env`
- Assurez-vous que MongoDB est en cours d'exécution

### "Impossible de créer un utilisateur admin"
```bash
# Supprimez la base et recommencez
npm run seed
```

### Admin ne voit pas la page `/admin`
- Vérifiez que l'utilisateur est connecté en tant que `role: "admin"`
- Consultez la console du navigateur (F12) pour les erreurs

---

## 📦 Fichiers Clés

Backend:
- `app.js` - Serveur Express
- `models/User.js` - Schéma utilisateur (avec rôle)
- `models/Document.js` - Schéma document (avec status)
- `controllers/admin.js` - Logique admin
- `routes/admin.js` - Routes admin
- `middleware/admin.js` - Vérification de rôle
- `scripts/seedAdmin.js` - Seed initial

Frontend:
- `pages/Login.jsx` - Page de connexion (avec sélection rôle)
- `pages/AdminDashboard.jsx` - Console admin
- `styles/AdminDashboard.css` - Styles admin
- `services/api.js` - Helpers API

---

## 🚀 Prochaines Étapes

- [ ] Ajouter l'authentification 2FA
- [ ] Historique d'audit pour les actions admin
- [ ] Export des statistiques en PDF/CSV
- [ ] Notifications en temps réel
- [ ] Multi-langue

---

**Version**: 1.0.0  
**Dernière mise à jour**: 31 Décembre 2025
