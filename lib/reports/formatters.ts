import type {
  ExtendedData,
  ReportItem,
  TaxonReportItem,
  LaajaOsastoItem,
  SenderListItem,
  ReferenceListItem,
} from "./types";

// ── Layout constants ──────────────────────────────────────────────────────────
const W = 64;
const LINE = "─".repeat(W);
const DOUBLE_LINE = "═".repeat(W);
const SECTION_DOT = "·".repeat(30);

function v(val: string | null | undefined): string {
  return val || "—";
}

function pad(label: string, width = 24): string {
  return (label + ":").padEnd(width);
}

/** Render a single key-value field line. Returns empty string if value is falsy. */
function field(label: string, value: string | null | undefined, indent = 1): string {
  if (!value) return "";
  const prefix = "  ".repeat(indent);
  return `${prefix}${pad(label)} ${value}`;
}

// ── Header ────────────────────────────────────────────────────────────────────

export function formatHeader(
  title: string,
  filters?: Record<string, string | boolean | undefined>
): string {
  const date = new Date().toLocaleDateString("fi-FI");
  const lines: string[] = [
    DOUBLE_LINE,
    `  ${title}`,
    `  ${date}`,
    DOUBLE_LINE,
  ];

  if (filters) {
    const entries = Object.entries(filters).filter(([, val]) => val && typeof val === "string");
    if (entries.length > 0) {
      lines.push("");
      lines.push("  Search criteria:");
      for (const [key, val] of entries) {
        lines.push(`    ${key}: ${val}`);
      }
    }
  }

  return lines.join("\n") + "\n";
}

// ── Extended data ─────────────────────────────────────────────────────────────

