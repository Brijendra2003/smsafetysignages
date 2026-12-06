import { NextResponse, type NextRequest } from "next/server";
import { getAdmin } from "@/lib/auth";
import { getLeadsForExport } from "@/lib/data/admin";
import { formatDateTime } from "@/lib/utils";

/** Quotes a CSV cell and neutralises spreadsheet formula injection. */
function cell(value: unknown) {
  let s = value === null || value === undefined ? "" : String(value);
  if (/^[=+\-@]/.test(s)) s = `'${s}`;
  return `"${s.replace(/"/g, '""')}"`;
}

export async function GET(request: NextRequest) {
  const admin = await getAdmin();
  if (!admin) return NextResponse.json({ error: "Unauthorized" }, { status: 401 });

  const p = request.nextUrl.searchParams;
  const leads = await getLeadsForExport({ q: p.get("q") ?? "", status: p.get("status") ?? "", source: p.get("source") ?? "" });

  const header = ["Date", "Name", "Phone", "Email", "Company", "City", "Subject", "Message", "Items", "Source", "Status", "Notes"];
  const rows = leads.map((l) =>
    [
      formatDateTime(l.created_at),
      l.name,
      l.phone,
      l.email,
      l.company,
      l.city,
      l.subject,
      l.message,
      (l.items ?? []).map((i) => `${i.name} x${i.quantity}`).join("; "),
      l.source,
      l.status,
      l.notes,
    ]
      .map(cell)
      .join(","),
  );
  const csv = "﻿" + [header.map(cell).join(","), ...rows].join("\r\n");
  const date = new Date().toISOString().slice(0, 10);

  return new NextResponse(csv, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": `attachment; filename="sm-leads-${date}.csv"`,
      "Cache-Control": "no-store",
    },
  });
}
