import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const dataDir = path.join(process.cwd(), "data");
const notificationsPath = path.join(dataDir, "accountant_notifications.json");
const paymentsPath = path.join(dataDir, "payments.json");

async function readJSON(filePath: string) {
    try {
        const raw = await fs.readFile(filePath, "utf-8");
        return JSON.parse(raw) as any[];
    } catch {
        return [];
    }
}

async function writeJSON(filePath: string, data: any[]) {
    await fs.mkdir(dataDir, { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
}

// GET — return all notifications enriched with payment status
export async function GET() {
    try {
        const notifications = await readJSON(notificationsPath);
        const payments = await readJSON(paymentsPath);

        const paymentMap = new Map(payments.map((p: any) => [p.notificationId, p]));

        const enriched = notifications.map((n: any) => {
            const payment = paymentMap.get(n.id);
            return {
                ...n,
                paymentStatus: payment?.status || "pending",
                paymentMethod: payment?.paymentMethod || null,
                paymentDetails: payment?.details || null,
                verifiedAt: payment?.verifiedAt || null,
            };
        });

        return NextResponse.json(enriched);
    } catch (err) {
        return NextResponse.json(
            { ok: false, error: String(err) },
            { status: 500 }
        );
    }
}

// PUT — update payment status for a notification
export async function PUT(req: Request) {
    try {
        const body = await req.json();
        const { notificationId, status, paymentMethod, details } = body;

        if (!notificationId || !status) {
            return NextResponse.json(
                { ok: false, error: "notificationId and status are required" },
                { status: 400 }
            );
        }

        const payments = await readJSON(paymentsPath);
        const idx = payments.findIndex(
            (p: any) => p.notificationId === notificationId
        );

        const record = {
            notificationId,
            status,
            paymentMethod: paymentMethod || null,
            details: details || null,
            verifiedAt: new Date().toISOString(),
        };

        if (idx >= 0) {
            payments[idx] = record;
        } else {
            payments.push(record);
        }

        await writeJSON(paymentsPath, payments);
        return NextResponse.json({ ok: true, payment: record });
    } catch (err) {
        return NextResponse.json(
            { ok: false, error: String(err) },
            { status: 500 }
        );
    }
}
