import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const logsPath = path.join(process.cwd(), "data", "activity_logs.json");

async function readJSON(filePath: string) {
    try {
        const raw = await fs.readFile(filePath, "utf-8");
        return JSON.parse(raw);
    } catch {
        return [];
    }
}

// GET — return activity logs, supports ?limit= query
export async function GET(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const limit = parseInt(searchParams.get("limit") || "0", 10);

        const logs = await readJSON(logsPath);
        // Sort newest first
        logs.sort((a: any, b: any) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

        const result = limit > 0 ? logs.slice(0, limit) : logs;
        return NextResponse.json(result);
    } catch (err) {
        return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
    }
}
