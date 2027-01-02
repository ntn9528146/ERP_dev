import fs from "fs";
import path from "path";
import crypto from "crypto";

type InviteRecord = {
  token: string;
  code?: string;
  role?: string;
  schoolId?: string;
  schoolName?: string;
  staffId?: string;
  name?: string;
  email?: string;
  designation?: string;
  department?: string;
  used?: boolean;
  activated?: boolean;
  username?: string;
  passwordHash?: string;
  draft?: Record<string, unknown>;
  registeredAt?: string;
  activatedAt?: string;
};

function storeFilePath(): string {
  const p1 = path.join(process.cwd(), "src/data/staff-invite-store.json");
  if (fs.existsSync(p1)) return p1;
  const p2 = path.join(process.cwd(), "apps/web/src/data/staff-invite-store.json");
  if (fs.existsSync(p2)) return p2;
  return p1;
}

function readStore(): InviteRecord[] {
  try {
    const p = storeFilePath();
    if (!fs.existsSync(p)) return [];
    const parsed = JSON.parse(fs.readFileSync(p, "utf8") || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStore(list: InviteRecord[]): void {
  const p = storeFilePath();
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, JSON.stringify(list.slice(0, 1000), null, 2), "utf8");
}

function normCode(v: unknown): string {
  return String(v || "").trim().toUpperCase();
}

function hashPassword(pw: string): string {
  return crypto.createHash("sha256").update(pw).digest("hex");
}

export async function GET(req: Request) {
  const url = new URL(req.url);
  const code = normCode(url.searchParams.get("token") || url.searchParams.get("code"));
  const list = readStore();

  if (!code) {
    return Response.json({ ok: true, count: list.length });
  }

  const record = list.find((x) => normCode(x.token || x.code) === code);
  if (!record) {
    return Response.json({ ok: false, error: "Token not found." }, { status: 404 });
  }

  return Response.json({
    ok: true,
    invite: {
      token: code,
      role: record.role || "TEACHER",
      schoolId: record.schoolId || "jai-arihant-haldwani",
      schoolName: record.schoolName || "Jai Arihant International School, Haldwani",
      staffId: record.staffId || "",
      name: record.name || "",
      email: record.email || "",
      designation: record.designation || "",
      department: record.department || "",
      username: record.username || "",
      activated: Boolean(record.activated),
      draft: record.draft || {},
    },
  });
}

export async function POST(req: Request) {
  let body: any = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }

  const action = String(body?.action || "").trim().toUpperCase();
  const list = readStore();

  // 1. Credentials login against activated staff records (runs before secret token guard)
  if (action === "LOGIN_CREDENTIALS") {
    const id = String(body?.identifier || body?.username || body?.email || "").trim().toLowerCase();
    const pw = String(body?.password || "");
    if (!id || !pw) {
      return Response.json(
        { ok: false, error: "Username/email and password are required." },
        { status: 400 }
      );
    }
    const pwHash = hashPassword(pw);
    const hit = list.find(
      (x) =>
        x.activated &&
        x.passwordHash === pwHash &&
        [x.username, x.email, (x.draft as any)?.username, (x.draft as any)?.email]
          .filter(Boolean)
          .some((v) => String(v).trim().toLowerCase() === id)
    );
    if (!hit) {
      return Response.json(
        { ok: false, error: "Invalid login credentials. Please check your ID and password." },
        { status: 401 }
      );
    }
    return Response.json({
      ok: true,
      user: {
        username: hit.username || id,
        name: hit.name || (hit.draft as any)?.name || hit.username || id,
        email: hit.email || (hit.draft as any)?.email || "",
        role: hit.role || "TEACHER",
        designation: hit.designation || (hit.draft as any)?.designation || "Teacher / Faculty",
        department: hit.department || (hit.draft as any)?.department || "Computer Science & AI",
        schoolId: hit.schoolId || "jai-arihant-haldwani",
        schoolName: hit.schoolName || "Jai Arihant International School, Haldwani",
        staffId: hit.staffId || "",
        draft: hit.draft || {},
        token: hit.token || hit.code || "",
        // DG_RETURN_DRAFT_V181
      },
    });
  }

  // 2. Register invite from onboarding
  if (action === "REGISTER_INVITE" || (body?.invite && typeof body.invite === "object")) {
    const code = normCode(body?.invite?.token || body?.invite?.code || body?.token || body?.code);
    if (!code) {
      return Response.json({ ok: false, error: "Token code is required." }, { status: 400 });
    }
    const existing = list.find((x) => normCode(x.token || x.code) === code);
    const merged: InviteRecord = {
      ...(existing || {}),
      ...(body.invite || {}),
      token: code,
      code,
      registeredAt: existing?.registeredAt || new Date().toISOString(),
    };
    const filtered = list.filter((x) => normCode(x.token || x.code) !== code);
    filtered.unshift(merged);
    writeStore(filtered);
    return Response.json({ ok: true, registered: true, token: code, invite: merged });
  }

  // 3. Token-guarded actions
  const code = normCode(body?.token || body?.code);
  if (!code) {
    return Response.json({ ok: false, error: "Secret token is required." }, { status: 400 });
  }

  const idx = list.findIndex((x) => normCode(x.token || x.code) === code);
  const record = idx >= 0 ? list[idx] : null;

  if (action === "VERIFY_TOKEN") {
    if (!record && !/^DG-[A-Z0-9]+-[A-Z0-9]+-[A-Z0-9]+$/.test(code)) {
      return Response.json({ ok: false, error: "Unrecognized Security Token." }, { status: 404 });
    }
    const inv = record || {
      token: code,
      role: "TEACHER",
      schoolId: "jai-arihant-haldwani",
      schoolName: "Jai Arihant International School, Haldwani",
      activated: false,
    };
    return Response.json({
      ok: true,
      requiresCredentialSetup: !Boolean(inv.activated && inv.username && inv.passwordHash),
      invite: {
        token: code,
        role: inv.role || "TEACHER",
        schoolId: inv.schoolId || "jai-arihant-haldwani",
        schoolName: inv.schoolName || "Jai Arihant International School, Haldwani",
        staffId: inv.staffId || "",
        name: inv.name || "",
        email: inv.email || "",
        designation: inv.designation || "",
        department: inv.department || "",
        username: inv.username || "",
        draft: inv.draft || {},
      },
    });
  }

  if (action === "ACTIVATE_CREDENTIALS") {
    const username = String(body?.username || "").trim();
    const password = String(body?.password || "");
    if (username.length < 3 || password.trim().length < 6) {
      return Response.json(
        { ok: false, error: "Username (min 3 chars) and password (min 6 chars) are mandatory." },
        { status: 400 }
      );
    }

    const updated: InviteRecord = {
      ...(record || {
        token: code,
        code,
        role: "TEACHER",
        schoolId: "jai-arihant-haldwani",
        schoolName: "Jai Arihant International School, Haldwani",
      }),
      token: code,
      code,
      username,
      passwordHash: hashPassword(password),
      activated: true,
      used: true,
      activatedAt: new Date().toISOString(),
      draft: {
        ...((record?.draft as Record<string, unknown>) || {}),
        ...(body?.profile && typeof body.profile === "object" ? body.profile : {}),
        username,
      },
    };

    const nextList = list.filter((x) => normCode(x.token || x.code) !== code);
    nextList.unshift(updated);
    writeStore(nextList);

    return Response.json({
      ok: true,
      activated: true,
      user: {
        username: updated.username,
        name: updated.name || (updated.draft as any)?.name || updated.username,
        email: updated.email || (updated.draft as any)?.email || "",
        role: updated.role || "TEACHER",
        designation: updated.designation || (updated.draft as any)?.designation || "Teacher / Faculty",
        department: updated.department || (updated.draft as any)?.department || "Computer Science & AI",
        schoolId: updated.schoolId || "jai-arihant-haldwani",
        schoolName: updated.schoolName || "Jai Arihant International School, Haldwani",
        staffId: updated.staffId || "",
      },
    });
  }

  return Response.json({ ok: false, error: "Unsupported token action." }, { status: 400 });
}
