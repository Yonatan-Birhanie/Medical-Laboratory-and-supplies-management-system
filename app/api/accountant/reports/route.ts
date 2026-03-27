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

export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const period = searchParams.get("period") || "daily";

        const notifications = await readJSON(notificationsPath);
        const payments = await readJSON(paymentsPath);
        const paymentMap = new Map(payments.map((p: any) => [p.notificationId, p]));

        // Build enriched records
        const records = notifications.map((n: any) => {
            const payment = paymentMap.get(n.id);
            const timestamp = n.payload?.timestamp || n.payload?.createdAt || "";
            return {
                id: n.id,
                customerName:
                    n.payload?.customerName ||
                    n.payload?.customer?.fullName ||
                    "Unknown",
                total: n.payload?.total || 0,
                timestamp,
                status: payment?.status || "pending",
                paymentMethod: payment?.paymentMethod || null,
                verifiedAt: payment?.verifiedAt || null,
            };
        });

        // Group by period
        const grouped: Record<
            string,
            {
                date: string;
                totalRevenue: number;
                totalTransactions: number;
                paid: number;
                pending: number;
                rejected: number;
                free: number;
                byCash: number;
                byMobile: number;
                byInsurance: number;
                byFree: number;
            }
        > = {};

        records.forEach((r: any) => {
            let key = "unknown";
            if (r.timestamp) {
                const d = new Date(r.timestamp);
                if (period === "monthly") {
                    key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
                } else {
                    key = d.toISOString().split("T")[0];
                }
            }

            if (!grouped[key]) {
                grouped[key] = {
                    date: key,
                    totalRevenue: 0,
                    totalTransactions: 0,
                    paid: 0,
                    pending: 0,
                    rejected: 0,
                    free: 0,
                    byCash: 0,
                    byMobile: 0,
                    byInsurance: 0,
                    byFree: 0,
                };
            }

            const g = grouped[key];
            g.totalTransactions++;

            if (r.status === "paid") {
                g.paid++;
                g.totalRevenue += r.total;
            } else if (r.status === "rejected") {
                g.rejected++;
            } else if (r.status === "free") {
                g.free++;
            } else {
                g.pending++;
            }

            if (r.paymentMethod === "cash") g.byCash++;
            else if (r.paymentMethod === "mobile_banking") g.byMobile++;
            else if (r.paymentMethod === "insurance") g.byInsurance++;
            else if (r.paymentMethod === "free") g.byFree++;
        });

        const report = Object.values(grouped).sort((a, b) =>
            b.date.localeCompare(a.date)
        );

        // Summary totals
        const summary = {
            totalRevenue: records
                .filter((r: any) => r.status === "paid")
                .reduce((s: number, r: any) => s + r.total, 0),
            totalTransactions: records.length,
            totalPaid: records.filter((r: any) => r.status === "paid").length,
            totalPending: records.filter((r: any) => r.status === "pending").length,
            totalRejected: records.filter((r: any) => r.status === "rejected").length,
            totalFree: records.filter((r: any) => r.status === "free").length,
            byCash: records.filter((r: any) => r.paymentMethod === "cash").length,
            byMobile: records.filter(
                (r: any) => r.paymentMethod === "mobile_banking"
            ).length,
            byInsurance: records.filter(
                (r: any) => r.paymentMethod === "insurance"
            ).length,
            byFree: records.filter((r: any) => r.paymentMethod === "free").length,
        };

        return NextResponse.json({ period, summary, report });
    } catch (err) {
        return NextResponse.json(
            { ok: false, error: String(err) },
            { status: 500 }
        );
    }
}
