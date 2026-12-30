# Accio Launcher — le site

![Accio Launcher : les jaquettes des 9 jeux Harry Potter PC](assets/partage/fr.jpg)

Le dépôt de la page d'accueil d'**Accio Launcher**, le launcher qui réunit les
9 jeux Harry Potter PC (2001–2011). Accio ne distribue aucun jeu : il corrige votre
copie pour Windows 10, 11 et Linux, et vous devez la posséder.

**→ [acciolauncher.be](https://acciolauncher.be/)**

## Le reste du projet

- **[Le launcher](https://github.com/ludvdber/AccioLauncher)** — l'application, les versions, les tickets
- **[Le catalogue des jeux](https://github.com/ludvdber/accio-launcher-games)** — la liste des jeux et de leurs correctifs
- **Le correctif PC** — ce qui fait tourner les jeux sur un PC récent, et leurs réglages. Son dépôt est privé : le launcher l'installe tout seul
- **[Les lecteurs de formats](https://github.com/ludvdber/accio-lecteurs)** — les modèles 3D, textures et animations des jeux, lus en Rust
- **[Le Ko-fi](https://ko-fi.com/ludovic01)** — aider à payer les noms de domaine, l'hébergement et les sauvegardes
- **[Le Discord](https://discord.gg/TNwDQd7KGe)** — questions, captures, entraide

Un bug, une idée ? [Ouvre un ticket](https://github.com/ludvdber/AccioLauncher/issues).

## Aperçu

Le launcher :

![Le launcher Accio, fiche d'un jeu et carrousel des neuf jaquettes](assets/launcher/fr/catalogue.webp)

Ce que les améliorations graphiques donnent, sur un couloir de Poudlard :

|                               Avant                                |                               Après                               |
|:----------------------------------------------------------------:|:---------------------------------------------------------------:|
| ![Rendu graphique original](assets/compare/hp1-couloir-before.jpg) | ![Rendu graphique amélioré](assets/compare/hp1-couloir-after.jpg) |

## Modifier le site

Les pages publiées (`index.html`, `atelier.html`, `en/`, `es/`) sont fabriquées : on
modifie `source/`, jamais elles. Il faut seulement [Node.js](https://nodejs.org).

```sh
node outils/construire.mjs          # refait les pages
node --test "tests/*.test.mjs"      # vérifie textes, liens, images et référencement
```

## Licence

**Tous droits réservés.** Ce site est un travail personnel : son code, ses textes et sa
mise en page ne sont pas réutilisables sans mon accord écrit. Voir [LICENSE](LICENSE).

## Mentions

Projet communautaire indépendant, non affilié à Warner Bros. Entertainment Inc. ni à
Electronic Arts Inc. Les jaquettes et visuels des jeux appartiennent à leurs ayants
droit. Harry Potter™ est une marque déposée de Warner Bros. Entertainment Inc.
