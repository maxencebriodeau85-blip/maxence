# RunGear France

Boutique en ligne running : plan d'entraînement semi-marathon + accessoires.

**Site :** [rungear.fr](https://rungear.fr) (GitHub Pages, branche `main`)

> État au 18/12/2026 : le site est en ligne en mode **boutique en préparation**.
> Le paiement n'est pas branché : `VENTES_OUVERTES` vaut `false` dans `app.js`, les
> fiches affichent « Bientôt disponible » (bouton désactivé) et les liens Stripe sont
> encore des valeurs à remplacer. Aucune vente n'est passée par ce site.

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
| Short Running 2-en-1 RunGear | 29 € | Physique |
| Cache-cou RunGear | 15 € | Physique |

Chaussettes de compression et casquette retirées du catalogue le 16/05/2026.

## Mettre le paiement en route

1. Créer les Payment Links dans un compte Stripe dédié à RunGear.
2. Remplacer les trois valeurs `REMPLACE_PAR_TON_LIEN_...` dans `STRIPE_PAYMENT_LINKS`, en haut de `app.js`, puis passer `VENTES_OUVERTES` à `true`.
3. Tester un achat en mode test Stripe avant de passer en production.

## Structure

```
index.html              Accueil : repères d'achat, calculateur FC, plan, FAQ
produits.html           Catalogue
produit.html            Fiche produit (dynamique via ?id=)
panier.html             « Pas encore de panier » (noindex)
cgv.html                Conditions générales de vente
mentions-legales.html   Mentions légales + RGPD
404.html                Page d'erreur
app.js                  Catalogue, fiches produit, calculateur de zones FC, liens Stripe
style.css               Design system (bleu nuit #0B1730, fond #F6F8F5, accent #C7F36B)
fonts/                  Manrope, DM Sans (licences dans fonts/LICENCES.txt)
images/                 Photos d'ambiance (WebP, générées par IA), dessins provisoires (SVG), image de partage
sitemap.xml, robots.txt SEO
CNAME                   Domaine personnalisé rungear.fr
```

## Charte

Bleu nuit pour le header, le hero, les outils et le footer ; fond clair pour la lecture.
Lime réservé aux boutons et aux zones bleu nuit : en texte sur fond clair, il est illisible.
Les photos d'ambiance ne doivent jamais illustrer un produit réel.
