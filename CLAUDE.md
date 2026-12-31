# RunGear

Site statique servi par GitHub Pages depuis `main` : un push sur `main` met en ligne. Structure et charte : `README.md`. Agents : `pilotage/README.md`.

- Ne rien envoyer sur `main` sans l'accord explicite de Maxence.
- Ne jamais supprimer `CNAME`.
- Aucun test, avis, note, prix ou lien affilié inventé. Liens affiliés en `rel="sponsored"`.
- Pages produits et comparatifs générées : modifier `app.js`, `produit.html`, `data/` ou `content/`, puis lancer `node scripts/generer-pages.js` et `node scripts/generer-articles.js`.
- Avant de livrer : `node scripts/verifier.js`.
- Aucun script externe, cookie ou outil de suivi.
