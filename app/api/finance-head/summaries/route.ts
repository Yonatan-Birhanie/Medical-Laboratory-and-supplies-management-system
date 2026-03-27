import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const dataDir = path.join(process.cwd(), "data");
const summariesPath = path.join(dataDir, "finance_summaries.json");
const notificationsPath = path.join(dataDir, "accountant_notifications.json");
const paymentsPath = path.join(dataDir, "payments.json");
const procurementPath = path.join(dataDir, "procurement_requests.json");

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

// GET — return all submitted finance summaries and current financial snapshot
export async function GET() {
    try {
        const summaries = await readJSON(summariesPath);
        const notifications = await readJSON(notificationsPath);
        const payments = await readJSON(paymentsPath);
        const procurement = await readJSON(procurementPath);

        const paymentMap = new Map(
            payments.map((p: any) => [p.notificationId, p])
        );

        const records = notifications.map((n: any) => {
            const payment = paymentMap.get(n.id);
            return {
                total: n.payload?.total || 0,
                status: payment?.status || "pending",
                paymentMethod: payment?.paymentMethod || null,
            };
        });

        const currentSnapshot = {
            totalRevenue: records
                .filter((r: any) => r.status === "paid")
                .reduce((s: number, r: any) => s + r.total, 0),
            totalTransactions: records.length,
            totalPaid: records.filter((r: any) => r.status === "paid").length,
            totalPending: records.filter((r: any) => r.status === "pending").length,
            totalRejected: records.filter((r: any) => r.status === "rejected").length,
            totalFree: records.filter((r: any) => r.status === "free").length,
            procurementTotal: procurement.reduce((s: number, p: any) => s + (p.totalCost || 0), 0),
            procurementApproved: procurement.filter((p: any) => p.status === "approved").length,
            procurementPending: procurement.filter((p: any) => p.status === "pending").length,
            procurementRejected: procurement.filter((p: any) => p.status === "rejected").length,
        };

        return NextResponse.json({ summaries, currentSnapshot });
    } catch (err) {
        return NextResponse.json(
            { ok: false, error: String(err) },
            { status: 500 }
        );
    }
}

// POST — submit a new financial summary to the manager
export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { title, notes, snapshot } = body;

        if (!title || !snapshot) {
            return NextResponse.json(
                { ok: false, error: "title and snapshot are required" },
                { status: 400 }
            );
        }

        const summaries = await readJSON(summariesPath);
        const newSummary = {
            id: Date.now(),
            title,
            notes: notes || "",
            snapshot,
            submittedAt: new Date().toISOString(),
        };

        summaries.push(newSummary);
        await writeJSON(summariesPath, summaries);

        return NextResponse.json({ ok: true, summary: newSummary });
    } catch (err) {
        return NextResponse.json(
            { ok: false, error: String(err) },
            { status: 500 }
        );
    }
}