export function formatExtendedData(ext: ExtendedData | null | undefined): string {
  if (!ext) return "";
  const sections: string[] = [];

  // Basic extended info
  const basicLines = [
    field("Saapumispvm", ext.saapumispvm, 2),
    field("Millaisena saatu", ext.millaisena_saatu, 2),
    field("Lisätiedot", ext.lisatiedot, 2),
    field("Lähettäjä", ext.lahettaja_nimi
      ? `${ext.lahettaja_nimi}${ext.lahettaja_tunnus ? ` (${ext.lahettaja_tunnus})` : ""}`
      : null, 2),
    field("Erikoiskokoelma", ext.erikoiskokoelma, 2),
    field("Materiaalin arvo", ext.materiaalin_arvo, 2),
    field("Lisäyshistoria", ext.lisayshistoria, 2),
    field("Hankintahistoria", ext.hankintahistoria, 2),
    field("Kasvin huomautuksia", ext.kasvin_huomautuksia, 2),
    field("Rauhoitus", ext.rauhoitus, 2),
  ].filter(Boolean);

  if (basicLines.length > 0) {
    sections.push(`    Lisätiedot / Extended Information\n    ${SECTION_DOT}\n${basicLines.join("\n")}`);
  }

  // Agreements
  if (ext.sopimukset?.length) {
    const lines = ext.sopimukset.map((s) => `      • ${s}`);
    sections.push(`    Sopimukset / Agreements\n    ${SECTION_DOT}\n${lines.join("\n")}`);
  }

  // Departments & placements
  if (ext.departments?.length) {
    const deptLines: string[] = [];
    for (const dept of ext.departments) {
      deptLines.push(`    ┌─ ${v(dept.name)}`);
      if (dept.notes) deptLines.push(`    │  Huomautuksia: ${dept.notes}`);
      if (dept.placements) {
        for (let i = 0; i < dept.placements.length; i++) {
          const p = dept.placements[i];
          const isLast = i === dept.placements.length - 1;
          const branch = isLast ? "└" : "├";
          deptLines.push(`    │  ${branch}─ ${v(p.name)}`);
          const sub = isLast ? " " : "│";
          if (p.status) deptLines.push(`    │  ${sub}  Status: ${p.status}`);
          if (p.coordinates) deptLines.push(`    │  ${sub}  Koordinaatit: ${p.coordinates}`);
          if (p.date) deptLines.push(`    │  ${sub}  Sijoituspvm: ${p.date}`);
          if (p.notes) deptLines.push(`    │  ${sub}  Huomautuksia: ${p.notes}`);
          if (p.inspections?.length) {
            deptLines.push(`    │  ${sub}  Tarkastukset:`);
            for (const insp of p.inspections) {
              let line = `    │  ${sub}    • ${v(insp.date)}`;
              if (insp.living) line += ` — Eläviä: ${insp.living}`;
              if (insp.inspector) line += ` — ${insp.inspector}`;
              deptLines.push(line);
              if (insp.notes) deptLines.push(`    │  ${sub}      ${insp.notes}`);
              if (insp.plant_notes) deptLines.push(`    │  ${sub}      Kasvi: ${insp.plant_notes}`);
            }
          }
        }
      }
      deptLines.push("    └─");
    }
    sections.push(`    Osastot & Sijoituspaikat / Departments\n    ${SECTION_DOT}\n${deptLines.join("\n")}`);
  }

  // Origin
  if (ext.origin?.length) {
    const originLines: string[] = [];
    for (const o of ext.origin) {
      const oLines = [
        field("Alkuperätyyppi", o.alkuperatyyppi, 3),
        field("Maa", o.maa
          ? `${o.maa}${o.maan_ISOkoodi ? ` (${o.maan_ISOkoodi})` : ""}`
          : o.maan_ISOkoodi, 3),
        field("Alue", o.alue, 3),
        field("Ala-alue", o.ala_alue, 3),
        field("Kunta", o.kunta, 3),
        field("Kylä", o.kyla, 3),
        field("Kasvupaikka", o.kasvupaikka, 3),
        field("Korkeus", o.korkeus, 3),
        field("Grid 27E", o.grid_27_E, 3),
        field("Latitude", o.latitude, 3),
        field("Longitude", o.longitude, 3),
        field("Keräjä", o.keraaja, 3),
        field("Keräyspvm", o.kerayspvm, 3),
        field("Keräysnumero", o.keraysnumero, 3),
        field("Keräysretki", o.keraysretki, 3),
        field("Muita tietoja", o.muita_keraystietoja, 3),
      ].filter(Boolean);
      originLines.push(...oLines);
      originLines.push("");
    }
    sections.push(`    Alkuperätiedot / Origin\n    ${SECTION_DOT}\n${originLines.join("\n")}`);
  }

  // Seeds
  if (ext.seeds?.length) {
    const seedLines: string[] = [];
    for (const s of ext.seeds) {
      seedLines.push(
        ...[
          field("Siemenpankki", s.bank, 3),
          field("Siemeniä jäljellä", s.left, 3),
          field("Varastointitapa", s.storage_method, 3),
          field("Huomautuksia", s.notes, 3),
        ].filter(Boolean)
      );
    }
    sections.push(`    Siementiedot / Seeds\n    ${SECTION_DOT}\n${seedLines.join("\n")}`);
  }

  // Actions
  if (ext.actions?.length) {
    const actionLines: string[] = [];
    for (const a of ext.actions) {
      let line = `      • ${v(a.date)}`;
      if (a.action) line += ` — ${a.action}`;
      if (a.maker) line += ` (${a.maker})`;
      actionLines.push(line);
      if (a.notes) actionLines.push(`        ${a.notes}`);
    }
    sections.push(`    Toimenpiteet / Actions\n    ${SECTION_DOT}\n${actionLines.join("\n")}`);
  }

  // Cultivation purposes
  if (ext.cultivation_purposes?.length) {
    const cpLines = ext.cultivation_purposes.map((cp) => `      • ${cp}`);
    sections.push(`    Viljelyn tarkoitukset / Cultivation Purposes\n    ${SECTION_DOT}\n${cpLines.join("\n")}`);
  }

  // Samples
  if (ext.samples?.length) {
    const sampleLines = ext.samples.map(
      (s) => `      • Tyyppi: ${v(s.type)}, Sijainti: ${v(s.location)}`
    );
    sections.push(`    Näytetiedot / Samples\n    ${SECTION_DOT}\n${sampleLines.join("\n")}`);
  }

  // Determinations
  if (ext.determinations?.length) {
    const detLines: string[] = [];
    for (const d of ext.determinations) {
      let line = `      • ${v(d.date)}`;
      if (d.by) line += ` — ${d.by}`;
      detLines.push(line);
      if (d.level) detLines.push(`        Taso: ${d.level}`);
      if (d.old_taxon || d.new_taxon) detLines.push(`        ${v(d.old_taxon)} → ${v(d.new_taxon)}`);
      if (d.notes) detLines.push(`        ${d.notes}`);
    }
    sections.push(`    Määritysmerkinnät / Determinations\n    ${SECTION_DOT}\n${detLines.join("\n")}`);
  }

  return sections.length > 0 ? "\n" + sections.join("\n\n") + "\n" : "";
}

