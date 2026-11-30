# Lab 6 — Handoff Package for Partner UAT Team T2 (Ari & Mathys)

**From:** T1 — Clément Delrieu (`69540460016`, `@ClemDelGh`) & Baptiste Carré (`69540460014`, `@ShrekIsLife1`)  
**To:** T2 — Ari (`69540460006`) & Mathys (`69540460017`)  
**Date Sent:** 2026-11-30 (UTC+7) · **Issue:** L6-03 / L6-04 (Gate G1)

> [!IMPORTANT]
> Ce document constitue notre **package de handoff complet** pour que vous puissiez réaliser l'Issue 4 de votre côté (Gate G1 — Handoff exchange and readiness confirmation).  
> Les **mots de passe** des comptes de test vous sont transmis **séparément** via le canal privé du cours — ils ne figureront jamais dans Git ni dans ce PDF.

---

## 1. Application & Version Testée

| Élément | Valeur |
|---|---|
| **Produit** | UniMerch Campus Store (Theme 4 — E-Commerce / Ordering System) |
| **Repository** | `https://github.com/ShrekIsLife1/AttalHaterAccount` |
| **URL déployée** | `https://s3c35c9bd-4d7hbszvwq-as.a.run.app` |
| **Page de login** | `https://s3c35c9bd-4d7hbszvwq-as.a.run.app/login` |
| **Commit déployé** | `e48e549df7afce0e64e42ab61fab44f9fbf67876` |
| **Vérification** | `GET /api/version` → `{"commit":"e48e549df7afce0e64e42ab61fab44f9fbf67876"}` |
| **Tag Sprint 1** | `v0.1.0-sprint1` (`b011f66ff4a5dd891d441ba54d8089769c84af27`) |
| **Statut de santé** | `GET /api/ready` → `{"status":"ready","db":"connected"}` |

> [!NOTE]
> Le commit déployé (`e48e549`) est plus récent que le tag Sprint 1 (`b011f66`) en raison du Lab 5 (conteneurisation, CI/CD, scripts de déploiement). Le **scope fonctionnel Sprint 1 et tous les contrats (`AC-01` à `AC-18`) sont inchangés**.

---

## 2. Périmètre Accepté pour Test (Scope)

### ✅ In Scope — Sprint 1 (à tester)
| Feature | Description | ACs |
|---|---|---|
| **F-01** | Session Auth & RBAC (`CUSTOMER`, `OPERATOR`) | `AC-01` `AC-02` `AC-03` `AC-04` `AC-13` `AC-17` `AC-18` |
| **F-02** | Catalogue produits avec stock temps-réel | `AC-05` `AC-18` |
| **F-03** | Création de commande multi-articles, prix serveur, décrément atomique | `AC-06` `AC-07` `AC-08` `AC-09` `AC-10` |
| **F-04** | Historique commandes client & isolation ownership | `AC-11` `AC-12` |
| **F-05** | Queue commandes opérateur & transition `PLACED → ACCEPTED` | `AC-14` `AC-15` `AC-16` |

### ❌ Out of Scope — Ne pas tester, ne pas reporter en défaut
- **Sprint 2 :** `F-06` CRUD catalogue opérateur · `F-07` Annulation/rejet commandes · `F-08` Lifecycle `PREPARING → READY → COMPLETED` · `F-09` Paiement simulé
- **Sprint 3 :** `F-10` Dashboard métriques · `F-11` Recherche/filtres · `F-12` Hardening/responsive

---

## 3. Comptes de Test (Labels & Rôles — Sans Secrets)

> [!CAUTION]
> Les mots de passe sont transmis **en privé** via le canal de cours. Ne les communiquez pas en public, ne les écrivez pas dans vos issues GitHub ni votre PDF.

| Label | Rôle | Email | Utilisation dans les cas UAT |
|---|---|---|---|
| `customer1` | `CUSTOMER` | `customer1@example.com` | Parcours normal (`UAT-01`), limites (`UAT-02`), cible isolation (`UAT-03`, `UAT-04`), auth (`UAT-05`) |
| `customer2` | `CUSTOMER` | `customer2@example.com` | Isolation cross-utilisateur (`404` sur commande de `customer1`) et refus route opérateur (`403`) dans `UAT-03` |
| `operator1` | `OPERATOR` | `operator1@example.com` | Queue d'acceptation (`UAT-04`), guard double-accept `409`, et refus création commande `403` (`UAT-03`) |

Comptes de secours disponibles : `customer3@example.com` (`CUSTOMER`) et `operator2@example.com` (`OPERATOR`).

---

## 4. Données Seedées — État Initial du Catalogue

