import { NextRequest, NextResponse } from "next/server";
import { getKernel } from "@/lib/kernels";

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { kernelId } = body;

    if (!kernelId) {
      return NextResponse.json(
        { error: "Missing required field: kernelId" },
        { status: 400 },
      );
    }

    const kernel = getKernel(kernelId);

    if (!kernel) {
      return NextResponse.json({ error: "Kernel not found" }, { status: 404 });
    }

    if (kernel.free) {
      return NextResponse.json({
        kernel: kernel.id,
        name: kernel.name,
        free: true,
        message: "This kernel is free — open the editor to use it.",
        editorUrl: "/editor",
      });
    }

    // In production, redirect to a Stripe Payment Link
    return NextResponse.json({
      kernel: kernel.id,
      name: kernel.name,
      free: false,
      priceCents: kernel.priceCents,
      checkoutUrl: `/store/checkout?kernel=${kernel.id}`,
      message: "Redirect to checkout page for payment.",
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid request body" },
      { status: 400 },
    );
  }
}
