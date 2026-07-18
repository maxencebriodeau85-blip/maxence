#!/usr/bin/env node
/**
 * Ingestion DVF — pipeline de validation sur un département test (85, Vendée).
 *
 * Télécharge les fichiers CSV geo-dvf (Etalab, Licence Ouverte) pour les
 * dernières années, filtre les ventes de maisons/appartements exploitables,
 * puis insère dans la table Supabase `dvf_transactions` (service role requis).
 *
 * Usage :
 *   NEXT_PUBLIC_SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... \
 *     node scripts/ingest-dvf.mjs [departement=85] [annees=2023,2024]
 *
 * Source : https://files.data.gouv.fr/geo-dvf/latest/csv/<annee>/departements/<dep>.csv.gz
 * Généraliser = boucler sur les autres départements (mêmes fichiers).
 */

import { createClient } from "@supabase/supabase-js";
import { createGunzip } from "node:zlib";
import readline from "node:readline";
import { Readable } from "node:stream";

const DEPARTEMENT = process.argv[2] ?? "85";
const ANNEES = (process.argv[3] ?? "2023,2024").split(",");
const LOT = 1000;

const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) {
  console.error("NEXT_PUBLIC_SUPABASE_URL et SUPABASE_SERVICE_ROLE_KEY sont requis.");
  process.exit(1);
}
const supabase = createClient(url, key, { auth: { persistSession: false } });

/** Parse une ligne CSV geo-dvf (séparateur virgule, pas de guillemets imbriqués attendus). */
function parseCsvLigne(ligne) {
  const cellules = [];
  let courant = "";
  let dansGuillemets = false;
  for (const ch of ligne) {
    if (ch === '"') dansGuillemets = !dansGuillemets;
    else if (ch === "," && !dansGuillemets) {
      cellules.push(courant);
      courant = "";
    } else courant += ch;
  }
  cellules.push(courant);
  return cellules;
}

async function ingererAnnee(annee) {
  const fichier = `https://files.data.gouv.fr/geo-dvf/latest/csv/${annee}/departements/${DEPARTEMENT}.csv.gz`;
  console.log(`Téléchargement ${fichier}…`);
  const res = await fetch(fichier);
  if (!res.ok) {
    console.warn(`  ${annee} indisponible (HTTP ${res.status}), on passe.`);
    return 0;
  }

  const rl = readline.createInterface({
    input: Readable.fromWeb(res.body).pipe(createGunzip()),
    crlfDelay: Infinity,
  });

  let entetes = null;
  let idx = null;
  let lot = [];
  let inseres = 0;

  const inserer = async () => {
    if (lot.length === 0) return;
    const { error } = await supabase.from("dvf_transactions").insert(lot);
    if (error) throw new Error(`Insertion échouée : ${error.message}`);
    inseres += lot.length;
    lot = [];
  };

  for await (const ligne of rl) {
    if (!entetes) {
      entetes = parseCsvLigne(ligne);
      idx = {
        nature: entetes.indexOf("nature_mutation"),
        date: entetes.indexOf("date_mutation"),
        prix: entetes.indexOf("valeur_fonciere"),
        cp: entetes.indexOf("code_postal"),
        commune: entetes.indexOf("nom_commune"),
        section: entetes.indexOf("id_parcelle"),
        typeLocal: entetes.indexOf("type_local"),
        surface: entetes.indexOf("surface_reelle_bati"),
      };
      continue;
    }
    const c = parseCsvLigne(ligne);
    if (c[idx.nature] !== "Vente") continue;
    const typeLocal = c[idx.typeLocal];
    if (typeLocal !== "Maison" && typeLocal !== "Appartement") continue;
    const prix = parseFloat(c[idx.prix]);
    const surface = parseFloat(c[idx.surface]);
    const cp = c[idx.cp]?.padStart(5, "0");
    if (!prix || !surface || surface < 9 || !cp || !/^\d{5}$/.test(cp)) continue;
    const prixM2 = prix / surface;
    if (prixM2 < 300 || prixM2 > 20000) continue; // aberrations évidentes

    lot.push({
      code_postal: cp,
      commune: c[idx.commune] || null,
      section: c[idx.section]?.slice(0, 10) || null,
      type_local: typeLocal,
      date_mutation: c[idx.date],
      prix,
      surface,
    });
    if (lot.length >= LOT) await inserer();
  }
  await inserer();
  console.log(`  ${annee} : ${inseres} transactions insérées.`);
  return inseres;
}

console.log(`Purge des données existantes du département ${DEPARTEMENT}…`);
const { error: errPurge } = await supabase
  .from("dvf_transactions")
  .delete()
  .like("code_postal", `${DEPARTEMENT}%`);
if (errPurge) {
  console.error(`Purge impossible : ${errPurge.message}`);
  process.exit(1);
}

let total = 0;
for (const annee of ANNEES) {
  total += await ingererAnnee(annee);
}
console.log(`Terminé : ${total} transactions DVF (département ${DEPARTEMENT}).`);