// ── Standard report (ReportItem[]) ────────────────────────────────────────────

export function formatStandardReport(
  title: string,
  items: ReportItem[],
  filters?: Record<string, string | boolean | undefined>
): string {
  const lines: string[] = [formatHeader(title, filters)];

  lines.push(`\n  Tuloksia: ${items.length}\n`);

  if (items.length === 0) {
    lines.push("  Ei tuloksia / No results found.\n");
    return lines.join("\n");
  }

  for (let i = 0; i < items.length; i++) {
    const item = items[i];
    lines.push(LINE);
    lines.push(` ${i + 1}. ${v(item.tieteellinen_nimi)}`);
    lines.push(`    Heimo:            ${v(item.heimo)}`);
    lines.push(`    Hankintanumero:   ${v(item.hankintanumero)}`);
    if (item.hankintanimi) {
      lines.push(`    Hankintanimi:     ${item.hankintanimi}`);
    }
    if (item.erikoiskokoelma) {
      lines.push(`    Erikoiskokoelma:  ${item.erikoiskokoelma}`);
    }
    if (item.status) {
      lines.push(`    Status:           ${item.status}`);
    }

    // Locations
    if (item.locations?.length) {
      const locParts: string[] = [];
      for (const loc of item.locations) {
        const entries = Object.entries(loc);
        locParts.push(entries.map(([k, val]) => `${k}: ${val}`).join(", "));
      }
      lines.push(`    Sijainti:         ${locParts.join(" | ")}`);
    }

    // Extended data
    if (item.extended_data) {
      lines.push(formatExtendedData(item.extended_data));
    }

    lines.push("");
  }

  lines.push(LINE);
  return lines.join("\n");
}

// ── Laaja osasto (department-grouped) ─────────────────────────────────────────

export function formatLaajaOsastoReport(
  title: string,
  items: LaajaOsastoItem[],
  filters?: Record<string, string | boolean | undefined>
): string {
  const lines: string[] = [formatHeader(title, filters)];

  lines.push(`\n  Tuloksia: ${items.length}\n`);

  if (items.length === 0) {
    lines.push("  Ei tuloksia / No results found.\n");
    return lines.join("\n");
  }

  // Group by department
  const grouped = new Map<string, LaajaOsastoItem[]>();
  for (const item of items) {
    const dept = item.department || "—";
    if (!grouped.has(dept)) grouped.set(dept, []);
    grouped.get(dept)!.push(item);
  }

  let idx = 1;
  for (const [dept, deptItems] of grouped) {
    lines.push(DOUBLE_LINE);
    lines.push(`  OSASTO: ${dept}  (${deptItems.length} kpl)`);
    lines.push(DOUBLE_LINE);

    for (const item of deptItems) {
      lines.push(LINE);
      lines.push(` ${idx}. ${v(item.tieteellinen_nimi)}`);
      lines.push(`    Heimo:            ${v(item.heimo)}`);
      lines.push(`    Hankintanumero:   ${v(item.hankintanumero)}`);

      if (item.extended_data) {
        lines.push(formatExtendedData(item.extended_data));
      }

      lines.push("");
      idx++;
    }
  }

  lines.push(LINE);
  return lines.join("\n");
}

