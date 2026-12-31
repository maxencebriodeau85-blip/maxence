# Utiliser l'équipe d'agents

Les agents travaillent quand tu le demandes dans Claude Code. Rien ne tourne tout seul et rien ne se publie sans ton accord.

## Le plus simple
`/comparatif Garmin vs Coros` lance toute la chaîne, de la recherche au contrôle.

## Un agent à la fois
| Agent | Exemple de demande |
| --- | --- |
| directeur-seo | « Demande au directeur-seo quoi faire ensuite » |
| chercheur-seo | « Demande au chercheur-seo un brief sur les ceintures de running » |
| analyste-produit | « Demande à l'analyste-produit de vérifier les prix des montres » |
| redacteur | « Demande au redacteur d'écrire l'article du brief ceintures » |
| auditeur-qualite | « Demande à l'auditeur-qualite de contrôler le comparatif Garmin » |
| analyste-revenus | « Demande à l'analyste-revenus d'analyser mes exports » |

Les nouveaux agents apparaissent au démarrage d'une session.

## Publier un article
1. Passer `"statut": "a-valider"` à `"publie"` dans l'article.
2. `node scripts/generer-articles.js`, qui met aussi à jour l'accueil et le sitemap.
3. `node scripts/verifier.js --externe`, qui doit finir sans erreur.
4. Envoyer sur `main`.

## Données confidentielles
Le contenu du dépôt est servi par le site. Les exports et montants vont dans `prive/`, que Git ignore.
