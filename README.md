# RunGear France

Comparatifs, repères d'achat et outils pour coureurs, financés à terme par l'affiliation.

**Site :** [rungear.fr](https://rungear.fr) (GitHub Pages, branche `main`)

> État au 31/12/2026 : aucun produit en vente. Le short et le cache-cou, jamais fabriqués, ont été retirés.
> Reste le plan Semi Performer, en préparation : `VENTES_OUVERTES` vaut `false` dans `app.js`
> et le lien Stripe est encore une valeur à remplacer.

## Stack

- HTML / CSS / JavaScript vanilla, sans build ni backend
- Hébergé sur GitHub Pages (déploiement depuis `main`, racine)
- Domaine rungear.fr chez OVH ; la zone DNS pointe vers GitHub Pages
  (4 enregistrements A 185.199.108-111.153, `www` en CNAME)
- Paiement prévu via Stripe Payment Links
- Pas de panier ni de cookie : un Payment Link par produit, ouvert depuis la fiche
- Polices hébergées sur le site, aucun script externe ni traceur

## Catalogue prévu (prix au lancement)

| Produit | Prix | Type |
|---|---|---|
| Plan Semi Performer (PDF 16 semaines + Excel zones FC) | 29 € | Numérique |

## Mettre le paiement en route

1. Créer les Payment Links dans un compte Stripe dédié à RunGear.
2. Remplacer la valeur `REMPLACE_PAR_TON_LIEN_...` dans `STRIPE_PAYMENT_LINKS`, en haut de `app.js`, puis passer `VENTES_OUVERTES` à `true` et lancer `node scripts/generer-pages.js`.
3. Tester un achat en mode test Stripe avant de passer en production.

## Modifier un produit

1. Modifier le catalogue `PRODUCTS` (ou `VENTES_OUVERTES`, ou un lien Stripe) dans `app.js`.
2. Lancer `node scripts/generer-pages.js`, puis enregistrer les fichiers modifiés.

`node scripts/generer-pages.js --check` signale les pages qui ne sont plus à jour.

## Structure

```
index.html              Accueil : repères d'achat, calculateur FC, plan, FAQ
semi-performer.html     Fiche du plan, générée : ne pas la modifier à la main
produits.html, cache-cou-rungear.html, short-2en1.html
                        Redirections (anciennes adresses), noindex
produit.html            Modèle des fiches ; garde les anciennes adresses ?id= actives
scripts/generer-pages.js  Écrit la fiche du plan et les zones dans le HTML
panier.html             « Pas encore de panier » (noindex)
cgv.html                Conditions générales de vente
mentions-legales.html   Mentions légales + RGPD
404.html                Page d'erreur
app.js                  Plan, questionnaire, calculateur de zones FC, liens Stripe
style.css               Design system (bleu nuit #0B1730, fond #F6F8F5, accent #C7F36B)
fonts/                  Manrope, DM Sans (licences dans fonts/LICENCES.txt)
images/                 Photos d'ambiance (WebP, générées par IA), image de partage
sitemap.xml, robots.txt SEO
CNAME                   Domaine personnalisé rungear.fr
```

## Charte

Bleu nuit pour le header, le hero, les outils et le footer ; fond clair pour la lecture.
Lime réservé aux boutons et aux zones bleu nuit : en texte sur fond clair, il est illisible.
Les photos d'ambiance ne doivent jamais illustrer un produit réel.

## Comparatifs et agents

- `content/comparatifs/*.md` : textes. `data/products/*.json` : caractéristiques, prix datés et sources. `data/merchants.json` : programmes d'affiliation.
- `comparatifs/index.html` regroupe les pages publiées (générée).
- `node scripts/generer-articles.js` crée les pages de `comparatifs/`, les liens de l'accueil et le sitemap. L'habillage vient de `404.html`.
- Un article `a-valider` est en `noindex` et n'est lié nulle part. Seul `publie` le rend visible.
- Dans un article, `{{budget}}` affiche le curseur de budget, réglé par le champ `budget` (un palier par produit).
- `node scripts/generer-partage.js` crée l'image affichée quand un article est partagé (`images/partage/`). À lancer avant `generer-articles.js` si un titre ou une photo change. Demande Playwright.
- `node scripts/verifier.js` contrôle liens, SEO, données et mentions. `--externe` teste aussi les liens sortants.
- Nouvelles adresses : `/comparatifs/<slug>.html` et `/politique-affiliation.html`.
- Agents : voir `pilotage/README.md`.
