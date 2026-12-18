# RunGear France

Boutique en ligne running : plan d'entraînement semi-marathon + accessoires.

**Site :** [rungear.fr](https://rungear.fr) (GitHub Pages, branche `main`)

> État au 18/12/2026 : le site est en ligne, mais **le paiement n'est pas branché**.
> Les liens Stripe de `app.js` sont encore des valeurs à remplacer : un clic sur
> « Acheter » affiche « Paiement à configurer ». Aucune vente n'est passée par ce site.

## Stack

- HTML / CSS / JavaScript vanilla, sans build ni backend
- Hébergé sur GitHub Pages (déploiement depuis `main`, racine)
- Domaine rungear.fr chez OVH ; la zone DNS pointe vers GitHub Pages
  (4 enregistrements A 185.199.108-111.153, `www` en CNAME)
- Paiement prévu via Stripe Payment Links
- Panier en localStorage

## Catalogue en ligne

| Produit | Prix | Type |
|---|---|---|
| Plan Semi Performer (PDF 16 semaines + Excel zones FC) | 29 € | Numérique |
| Short Running 2-en-1 RunGear | 29 € | Physique |
| Cache-cou RunGear | 15 € | Physique |

Chaussettes de compression et casquette retirées du catalogue le 16/05/2026.

## Mettre le paiement en route

1. Créer les Payment Links dans un compte Stripe dédié à RunGear.
2. Remplacer les trois valeurs `REMPLACE_PAR_TON_LIEN_...` dans `STRIPE_PAYMENT_LINKS`, en haut de `app.js`.
3. Tester un achat en mode test Stripe avant de passer en production.

## Structure

```
index.html              Accueil + produit phare + FAQ
produits.html           Catalogue
produit.html            Fiche produit (dynamique via ?id=)
panier.html             Panier (localStorage)
cgv.html                Conditions générales de vente
mentions-legales.html   Mentions légales + RGPD
404.html                Page d'erreur
app.js                  Catalogue, panier, liens Stripe
style.css               Design system (fond #0F0F12, accent #C8F000)
images/                 Photos produits
sitemap.xml, robots.txt SEO
CNAME                   Domaine personnalisé rungear.fr
```

## Charte

Fond noir, accent jaune volt, aucun blanc dominant ni accent orange/rouge.
Le code utilise #0F0F12 / #C8F000 ; la charte de référence est #0A0A0A / #C6F135.