// ── Taxon report ──────────────────────────────────────────────────────────────

export function formatTaxonReport(
  items: TaxonReportItem[],
  filters?: Record<string, string | boolean | undefined>
): string {
  const lines: string[] = [formatHeader("TAKSONI-RAPORTTI / TAXON REPORT", filters)];

  lines.push(`\n  Tuloksia: ${items.length}\n`);

  if (items.length === 0) {
    lines.push("  Ei tuloksia / No results found.\n");
    return lines.join("\n");
  }

  for (let i = 0; i < items.length; i++) {
    const t = items[i];
    lines.push(LINE);
    lines.push(` ${i + 1}. ${v(t.tieteellinen_nimi)}`);
    lines.push(`    Heimo:            ${v(t.heimo)}`);

    if (t.suku || t.suvun_auktori || t.laji || t.lajin_auktori) {
      lines.push("");
      lines.push(`    Auktoritiedot / Author Information`);
      lines.push(`    ${SECTION_DOT}`);
      if (t.suku) lines.push(`      Suku:             ${t.suku}`);
      if (t.suvun_auktori) lines.push(`      Suvun auktori:    ${t.suvun_auktori}`);
      if (t.laji) lines.push(`      Laji:             ${t.laji}`);
      if (t.lajin_auktori) lines.push(`      Lajin auktori:    ${t.lajin_auktori}`);
    }

    if (t.muunkieliset_nimet?.length) {
      lines.push("");
      lines.push(`    Muunkieliset nimet / Foreign Names`);
      lines.push(`    ${SECTION_DOT}`);
      for (const n of t.muunkieliset_nimet) lines.push(`      • ${n}`);
    }

    if (t.synonyymit?.length) {
      lines.push("");
      lines.push(`    Synonyymit / Synonyms`);
      lines.push(`    ${SECTION_DOT}`);
      for (const s of t.synonyymit) lines.push(`      • ${s}`);
    }

    if (t.maailman_levinneisyysalueet?.length) {
      lines.push("");
      lines.push(`    Maailman levinneisyysalueet / World Distribution`);
      lines.push(`    ${SECTION_DOT}`);
      for (const a of t.maailman_levinneisyysalueet) lines.push(`      • ${a}`);
    }

    if (t.suomalaiset_levinneisyysalueet?.length) {
      lines.push("");
      lines.push(`    Suomalaiset levinneisyysalueet / Finnish Distribution`);
      lines.push(`    ${SECTION_DOT}`);
      for (const a of t.suomalaiset_levinneisyysalueet) lines.push(`      • ${a}`);
    }

    if (t.alkuperaiset_kasvupaikat?.length) {
      lines.push("");
      lines.push(`    Alkuperäiset kasvupaikat / Original Habitats`);
      lines.push(`    ${SECTION_DOT}`);
      for (const h of t.alkuperaiset_kasvupaikat) lines.push(`      • ${h}`);
    }

    if (t.suomalaiset_kasvupaikat?.length) {
      lines.push("");
      lines.push(`    Suomalaiset kasvupaikat / Finnish Habitats`);
      lines.push(`    ${SECTION_DOT}`);
      for (const h of t.suomalaiset_kasvupaikat) lines.push(`      • ${h}`);
    }

    if (t.suunnitellut_kasvupaikat?.length) {
      lines.push("");
      lines.push(`    Suunnitellut kasvupaikat / Planned Habitats`);
      lines.push(`    ${SECTION_DOT}`);
      for (const p of t.suunnitellut_kasvupaikat) {
        lines.push(`      • Osasto: ${p.osasto || "—"}, Sijoituspaikka: ${p.sijoituspaikka || "—"}`);
      }
    }

    if (t.ymparistoindikaattoriluonteet?.length) {
      lines.push("");
      lines.push(`    Ympäristöindikaattoriluonteet / Environment Indicators`);
      lines.push(`    ${SECTION_DOT}`);
      for (const e of t.ymparistoindikaattoriluonteet) lines.push(`      • ${e}`);
    }

    if (t.kayttotarkoitukset?.length) {
      lines.push("");
      lines.push(`    Käyttötarkoitukset / Usage Purposes`);
      lines.push(`    ${SECTION_DOT}`);
      for (const u of t.kayttotarkoitukset) lines.push(`      • ${u}`);
    }

    if (t.muita_tietoja) {
      lines.push("");
      lines.push(`    Muita tietoja / Other Information`);
      lines.push(`    ${SECTION_DOT}`);
      lines.push(`      ${t.muita_tietoja}`);
    }

    if (t.viljelytiedot?.length) {
      lines.push("");
      lines.push(`    Viljelytiedot / Cultivation Data`);
      lines.push(`    ${SECTION_DOT}`);
      for (const c of t.viljelytiedot) {
        const parts = Object.entries(c)
          .filter(([, val]) => val)
          .map(([key, val]) => `${key}: ${val}`);
        lines.push(`      • ${parts.join(", ") || "—"}`);
      }
    }

    if (t.sopimukset?.length) {
      lines.push("");
      lines.push(`    Sopimukset / Agreements`);
      lines.push(`    ${SECTION_DOT}`);
      for (const a of t.sopimukset) lines.push(`      • ${a}`);
    }

    if (t.naytetiedot?.length) {
      lines.push("");
      lines.push(`    Näytetiedot / Sample Data`);
      lines.push(`    ${SECTION_DOT}`);
      for (const n of t.naytetiedot) {
        const parts = Object.entries(n)
          .filter(([, val]) => val)
          .map(([key, val]) => `${key}: ${val}`);
        lines.push(`      • ${parts.join(", ") || "—"}`);
      }
    }

    if (t.lapputiedot?.length) {
      lines.push("");
      lines.push(`    Lapputiedot / Label Data`);
      lines.push(`    ${SECTION_DOT}`);
      for (const l of t.lapputiedot) lines.push(`      • ${l}`);
    }

    lines.push("");
  }

  lines.push(LINE);
  return lines.join("\n");
}

