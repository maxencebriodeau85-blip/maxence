---
name: comparatif
description: Produit un comparatif RunGear de bout en bout avec l'équipe d'agents, jusqu'à la demande de validation. S'utilise avec /comparatif suivi du sujet.
argument-hint: "<sujet, par exemple Garmin vs Coros>"
disable-model-invocation: true
---

Sujet : $ARGUMENTS

Lance ces agents l'un après l'autre. Transmets à chacun le résultat utile du précédent.

1. **chercheur-seo** : brief dans `pilotage/briefs/`. Arrête-toi et préviens Maxence si le sujet est déjà couvert ou dépassé.
2. **analyste-produit** : fiches dans `data/products/`.
3. **redacteur** : article dans `content/comparatifs/`, statut `a-valider`.
4. **auditeur-qualite** : contrôle. S'il trouve un problème bloquant ou important, renvoie-le au rédacteur ou à l'analyste, puis refais contrôler. Deux allers-retours au maximum.
5. **directeur-seo** : mise à jour de `pilotage/tableau-de-bord.md`.

Présente ensuite à Maxence : l'aperçu de la page, le verdict de l'auditeur, les points non vérifiés. Demande son accord. Ne passe l'article à `"statut": "publie"` et ne mets rien en ligne qu'après un oui explicite.
