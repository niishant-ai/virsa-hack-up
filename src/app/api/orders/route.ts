import crypto from "node:crypto";
import { NextResponse } from "next/server";
import { z } from "zod";
import { eq, desc } from "drizzle-orm";
import {
  db,
  orders,
  orderItems,
  products,
  cartItems,
  payments,
  productionUpdates,
  craftPassports,
} from "@/db";
import { requireAuth, AuthError } from "@/server/auth";
import { addDaysIso } from "@/lib/utils";

const CreateRetailOrderSchema = z.object({
  productId: z.string().optional(), // Direct Buy Now or from cart if omitted
  quantity: z.number().int().min(1).max(20).default(1),
  destinationCountry: z.string().min(2).max(80).default("India"),
  shippingCity: z.string().min(2).max(80).default("Lucknow"),
  currencyCode: z.enum(["INR", "GBP", "USD", "EUR"]).default("INR"),
});

export async function GET() {
  try {
    const user = await requireAuth();
    const list =
      user.role === "ADMIN" || user.role === "COOPERATIVE"
        ? await db.select().from(orders).orderBy(desc(orders.createdAt))
        : await db
            .select()
            .from(orders)
            .where(eq(orders.buyerId, user.id))
            .orderBy(desc(orders.createdAt));

    return NextResponse.json({ orders: list });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: err.message }, { status: err.status });
    }
    return NextResponse.json({ error: "Unable to load orders." }, { status: 500 });
  }
}

export async function POST(request: Request) {
  try {
    const user = await requireAuth();
    const body = await request.json();
    const parsed = CreateRetailOrderSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid checkout details." }, { status: 400 });
    }

    const result = await db.transaction(async (tx) => {
      const itemsToBuy: Array<{
        productId: string;
        workshopId: string;
        name: string;
        unitPricePaise: number;
        quantity: number;
        leadDays: number;
      }> = [];

      if (parsed.data.productId) {
        const [prod] = await tx
          .select()
          .from(products)
          .where(eq(products.id, parsed.data.productId))
          .limit(1);
        if (!prod) throw new Error("PRODUCT_NOT_FOUND");
        itemsToBuy.push({
          productId: prod.id,
          workshopId: prod.workshopId,
          name: prod.name,
          unitPricePaise: prod.retailPricePaise,
          quantity: parsed.data.quantity,
          leadDays: prod.productionLeadDays,
        });
      } else {
        const bag = await tx
          .select({ ci: cartItems, p: products })
          .from(cartItems)
          .innerJoin(products, eq(cartItems.productId, products.id))
          .where(eq(cartItems.userId, user.id));

        if (bag.length === 0) throw new Error("EMPTY_CART");
        for (const row of bag) {
          itemsToBuy.push({
            productId: row.p.id,
            workshopId: row.p.workshopId,
            name: row.p.name,
            unitPricePaise: row.p.retailPricePaise,
            quantity: row.ci.quantity,
            leadDays: row.p.productionLeadDays,
          });
        }
      }

      const subtotal = itemsToBuy.reduce((s, it) => s + it.unitPricePaise * it.quantity, 0);
      const isExport = parsed.data.destinationCountry.toLowerCase() !== "india";
      const shippingEstimatePaise = isExport ? 180000 : 25000;
      const maxLead = Math.max(...itemsToBuy.map((i) => i.leadDays));
      const orderId = `ord_${crypto.randomUUID().slice(0, 10)}`;
      const orderNumber = `TNA-2026-${Math.floor(2000 + Math.random() * 7999)}`;

      await tx.insert(orders).values({
        id: orderId,
        orderNumber,
        buyerId: user.id,
        orderType: "RETAIL",
        status: "REQUESTED",
        destinationCountry: parsed.data.destinationCountry,
        shippingCity: parsed.data.shippingCity,
        currencyCode: parsed.data.currencyCode,
        merchandiseSubtotalPaise: subtotal,
        shippingEstimatePaise,
        totalPaise: subtotal + shippingEstimatePaise,
        estimatedDispatchDate: addDaysIso(new Date().toISOString().slice(0, 10), maxLead + 2),
        isSimulatedCheckout: true,
      });

      for (const it of itemsToBuy) {
        const [pass] = await tx
          .select({ publicId: craftPassports.publicId })
          .from(craftPassports)
          .where(eq(craftPassports.productId, it.productId))
          .limit(1);

        await tx.insert(orderItems).values({
          id: `oi_${crypto.randomUUID().slice(0, 10)}`,
          orderId,
          productId: it.productId,
          workshopId: it.workshopId,
          productName: it.name,
          quantity: it.quantity,
          unitPricePaise: it.unitPricePaise,
          lineTotalPaise: it.unitPricePaise * it.quantity,
          passportPublicId: pass?.publicId ?? null,
        });
      }

      await tx.insert(payments).values({
        id: `pay_${crypto.randomUUID().slice(0, 10)}`,
        orderId,
        amountPaise: subtotal + shippingEstimatePaise,
        currencyCode: parsed.data.currencyCode,
        status: "SIMULATED_PAID",
        provider: "DEMO_SIMULATED_CHECKOUT",
        referenceId: `SIM-${orderNumber}`,
      });

      await tx.insert(productionUpdates).values({
        id: `pup_${crypto.randomUUID().slice(0, 10)}`,
        orderId,
        actorUserId: user.id,
        actorName: user.name,
        previousStage: "DRAFT",
        newStage: "REQUESTED",
        unitsCompletedDelta: 0,
        notes: "Order placed via clearly labelled demonstration checkout (no real financial charge).",
      });

      if (!parsed.data.productId) {
        await tx.delete(cartItems).where(eq(cartItems.userId, user.id));
      }

      return { orderId, orderNumber };
    });

    return NextResponse.json({ ok: true, ...result }, { status: 201 });
  } catch (err) {
    if (err instanceof AuthError) {
      return NextResponse.json({ error: "Please sign in or activate a Demo Buyer role first." }, { status: 401 });
    }
    if (err instanceof Error && err.message === "EMPTY_CART") {
      return NextResponse.json({ error: "Your shopping bag is empty." }, { status: 400 });
    }
    return NextResponse.json({ error: "Unable to place demonstration order." }, { status: 500 });
  }
}
