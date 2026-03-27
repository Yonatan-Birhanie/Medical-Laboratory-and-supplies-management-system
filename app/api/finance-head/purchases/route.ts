import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const dataDir = path.join(process.cwd(), "data");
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

// GET — return all purchase requests (procurement items that can be approved/rejected)
export async function GET() {
    try {
        const data = await readJSON(procurementPath);
        return NextResponse.json(data);
    } catch (err) {
        return NextResponse.json(
            { ok: false, error: String(err) },
            { status: 500 }
        );
    }
}

// PUT — approve or reject a purchase request
export async function PUT(req: Request) {
    try {
        const body = await req.json();
        const { id, action, rejectionReason } = body;

        if (!id || !action || !["approved", "rejected"].includes(action)) {
            return NextResponse.json(
                { ok: false, error: "id and action (approved|rejected) are required" },
                { status: 400 }
            );
        }

        const data = await readJSON(procurementPath);
        const idx = data.findIndex((item: any) => item.id === id);

        if (idx < 0) {
            return NextResponse.json(
                { ok: false, error: "Purchase request not found" },
                { status: 404 }
            );
        }

        data[idx].status = action;
        if (action === "approved") {
            data[idx].approvedAt = new Date().toISOString();
            delete data[idx].rejectedAt;
            delete data[idx].rejectionReason;
        } else {
            data[idx].rejectedAt = new Date().toISOString();
            data[idx].rejectionReason = rejectionReason || "No reason provided";
            delete data[idx].approvedAt;
        }

        await writeJSON(procurementPath, data);
        return NextResponse.json({ ok: true, item: data[idx] });
    } catch (err) {
        return NextResponse.json(
            { ok: false, error: String(err) },
            { status: 500 }
        );
    }
}
