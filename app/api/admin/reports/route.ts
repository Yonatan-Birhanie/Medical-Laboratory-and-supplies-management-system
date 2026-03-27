import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const dataDir = path.join(process.cwd(), "data");

async function readJSON(filePath: string) {
    try {
        const raw = await fs.readFile(filePath, "utf-8");
        return JSON.parse(raw);
    } catch {
        return [];
    }
}

// GET — generate system-wide operational report
export async function GET() {
    try {
        const [customers, payments, users, logs, labTests] = await Promise.all([
            readJSON(path.join(dataDir, "customers.json")),
            readJSON(path.join(dataDir, "payments.json")),
            readJSON(path.join(dataDir, "users.json")),
            readJSON(path.join(dataDir, "activity_logs.json")),
            readJSON(path.join(dataDir, "lab_tests.json")),
        ]);

        // Customer stats
        const totalCustomers = Array.isArray(customers) ? customers.length : 0;
        const totalRevenue = Array.isArray(customers)
            ? customers.reduce((sum: number, c: any) => sum + (c.total || 0), 0)
            : 0;

        // Payment stats
        const payArr = Array.isArray(payments) ? payments : [];
        const totalPayments = payArr.length;
        const paidCount = payArr.filter((p: any) => p.status === "paid").length;
        const pendingCount = payArr.filter((p: any) => p.status === "pending").length;
        const rejectedCount = payArr.filter((p: any) => p.status === "rejected").length;
        const freeCount = payArr.filter((p: any) => p.status === "free").length;

        const byCash = payArr.filter((p: any) => p.paymentMethod === "cash").length;
        const byMobile = payArr.filter((p: any) => p.paymentMethod === "mobile_banking").length;
        const byInsurance = payArr.filter((p: any) => p.paymentMethod === "insurance").length;
        const byFree = payArr.filter((p: any) => p.paymentMethod === "free").length;

        // User stats
        const userArr = Array.isArray(users) ? users : [];
        const totalUsers = userArr.length;
        const activeUsers = userArr.filter((u: any) => u.status === "active").length;
        const inactiveUsers = userArr.filter((u: any) => u.status === "inactive").length;

        const roleBreakdown: Record<string, number> = {};
        userArr.forEach((u: any) => {
            roleBreakdown[u.role] = (roleBreakdown[u.role] || 0) + 1;
        });

        // Log stats
        const logArr = Array.isArray(logs) ? logs : [];
        const totalLogs = logArr.length;
        const actionBreakdown: Record<string, number> = {};
        logArr.forEach((l: any) => {
            actionBreakdown[l.action] = (actionBreakdown[l.action] || 0) + 1;
        });

        // Test stats
        const testArr = Array.isArray(labTests) ? labTests : [];
        const totalTestTypes = testArr.length;

        // Tests ordered by customers
        const testCounts: Record<string, number> = {};
        if (Array.isArray(customers)) {
            customers.forEach((c: any) => {
                if (Array.isArray(c.tests)) {
                    c.tests.forEach((t: any) => {
                        testCounts[t.name] = (testCounts[t.name] || 0) + 1;
                    });
                }
            });
        }
        const popularTests = Object.entries(testCounts)
            .map(([name, count]) => ({ name, count }))
            .sort((a, b) => b.count - a.count)
            .slice(0, 10);

        return NextResponse.json({
            generatedAt: new Date().toISOString(),
            customers: {
                total: totalCustomers,
                totalRevenue: Math.round(totalRevenue * 100) / 100,
            },
            payments: {
                total: totalPayments,
                paid: paidCount,
                pending: pendingCount,
                rejected: rejectedCount,
                free: freeCount,
                byCash,
                byMobile,
                byInsurance,
                byFree,
            },
            users: {
                total: totalUsers,
                active: activeUsers,
                inactive: inactiveUsers,
                roleBreakdown,
            },
            activity: {
                totalLogs,
                actionBreakdown,
            },
            tests: {
                totalTypes: totalTestTypes,
                popularTests,
            },
        });
    } catch (err) {
        return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
    }
}
