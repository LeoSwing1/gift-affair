import { NextRequest, NextResponse } from "next/server";
import { getPrisma, type Row } from "@/lib/prisma";
import { trackShipment, shiprocketReady } from "@/lib/integrations/shiprocket";

export const dynamic = "force-dynamic";

/** Look up an order by order number + email — public endpoint for the track page. */
export async function POST(request: NextRequest) {
  const body = await request.json().catch(() => null);
  const orderNumber = typeof body?.orderNumber === "string" ? body.orderNumber.trim().toUpperCase() : "";
  const email = typeof body?.email === "string" ? body.email.trim().toLowerCase() : "";

  if (!orderNumber || !email) {
    return NextResponse.json({ error: "Order number and email are required" }, { status: 400 });
  }

  const prisma = getPrisma();
  if (!prisma) {
    return NextResponse.json({ error: "Order lookup unavailable — database not configured" }, { status: 503 });
  }

  try {
    const order: Row | null = await prisma.order.findUnique({
      where: { orderNumber },
      include: { items: { orderBy: { id: "asc" } } }
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }
    if (order.email !== email) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    /* Fetch live tracking from Shiprocket if available */
    let liveTracking: {
      status: string;
      courier: string;
      trackingUrl: string;
      awb: string;
    } | null = null;

    if (shiprocketReady() && order.trackingNumber) {
      liveTracking = await trackShipment(order.trackingNumber);
    }

    const status = liveTracking?.status ?? order.status;
    const courier = liveTracking?.courier ?? order.courierName ?? "";
    const trackingUrl = liveTracking?.trackingUrl ?? order.trackingUrl ?? "";
    const awb = liveTracking?.awb ?? order.trackingNumber ?? "";

    return NextResponse.json({
      orderNumber: order.orderNumber,
      status,
      courier,
      trackingUrl,
      awb,
      createdAt: order.createdAt,
      items: order.items.map((item: Row) => ({
        name: item.productName,
        quantity: item.quantity,
        unitPrice: (item.unitPricePaise ?? 0) / 100
      })),
      deliveryAddress: order.addressJson,
      recipientAddress: order.recipientJson,
      deliveryMethod: order.deliveryMethod,
      requestedDeliveryDate: order.requestedDeliveryDate
    });
  } catch (error) {
    console.error("Order search failed", error);
    return NextResponse.json({ error: "Could not look up order" }, { status: 500 });
  }
}