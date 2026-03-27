import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const dataDir = path.join(process.cwd(), "data");
const filePath = path.join(dataDir, "manager_reports.json");

async function readReports() {
    try {
        const raw = await fs.readFile(filePath, "utf-8");
        return JSON.parse(raw) as any[];
    } catch {
        return [];
    }
}

async function writeReports(data: any[]) {
    await fs.mkdir(dataDir, { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
}

// GET — return all submitted reports for the manager
export async function GET() {
    try {
        const reports = await readReports();
        return NextResponse.json(reports);
    } catch (err) {
        return NextResponse.json(
            { ok: false, error: String(err) },
            { status: 500 }
        );
    }
}

// POST — accountant submits a report to the manager
export async function POST(req: Request) {
    try {
        const body = await req.json();
        const reports = await readReports();

        const report = {
            id: Date.now(),
            submittedAt: new Date().toISOString(),
            period: body.period,
            summary: body.summary,
            reportRows: body.reportRows,
        };

        reports.push(report);
        await writeReports(reports);

        return NextResponse.json({ ok: true, report });
    } catch (err) {
        return NextResponse.json(
            { ok: false, error: String(err) },
            { status: 500 }
        );
    }
}
