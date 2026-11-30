# Lab 6 — L6-04: Handoff Exchange & Readiness Confirmation (Gate G1)

**Issue:** L6-04 (#59)  
**Author:** Baptiste Carré (`69540460014`, `@ShrekIsLife1`)  
**Reviewer:** Clément Delrieu (`69540460016`, `@ClemDelGh`)  
**Status:** 🟡 In Progress

---

## 1. We Sent Our Package to T2 (Ari & Mathys)

| Élément envoyé | Lien / Référence | Date |
|---|---|---|
| URL déployée + commit | `https://s3c35c9bd-4d7hbszvwq-as.a.run.app` / `e48e549` | 2026-11-30 |
| Scope Sprint 1 (F-01–F-05, AC-01–AC-18) + exclusions | `docs/lab6/handoff-for-t2.md` (PR #77) | 2026-11-30 |
| Suite des 5 cas UAT (UAT-01–UAT-05) | `docs/lab6/uat-cases.md` (PR #76) | 2026-11-30 |
| Package de handoff complet | `docs/lab6/handoff-for-t2.md` | 2026-11-30 |
| Mots de passe (3 comptes) | Canal privé du cours | `⬜ TODO(human): Ba confirme l'envoi + date` |

**Confirmation de réception par T2 :**
> `⬜ TODO(human): coller ici la capture d'écran ou le message de confirmation de T2 (date, canal)`

---

## 2. We Received T2's Package (Money Logger)

| Élément reçu | Valeur | Statut |
|---|---|---|
| Produit partenaire | Money Logger — Personal Money & Expense Logging System | ✅ |
| Product Team T2 | Ari (`69540460006`) & Mathys (`69540460017`) | ✅ |
| Repository T2 | `https://github.com/Matos07/group_project_ari_mathys` | ✅ |
| Sprint 1 Baseline Commit | `5398affee8fdbd47302f97ea2fbed41198aaf1dd` (`5398aff` on `main`) | ✅ |
| Deployed URL | `https://sc3de6abc-4d7hbszvwq-as.a.run.app` | ✅ |
| UI Entry Point | `https://sc3de6abc-4d7hbszvwq-as.a.run.app/overview` | ✅ |
| Suite de cas UAT (UAT-01–UAT-05) | Reçue via le canal de cours | ✅ |
| Mots de passe des 3 comptes test | Canal privé du cours | `⬜ TODO(human): Ba confirme réception + test de connexion` |

**Comptes T2 (Money Logger) :**

| Label | Email | Rôle |
|---|---|---|
| `User 1` | `demo.user1@example.test` | `USER` |
| `User 2` | `demo.user2@example.test` | `USER` |
| `Admin` | `demo.admin@example.test` | `ADMINISTRATOR` |

---

## 3. Vérification de Lisibilité — Cas T2 Sans Aide Verbale

| Cas | Compris sans aide ? | Point ambigu éventuel | Réponse T2 reçue ? |
|---|---|---|---|
| UAT-01 (End-to-End Personal Finance Journey) | `⬜ TODO(human)` | — | — |
| UAT-02 (Business-Rule & Boundary Enforcement) | `⬜ TODO(human)` | — | — |
| UAT-03 (Forbidden Role & Cross-User Ownership Isolation) | `⬜ TODO(human)` | — | — |
| UAT-04 (Transaction History, Allocation & Reload Persistence) | `⬜ TODO(human)` | — | — |
| UAT-05 (Administrator User Management & Session Revocation) | `⬜ TODO(human)` | — | — |

---

## 4. Vérification d'Accès à l'App T2

| Compte | Login testé ? | Résultat | Date |
|---|---|---|---|
| `demo.user1@example.test` | `⬜ TODO(human)` | — | — |
| `demo.user2@example.test` | `⬜ TODO(human)` | — | — |
| `demo.admin@example.test` | `⬜ TODO(human)` | — | — |

**Résultat global :** `⬜ TODO(human): READY / BLOCKED (+ raisons si BLOCKED)`

---

## 5. Planning des Sessions

| Session | Description | Date planifiée | Parties |
|---|---|---|---|
| UAT Execution | Exécution UAT-01–05 sur Money Logger (T1 en tant que UAT Team) | `⬜ TODO(human)` | Cl + Ba |
| Correction window | Fenêtre pour T2 de corriger les défauts trouvés | `⬜ TODO(human)` | T2 |
| Retest | Retest indépendant des corrections T2 | `⬜ TODO(human)` | Cl + Ba |

---

## Acceptance Criteria Checklist

- [ ] T2 a confirmé la réception de notre package (date + canal documentés)
- [ ] Nous avons confirmé la connexion avec chaque compte T2 (`demo.user1`, `demo.user2`, `demo.admin`)
- [ ] Chaque cas UAT-01–05 de T2 est compris sans aide verbale
- [ ] Sessions planifiées avec dates confirmées par les deux équipes
- [ ] Points ambigus (s'il y en a) soumis à T2 et réponses reçues **par écrit**
