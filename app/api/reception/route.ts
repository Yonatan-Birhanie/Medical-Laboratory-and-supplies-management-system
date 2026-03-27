import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const dataDir = path.join(process.cwd(), "data");
    const filePath = path.join(dataDir, "accountant_notifications.json");

    await fs.mkdir(dataDir, { recursive: true });

    let current: any[] = [];
    try {
      const raw = await fs.readFile(filePath, "utf-8");
      current = JSON.parse(raw);
    } catch (e) {
      current = [];
    }

    current.push({ id: Date.now(), payload: body });
    await fs.writeFile(filePath, JSON.stringify(current, null, 2), "utf-8");

    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: String(err) },
      { status: 500 },
    );
  }
}
