"use client";

import type { SimulationInput } from "@/lib/simulateur";

/**
 * Scénarios stockés en localStorage : le simulateur et le comparateur
 * fonctionnent sans compte (friction minimale). La sauvegarde cloud
 * (Supabase) s'ajoute par-dessus pour les utilisateurs connectés.
 */

const KEY = "rentimo.scenarios.v1";
export const MAX_SCENARIOS = 5;

export interface ScenarioLocal {
  id: string;
  nom: string;
  createdAt: string;
  input: SimulationInput;
}

export function chargerScenarios(): ScenarioLocal[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    return raw ? (JSON.parse(raw) as ScenarioLocal[]) : [];
  } catch {
    return [];
  }
}

function sauver(scenarios: ScenarioLocal[]) {
  window.localStorage.setItem(KEY, JSON.stringify(scenarios));
  window.dispatchEvent(new Event("rentimo:scenarios"));
}

export function ajouterScenario(nom: string, input: SimulationInput): ScenarioLocal {
  const scenarios = chargerScenarios();
  const scenario: ScenarioLocal = {
    id: crypto.randomUUID(),
    nom,
    createdAt: new Date().toISOString(),
    input,
  };
  sauver([...scenarios.slice(-(MAX_SCENARIOS - 1)), scenario]);
  return scenario;
}

export function supprimerScenario(id: string) {
  sauver(chargerScenarios().filter((s) => s.id !== id));
}
