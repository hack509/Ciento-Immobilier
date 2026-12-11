# Audit et refonte UI/UX de Ciento-Immobilier

11 décembre 2026, branche `feat/ui-refresh`

## 1. Résumé

Le principal problème n'était pas esthétique : **un propriétaire ne pouvait pratiquement pas publier une annonce**, car le formulaire demandait des identifiants techniques pour la ville, le quartier et la catégorie. C'est corrigé, comme tous les problèmes critiques et élevés ci-dessous, sauf un qui dépend d'une décision (le bouton « Appeler »).

| Domaine | État initial | État final |
| --- | --- | --- |
| UI | Deux bleus, deux jaunes, en-têtes uniformes | Système unifié, en-têtes refaits sur toutes les pages publiques |
| UX | Publication bloquée, 3 recherches différentes | Publication en 4 étapes, une seule recherche |
| Interactivité | Recherche FAQ décorative, « Signaler » absent | Fonctionnelle sur les parcours testés (section 9) |
| Responsive | Aucun débordement, mais menu serré et contact peu accessible sur téléphone | Aucun débordement sur 53 pages × 10 largeurs, accès rapides sur téléphone |
| Accessibilité | 11 audits sans défaut sur 20 pages publiques (téléphone) ; défauts sur toutes les pages des espaces client et admin | 74 audits sur 74 sans défaut détecté |
| Performance mobile | 60 à 77 sur 100 | 80 à 85 sur 100 |
| Tests | 69 réussis après la première refonte | 72 réussis |

Les mesures « initiales » d'accessibilité, de performance et de débordement ont été prises au début de cette seconde phase, après la première refonte.

## 2. Problèmes identifiés

| Problème | Page ou composant | Priorité | Impact | Solution | État |
| --- | --- | --- | --- | --- | --- |
| Identifiants techniques à saisir | Publier une annonce | Critique | Publication quasi impossible | Listes de choix, catégorie déduite | Corrigé |
| Équipements effacés à la modification | Modifier une annonce | Critique | Perte de données | Chargement préalable | Corrigé |
| Annonces « vente ou location » introuvables | Recherche | Critique | Biens invisibles | Présentes dans les deux recherches | Corrigé |
| Prix en dollars affichés en gourdes | Mes annonces | Critique | Information fausse | Devise réelle | Corrigé |
| Choix mensuel/annuel caché | Tarifs | Critique | Option inaccessible | Replacé au premier plan | Corrigé |
| Pas de confirmation, erreurs en anglais | Inscription, connexion | Critique | Abandon | Écran dédié, messages en français | Corrigé |
| Changement de page au milieu de la suivante | Tout le site | Critique | Désorientation | Retour en haut | Corrigé |
| « Signaler » annoncé mais inexistant | Annonce, FAQ | Élevé | Fraudes non signalées | Bouton relié à la page Signalements | Corrigé |
| Recherche qui ne fait rien | FAQ | Élevé | Fonction trompeuse | Recherche réelle, sans tenir compte des accents | Corrigé |
| Budget comparant gourdes et dollars | Recherche | Élevé | Résultats faux | Tranches séparées par devise | Corrigé |
| Recherche qui réapparaît après navigation | Annonces | Élevé | Résultats inattendus | L'adresse de la page fait foi | Corrigé |
| Bouton de suppression sans nom | Mes annonces (téléphone) | Élevé | Inutilisable au lecteur d'écran | Nom explicite | Corrigé |
| Polices externes bloquant l'affichage | Tout le site | Élevé | Plusieurs secondes d'attente | Polices hébergées dans le projet | Corrigé |
| Bouton « Appeler » invisible en production | Annonce | Élevé | Contact perdu | Décision requise (section 10) | Ouvert |
| Agents sans contact | Agents | Moyen | Impasse | Lien vers l'agence ou le contact | Corrigé |
| Erreurs de saisie regroupées en un message | Contact | Moyen | Champ fautif difficile à trouver | Erreur sous chaque champ | Corrigé |
| Carte masquée par l'en-tête | Fiche service | Moyen | Contenu coupé | Superposition corrigée | Corrigé |
| Couleur d'agence sous le texte | Profil agence | Moyen | Texte parfois illisible | Couleur en simple accent | Corrigé |
| Tri par prix sans conversion | Recherche | Moyen | Ordre mêlant HTG et USD | Taux de change à définir | Ouvert |
| Textes gris trop clairs | Tout le site | Moyen | Lecture difficile | Contraste AA | Corrigé |
| Zoom automatique sur iPhone | Formulaires | Faible | Gêne | Champs à 16 px | Corrigé |
| Page 404 pauvre | 404 | Faible | Impasse | Liens utiles | Corrigé |

