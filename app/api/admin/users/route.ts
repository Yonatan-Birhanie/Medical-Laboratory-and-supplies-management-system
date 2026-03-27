import { NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

const dataDir = path.join(process.cwd(), "data");
const usersPath = path.join(dataDir, "users.json");
const logsPath = path.join(dataDir, "activity_logs.json");

async function readJSON(filePath: string) {
    try {
        const raw = await fs.readFile(filePath, "utf-8");
        return JSON.parse(raw);
    } catch {
        return [];
    }
}

async function writeJSON(filePath: string, data: any) {
    await fs.mkdir(dataDir, { recursive: true });
    await fs.writeFile(filePath, JSON.stringify(data, null, 2), "utf-8");
}

async function appendLog(action: string, performedBy: string, targetUser: string | null, details: string) {
    const logs = await readJSON(logsPath);
    logs.push({
        id: `log_${Date.now()}`,
        action,
        performedBy,
        targetUser,
        details,
        timestamp: new Date().toISOString(),
    });
    await writeJSON(logsPath, logs);
}

// GET — return all users
export async function GET() {
    try {
        const users = await readJSON(usersPath);
        return NextResponse.json(users);
    } catch (err) {
        return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
    }
}

// POST — create a new user
export async function POST(req: Request) {
    try {
        const body = await req.json();
        const { fullName, email, phone, role } = body;

        if (!fullName || !email || !role) {
            return NextResponse.json(
                { ok: false, error: "fullName, email, and role are required" },
                { status: 400 }
            );
        }

        const users = await readJSON(usersPath);
        const newUser = {
            id: `usr_${Date.now()}`,
            fullName,
            email,
            phone: phone || "",
            role,
            status: "active",
            createdAt: new Date().toISOString(),
            lastLogin: null,
        };

        users.push(newUser);
        await writeJSON(usersPath, users);
        await appendLog("User Created", "System Admin", fullName, `Created new ${role} account`);

        return NextResponse.json({ ok: true, user: newUser });
    } catch (err) {
        return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
    }
}

// PUT — update user details
export async function PUT(req: Request) {
    try {
        const body = await req.json();
        const { id, ...updates } = body;

        if (!id) {
            return NextResponse.json({ ok: false, error: "id is required" }, { status: 400 });
        }

        const users = await readJSON(usersPath);
        const idx = users.findIndex((u: any) => u.id === id);

        if (idx < 0) {
            return NextResponse.json({ ok: false, error: "User not found" }, { status: 404 });
        }

        const oldUser = { ...users[idx] };
        users[idx] = { ...users[idx], ...updates };
        await writeJSON(usersPath, users);

        // Log specific changes
        const changes: string[] = [];
        if (updates.role && updates.role !== oldUser.role) {
            changes.push(`Role changed from ${oldUser.role} to ${updates.role}`);
        }
        if (updates.status && updates.status !== oldUser.status) {
            changes.push(`Status changed from ${oldUser.status} to ${updates.status}`);
        }
        if (updates.fullName && updates.fullName !== oldUser.fullName) {
            changes.push(`Name updated`);
        }
        if (updates.email && updates.email !== oldUser.email) {
            changes.push(`Email updated`);
        }

        const action = updates.status === "inactive" ? "User Deactivated"
            : updates.status === "active" && oldUser.status === "inactive" ? "User Activated"
                : updates.role && updates.role !== oldUser.role ? "Role Changed"
                    : "User Updated";

        await appendLog(action, "System Admin", oldUser.fullName, changes.join("; ") || "Account details updated");

        return NextResponse.json({ ok: true, user: users[idx] });
    } catch (err) {
        return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
    }
}

// DELETE — delete a user
export async function DELETE(req: Request) {
    try {
        const { searchParams } = new URL(req.url);
        const id = searchParams.get("id");

        if (!id) {
            return NextResponse.json({ ok: false, error: "id query param is required" }, { status: 400 });
        }

        const users = await readJSON(usersPath);
        const idx = users.findIndex((u: any) => u.id === id);

        if (idx < 0) {
            return NextResponse.json({ ok: false, error: "User not found" }, { status: 404 });
        }

        const deleted = users.splice(idx, 1)[0];
        await writeJSON(usersPath, users);
        await appendLog("User Deleted", "System Admin", deleted.fullName, `Permanently deleted ${deleted.role} account`);

        return NextResponse.json({ ok: true });
    } catch (err) {
        return NextResponse.json({ ok: false, error: String(err) }, { status: 500 });
    }
}
