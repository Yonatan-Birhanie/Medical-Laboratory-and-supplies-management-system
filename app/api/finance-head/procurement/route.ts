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

// GET — return all procurement requests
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