## 3. Améliorations de l'interface

- En-têtes des pages publiques : grande photo pour les pages commerciales (annonces, location, vente, services, agences, agents, tarifs), version claire et compacte pour l'information (contact, FAQ, pages légales, fiches service).
- Accueil, cartes d'annonce, fiche annonce et écrans de connexion refaits.
- Bleu #1D3E91 et jaune #F4D000 utilisés partout.
- Textes invérifiables remplacés (« milliers d'acheteurs », « 24h/24 », « n°1 »).

## 4. Améliorations de l'expérience

- Publication en 4 étapes, avec brouillon conservé sur l'appareil.
- Recherche unique : tri, filtres supprimables un à un, adresse partageable.
- Navigation allégée, menu d'administration regroupé par thème.
- Biens similaires sous chaque annonce.

## 5. Interactions ajoutées ou réparées

Favoris sur les cartes, signalement d'annonce, recherche FAQ, appel et WhatsApp depuis Contact, contact des agents, champs obligatoires signalés, erreurs reliées à leur champ.

## 6. Responsive

Barre d'accès en bas d'écran, prix et « Contacter » toujours visibles sur une annonce, menu complet à partir de 1280 px. Accueil ramené de 8 920 à 4 381 px sur téléphone.

## 7. Accessibilité

Contrastes, noms des boutons, titres, libellés, tableaux accessibles au clavier, focus visible, réduction des animations respectée. Le contrôle automatique ne détecte qu'une partie des problèmes : il ne remplace pas un essai avec un lecteur d'écran.

## 8. Performance (Lighthouse, version de production en local)

| Page | Mobile avant | Mobile après | Affichage principal (mobile) | Ordinateur après |
| --- | --- | --- | --- | --- |
| Accueil | 77 | 80 | 4,0 s → 3,5 s | 98 |
| Annonces | 60 | 82 | 6,6 s → 3,7 s | 98 |
| Services | 76 | 85 | 3,5 s → 3,3 s | 99 |

Accessibilité, bonnes pratiques et référencement : 100 sur 100 sur ces trois pages. Ces scores varient d'une mesure à l'autre.

## 9. Tests exécutés

| Contrôle | Résultat |
| --- | --- |
| Tests automatisés | 72 sur 72 |
| Compilation de production | Réussie |
| Lint | Aucune erreur, 1 avertissement ancien |
| Débordement (320, 360, 375, 390, 430, 768, 1024, 1280, 1440, 1920 px) | 0 sur 53 pages |
| Accessibilité (axe-core, dont WCAG 2.2 AA) | 74 audits, 0 défaut |
| Parcours simulés : publication, recherche, filtres, FAQ, contact, signalement | Réussis |

Les parcours ont utilisé des données fictives. Non testés : téléphone physique, lecteur d'écran, paiement réel, envoi réel vers la base. Le projet n'a pas de tests E2E permanents.

## 10. Reste à faire

**Décisions à prendre**

1. **Téléphone des propriétaires** : le rendre public, avec leur accord, pour que « Appeler » apparaisse ?
2. **Courte durée** : la page montre des locations mensuelles. Développer l'offre ou retirer la page ?
3. **« La première plateforme immobilière des Gonaïves »** (pied de page) : à garder seulement si c'est démontrable.

**Recommandations**

4. Fixer un taux de change pour trier les prix toutes devises confondues.
5. Permettre l'ajout de photos pendant la publication, et non après.
6. Fournir d'autres photos : une seule image illustre tous les en-têtes.
7. Alléger le code chargé au démarrage pour dépasser 90 sur mobile.
