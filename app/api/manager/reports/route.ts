import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const dataDir = path.join(process.cwd(), "data");
const managerReportsPath = path.join(dataDir, "manager_reports.json");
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

// GET — return financial & performance overview for the manager
export async function GET() {
    try {
        const managerReports = await readJSON(managerReportsPath);
        const notifications = await readJSON(notificationsPath);
        const payments = await readJSON(paymentsPath);

        const paymentMap = new Map(
            payments.map((p: any) => [p.notificationId, p])
        );

        // Build enriched transaction records
        const records = notifications.map((n: any) => {
            const payment = paymentMap.get(n.id);
            return {
                id: n.id,
                customerName:
                    n.payload?.customerName ||
                    n.payload?.customer?.fullName ||
                    "Unknown",
                total: n.payload?.total || 0,
                timestamp:
                    n.payload?.timestamp || n.payload?.createdAt || "",
                status: payment?.status || "pending",
                paymentMethod: payment?.paymentMethod || null,
            };
        });

        // Aggregate financial summary
        const financialSummary = {
            totalRevenue: records
                .filter((r: any) => r.status === "paid")
                .reduce((s: number, r: any) => s + r.total, 0),
            totalTransactions: records.length,
            totalPaid: records.filter((r: any) => r.status === "paid").length,
            totalPending: records.filter((r: any) => r.status === "pending")
                .length,
            totalRejected: records.filter((r: any) => r.status === "rejected")
                .length,
            totalFree: records.filter((r: any) => r.status === "free").length,
            byCash: records.filter(
                (r: any) => r.paymentMethod === "cash"
            ).length,
            byMobile: records.filter(
                (r: any) => r.paymentMethod === "mobile_banking"
            ).length,
            byInsurance: records.filter(
                (r: any) => r.paymentMethod === "insurance"
            ).length,
            byFree: records.filter(
                (r: any) => r.paymentMethod === "free"
            ).length,
        };

        // Determine most popular tests across all notifications
        const testCounts: Record<string, { name: string; count: number }> = {};
        notifications.forEach((n: any) => {
            (n.payload?.tests || []).forEach((t: any) => {
                if (!testCounts[t.id]) {
                    testCounts[t.id] = { name: t.name, count: 0 };
                }
                testCounts[t.id].count++;
            });
        });

        const popularTests = Object.entries(testCounts)
            .map(([id, data]) => ({ id, ...data }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10);

        return NextResponse.json({
            financialSummary,
            managerReports,
            recentTransactions: records.slice(-10).reverse(),
            popularTests,
        });
    } catch (err) {
        return NextResponse.json(
            { ok: false, error: String(err) },
            { status: 500 }
        );
    }
}