| ID | Produit | Prix (`priceMinor` / THB) | Stock initial | `isActive` | Utilisé dans |
|---:|---|---:|---:|:---:|---|
| 1 | UniMerch Classic Hoodie | `59000` (590.00 ฿) | **25** | ✅ | `UAT-01` (qté 2) |
| 2 | UniMerch Heritage T-Shirt | `29000` (290.00 ฿) | **50** | ✅ | `UAT-01` (qté 1) |
| 3 | Campus Spiral Notebook A5 | `8500` (85.00 ฿) | 40 | ✅ | Catalogue général |
| 4 | Ceramic Coffee Mug | `15000` (150.00 ฿) | 30 | ✅ | Catalogue général |
| 5 | Insulated Water Bottle 750ml | `35000` (350.00 ฿) | 20 | ✅ | Catalogue général |
| 6 | Embroidered University Cap | `22000` (220.00 ฿) | 15 | ✅ | Catalogue général |
| 7 | Metal Ballpoint Pen Set | `12000` (120.00 ฿) | **0** | ✅ | `UAT-02` (zero-stock) |
| 8 | Vintage Canvas Tote Bag | `18000` (180.00 ฿) | 10 | ❌ | `UAT-02` (inactif, absent de l'UI) |

---

## 5. Séquence d'Exécution & Hygiène de Session

**Ordre recommandé :**
```
UAT-05 (Auth) → UAT-01 (Parcours normal) → UAT-03 (Isolation & RBAC) → UAT-04 (État & Persistence) → UAT-02 (Limites)
```

- **Dépendances :** `UAT-01`, `UAT-02`, `UAT-05` sont indépendants. `UAT-03` et `UAT-04` réutilisent l'`Order ID` créé dans `UAT-01` — **notez-le**.
- **Changement de compte :** Toujours cliquer **Logout** avant de changer de rôle, ou utiliser des fenêtres Incognito/Navigation privée séparées pour chaque compte.
- **Cold start :** Cloud Run utilise `min-instances=0` ; la première requête après inactivité peut prendre ~2–4 secondes.

---

## 6. Reset & Nettoyage

Les commandes Sprint 1 sont **immuables** (pas d'endpoint delete/cancel). Si le catalogue est perturbé, contactez T1 pour relancer le job de seed Cloud Run. Ne laissez aucun compte désactivé en fin de session UAT.

---

## 7. Les 5 Cas UAT Exécutables

Les cas complets (actions numérotées, résultats attendus détaillés avec l'arithmétique explicite) se trouvent dans :
- **GitHub :** [`docs/lab6/uat-cases.md`](https://github.com/ShrekIsLife1/AttalHaterAccount/blob/lab6-staging/docs/lab6/uat-cases.md) (branche `lab6-staging`)

### Résumé rapide

| ID | Titre | Catégorie | Rôle(s) | ACs clés |
|---|---|---|---|---|
| **UAT-01** | Multi-Item Order Placement & Server Pricing | Normal Domain Journey | `customer1` | `AC-05`, `AC-06`, `AC-11`, `AC-18` |
| **UAT-02** | Boundary: Qty=0, Qty>10, Zero-Stock, Inactive Item | Business-Rule / Boundary | `customer1` | `AC-07`, `AC-08`, `AC-09` |
| **UAT-03** | Order Ownership Isolation & Role Segregation | Forbidden Role / Ownership | `customer1`, `customer2`, `operator1` | `AC-03`, `AC-12`, `AC-13`, `AC-17` |
| **UAT-04** | State Machine `PLACED→ACCEPTED`, 409 Guard & Persistence | State / History / Persistence | `customer1`, `operator1` | `AC-10`, `AC-14`, `AC-15`, `AC-16` |
| **UAT-05** | Auth Boundaries, Session Invalidation & Back-Button | Authentication Lifecycle | Unauthenticated / `customer1` | `AC-01`, `AC-02`, `AC-04` |

### Totaux & Arithmétique à vérifier dans UAT-01

| Ligne | Produit | Prix unitaire | Qté | Sous-total |
|---|---|---:|---:|---:|
| 1 | UniMerch Classic Hoodie | 590.00 ฿ | 2 | **1,180.00 ฿** |
| 2 | UniMerch Heritage T-Shirt | 290.00 ฿ | 1 | **290.00 ฿** |
| **Total** | | | | **1,470.00 ฿ (147,000 satang)** |

---

## 8. Signalement de Défauts

- Ouvrir une **GitHub Issue** dans `https://github.com/ShrekIsLife1/AttalHaterAccount` avec le label `uat-defect`.
- Notifier T1 **simultanément** dans le canal de chat partagé du cours.
- **Règle de gel :** T1 informera T2 **avant** tout déploiement susceptible d'affecter les tests.
- Délai de réponse T1 : **2 heures** (UTC+7) pendant les sessions planifiées.

---

## 9. Checklist de Confirmation (Gate G1 — pour votre L6-04)

Avant de démarrer l'exécution, confirmez par écrit dans votre canal de cours :

- [ ] Accès reçu à l'URL déployée : `https://s3c35c9bd-4d7hbszvwq-as.a.run.app`
- [ ] Connexion vérifiée avec `customer1@example.com`
- [ ] Connexion vérifiée avec `customer2@example.com`
- [ ] Connexion vérifiée avec `operator1@example.com`
- [ ] Chaque cas UAT (`UAT-01` à `UAT-05`) compris sans aide verbale
- [ ] Sessions d'exécution, correction et retest planifiées avec T1 (dates & heures)
- [ ] Points ambigus (s'il y en a) soumis à T1 et réponse reçue **par écrit**
