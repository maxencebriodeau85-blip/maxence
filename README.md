# RunGear France

L'équipement running qui performe. Boutique en ligne d'accessoires running pour coureurs exigeants.

**Site :** [rungear.fr](https://rungear.fr)

## Stack

- HTML / CSS / JavaScript vanilla
- Hébergé sur GitHub Pages
- Paiement via Stripe Payment Links
- Panier localStorage (pas de backend)

## Produits

- Short 2-en-1 running — 55€
- Chaussettes compression x6 — 18€

## Structure

```
index.html          Accueil + produits phares + FAQ
produits.html       Catalogue avec filtres
produit.html        Page détail produit (dynamique via ?id=)
panier.html         Panier (localStorage)
cgv.html            Conditions Générales de Vente
mentions-legales.html   Mentions légales + RGPD
404.html            Page d'erreur
app.js              Logique panier, catalogue, Stripe
style.css           Design system (noir #0A0A0A + vert #00E676)
sitemap.xml         Plan du site
robots.txt          Directives crawlers
CNAME               Domaine personnalisé rungear.fr
```
