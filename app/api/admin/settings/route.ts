import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const dataDir = path.join(process.cwd(), "data");
const settingsPath = path.join(dataDir, "system_settings.json");
const logsPath = path.join(dataDir, "activity_logs.json");

async function readJSON(filePath: string) {
    try {
        const raw = await fs.readFile(filePath, "utf-8");
        return JSON.parse(raw);
    } catch {
        return {};
    }
}

async function writeJSON(filePath: string, data: any) {
    await fs.mkdir(dataDir, { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
}

// GET — return current system settings
export async function GET() {
    try {
        const settings = await readJSON(settingsPath);
        return NextResponse.json(settings);
    } catch (err) {
        return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
    }
}

// PUT — update system settings
export async function PUT(req: Request) {
    try {
        const body = await req.json();
        const settings = await readJSON(settingsPath);
        const updated = { ...settings, ...body, updatedAt: new Date().toISOString() };
        await writeJSON(settingsPath, updated);

        // Log settings change
        const logs = await readJSON(logsPath);
        if (!Array.isArray(logs)) {
            await writeJSON(logsPath, []);
        }
        const logArr = Array.isArray(logs) ? logs : [];
        const changedKeys = Object.keys(body).filter((k) => body[k] !== settings[k]);
        logArr.push({
            id: `log_${Date.now()}`,
            action: "Settings Updated",
            performedBy: "System Admin",
            targetUser: null,
            details: `Updated: ${changedKeys.join(", ")}`,
            timestamp: new Date().toISOString(),
        });
        await writeJSON(logsPath, logArr);

        return NextResponse.json({ ok: true, settings: updated });
    } catch (err) {
        return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
    }
}