// ── SQL report ────────────────────────────────────────────────────────────────

export function formatSqlReport(columns: string[], rows: unknown[][]): string {
  if (columns.length === 0) {
    return formatHeader("SQL-RAPORTTI / SQL REPORT") + "\n  Ei tuloksia / No results.\n";
  }

  // Calculate column widths
  const widths = columns.map((col) => col.length);
  for (const row of rows) {
    for (let i = 0; i < row.length; i++) {
      const cellLen = String(row[i] ?? "").length;
      if (i < widths.length && cellLen > widths[i]) {
        widths[i] = Math.min(cellLen, 40); // cap at 40 chars
      }
    }
  }

  const headerLine = columns.map((col, i) => col.padEnd(widths[i])).join(" │ ");
  const separator = widths.map((w) => "─".repeat(w)).join("─┼─");

  const lines: string[] = [
    formatHeader("SQL-RAPORTTI / SQL REPORT"),
    `\n  Tuloksia: ${rows.length}\n`,
    `  ${headerLine}`,
    `  ${separator}`,
  ];

  for (const row of rows) {
    const cells = row.map((cell, i) => {
      const s = String(cell ?? "");
      return s.length > 40 ? s.substring(0, 37) + "..." : s.padEnd(widths[i] || 0);
    });
    lines.push(`  ${cells.join(" │ ")}`);
  }

  lines.push("");
  lines.push(`  ${LINE}`);
  return lines.join("\n");
}

