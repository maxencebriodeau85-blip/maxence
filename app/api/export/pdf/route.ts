import { verifierAccesPremium } from "@/lib/acces";
import { SimulationPdf } from "@/lib/pdf/SimulationPdf";
import { simuler, type SimulationInput } from "@/lib/simulateur";
import { NextResponse, type NextRequest } from "next/server";

export const dynamic = "force-dynamic";
export const runtime = "nodejs";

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
  const { renderToBuffer } = await import("@react-pdf/renderer");
  const buffer = await renderToBuffer(
    SimulationPdf({ input, resultats }) as React.ReactElement
  );

  return new NextResponse(new Uint8Array(buffer), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="rentimo-simulation.pdf"`,
    },
  });
}
