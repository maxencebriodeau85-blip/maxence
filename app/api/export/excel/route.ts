import { verifierAccesPremium } from "@/lib/acces";
import { genererPrevisionnelBancaire } from "@/lib/excel/previsionnel";
import { simuler, type SimulationInput } from "@/lib/simulateur";
import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

/** Export Excel « prévisionnel bancaire » (fonctionnalité Rentimo Pro). */
export async function POST(request: NextRequest) {
  const acces = await verifierAccesPremium();
  if (!acces.ok) {
    return NextResponse.json({ error: acces.error }, { status: acces.status });
  }

  const { input } = (await request.json()) as { input?: SimulationInput };
  if (!input || typeof input.prixAchat !== "number") {
    return NextResponse.json({ error: "Simulation invalide." }, { status: 400 });
  }

  const resultats = simuler(input);
  const buffer = await genererPrevisionnelBancaire(input, resultats);

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type":
        "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
      "Content-Disposition": `attachment; filename="rentimo-previsionnel-bancaire.xlsx"`,
    },
  });
}
