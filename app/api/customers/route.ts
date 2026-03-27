import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const dataDir = path.join(process.cwd(), "data");
const filePath = path.join(dataDir, "customers.json");

async function readCustomers() {
  try {
    const raw = await fs.readFile(filePath, "utf-8");
    return JSON.parse(raw) as any[];
  } catch (e) {
    return [];
  }
}

async function writeCustomers(list: any[]) {
  await fs.mkdir(dataDir, { recursive: true });
  await fs.writeFile(filePath, JSON.stringify(list, null, 2), "utf-8");
}

export async function GET() {
  try {
    const customers = await readCustomers();
    return NextResponse.json(customers);
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: String(err) },
      { status: 500 },
    );
  }
}

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const customers = await readCustomers();
    const id = Date.now().toString();
    const created = { id, createdAt: new Date().toISOString(), ...body };
    customers.push(created);
    await writeCustomers(customers);
    return NextResponse.json({ ok: true, customer: created });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: String(err) },
      { status: 500 },
    );
  }
}

export async function PUT(req: Request) {
  try {
    const { id, data } = await req.json();
    if (!id)
      return NextResponse.json(
        { ok: false, error: "missing id" },
        { status: 400 },
      );
    const customers = await readCustomers();
    const idx = customers.findIndex((c) => c.id === id);
    if (idx === -1)
      return NextResponse.json(
        { ok: false, error: "not found" },
        { status: 404 },
      );
    customers[idx] = { ...customers[idx], ...data };
    await writeCustomers(customers);
    return NextResponse.json({ ok: true, customer: customers[idx] });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: String(err) },
      { status: 500 },
    );
  }
}

export async function DELETE(req: Request) {
  try {
    const { id } = await req.json();
    if (!id)
      return NextResponse.json(
        { ok: false, error: "missing id" },
        { status: 400 },
      );
    const customers = await readCustomers();
    const next = customers.filter((c) => c.id !== id);
    await writeCustomers(next);
    return NextResponse.json({ ok: true });
  } catch (err) {
    return NextResponse.json(
      { ok: false, error: String(err) },
      { status: 500 },
    );
  }
}
