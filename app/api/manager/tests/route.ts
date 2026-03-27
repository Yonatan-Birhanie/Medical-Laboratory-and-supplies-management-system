import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const dataDir = path.join(process.cwd(), "data");
const testsPath = path.join(dataDir, "lab_tests.json");

type LabTest = { id: string; name: string; price: number; category: string };

async function readTests(): Promise<LabTest[]> {
    try {
        const raw = await fs.readFile(testsPath, "utf-8");
        return JSON.parse(raw) as LabTest[];
    } catch {
        return [];
    }
}

async function writeTests(data: LabTest[]) {
    await fs.mkdir(dataDir, { recursive: true });
    await fs.writeFile(testsPath, JSON.stringify(data, null, 2), "utf-8");
}

// GET — return all lab tests
export async function GET() {
    try {
        const tests = await readTests();
        return NextResponse.json(tests);
    } catch (err) {
        return NextResponse.json(
            { ok: false, error: String(err) },
            { status: 500 }
        );
    }
}

// POST — create a new lab test
export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { name, price, category } = body;

        if (!name || price == null || !category) {
            return NextResponse.json(
                { ok: false, error: "name, price, and category are required" },
                { status: 400 }
            );
        }

        const tests = await readTests();

        // Generate a slug-style id from the name
        const id =
            body.id ||
            name
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "_")
                .replace(/(^_|_$)/g, "") +
            "_" +
            Date.now();

        // Check for duplicate id
        if (tests.find((t) => t.id === id)) {
            return NextResponse.json(
                { ok: false, error: "A test with this ID already exists" },
                { status: 409 }
            );
        }

        const newTest: LabTest = { id, name, price: Number(price), category };
        tests.push(newTest);
        await writeTests(tests);

        return NextResponse.json({ ok: true, test: newTest });
    } catch (err) {
        return NextResponse.json(
            { ok: false, error: String(err) },
            { status: 500 }
        );
    }
}

// PUT — update an existing lab test (price, name, category)
export async function PUT(req: Request) {
    try {
        const body = await req.json();
        const { id, name, price, category } = body;

        if (!id) {
            return NextResponse.json(
                { ok: false, error: "id is required" },
                { status: 400 }
            );
        }

        const tests = await readTests();
        const idx = tests.findIndex((t) => t.id === id);

        if (idx < 0) {
            return NextResponse.json(
                { ok: false, error: "Test not found" },
                { status: 404 }
            );
        }

        if (name !== undefined) tests[idx].name = name;
        if (price !== undefined) tests[idx].price = Number(price);
        if (category !== undefined) tests[idx].category = category;

        await writeTests(tests);
        return NextResponse.json({ ok: true, test: tests[idx] });
    } catch (err) {
        return NextResponse.json(
            { ok: false, error: String(err) },
            { status: 500 }
        );
    }
}

// DELETE — remove a lab test
export async function DELETE(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get("id");

        if (!id) {
            return NextResponse.json(
                { ok: false, error: "id query param is required" },
                { status: 400 }
            );
        }

        const tests = await readTests();
        const filtered = tests.filter((t) => t.id !== id);

        if (filtered.length === tests.length) {
            return NextResponse.json(
                { ok: false, error: "Test not found" },
                { status: 404 }
            );
        }

        await writeTests(filtered);
        return NextResponse.json({ ok: true });
    } catch (err) {
        return NextResponse.json(
            { ok: false, error: String(err) },
            { status: 500 }
        );
    }
}