// ── Sender list ───────────────────────────────────────────────────────────────

export function formatSenderList(items: SenderListItem[], extensive: boolean): string {
  const lines: string[] = [formatHeader("LÄHETTÄJÄLISTA / SENDER LIST")];

  lines.push(`\n  Tuloksia: ${items.length}\n`);

  if (items.length === 0) {
    lines.push("  Ei tuloksia / No results.\n");
    return lines.join("\n");
  }

  for (let i = 0; i < items.length; i++) {
    const s = items[i];
    lines.push(LINE);
    lines.push(` ${i + 1}. ${v(s.nimi)}`);
    lines.push(`    Tunnus:           ${v(s.tunnus)}`);
    if (extensive) {
      if (s.osoite) lines.push(`    Osoite:           ${s.osoite}`);
      if (s.puhelin) lines.push(`    Puhelin:          ${s.puhelin}`);
      if (s.lisatiedot) lines.push(`    Lisätiedot:       ${s.lisatiedot}`);
    }
    lines.push("");
  }

  lines.push(LINE);
  return lines.join("\n");
}

// ── Reference list ────────────────────────────────────────────────────────────

export function formatReferenceList(items: ReferenceListItem[], extensive: boolean): string {
  const lines: string[] = [formatHeader("VIITELISTA / REFERENCE LIST")];

  lines.push(`\n  Tuloksia: ${items.length}\n`);

  if (items.length === 0) {
    lines.push("  Ei tuloksia / No results.\n");
    return lines.join("\n");
  }

  for (let i = 0; i < items.length; i++) {
    const r = items[i];
    lines.push(LINE);
    lines.push(` ${i + 1}. ${v(r.lyhenne)}`);
    lines.push(`    Koko viite:       ${v(r.koko_viite)}`);
    if (extensive && r.lisatiedot) {
      lines.push(`    Lisätiedot:       ${r.lisatiedot}`);
    }
    lines.push("");
  }

  lines.push(LINE);
  return lines.join("\n");
}

// ── Label (lappu) report ──────────────────────────────────────────────────────

export function formatLappuReport(items: { tieteellinen_nimi?: string }[]): string {
  const lines: string[] = [formatHeader("LAPPURAPORTTI / LABEL REPORT")];

  lines.push(`\n  Tuloksia: ${items.length}\n`);

  if (items.length === 0) {
    lines.push("  Ei tuloksia / No results.\n");
    return lines.join("\n");
  }

  for (let i = 0; i < items.length; i++) {
    lines.push(`  ${i + 1}. ${v(items[i].tieteellinen_nimi)}`);
  }

  lines.push("");
  lines.push(LINE);
  return lines.join("\n");
}

// ── CSV export helpers ────────────────────────────────────────────────────────

function csvEscape(val: unknown): string {
  const s = String(val ?? "");
  if (s.includes(",") || s.includes('"') || s.includes("\n")) {
    return `"${s.replace(/"/g, '""')}"`;
  }
  return s;
}

export function standardReportToCsv(items: ReportItem[]): string {
  const headers = ["#", "Tieteellinen nimi", "Heimo", "Hankintanumero", "Hankintanimi", "Erikoiskokoelma", "Sijainti"];
  const rows = items.map((item, i) => {
    const loc = item.locations?.map((l) => Object.entries(l).map(([k, val]) => `${k}: ${val}`).join("; ")).join(" | ") || "";
    return [i + 1, item.tieteellinen_nimi, item.heimo, item.hankintanumero, item.hankintanimi, item.erikoiskokoelma, loc].map(csvEscape);
  });
  return [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
}

export function sqlReportToCsv(columns: string[], rows: unknown[][]): string {
  const header = columns.map(csvEscape).join(",");
  const dataRows = rows.map((r) => r.map(csvEscape).join(","));
  return [header, ...dataRows].join("\n");
}
