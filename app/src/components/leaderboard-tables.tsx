"use client";

import Link from "next/link";
import { useState } from "react";
import {
  type ColumnDef,
  type SortingState,
  flexRender,
  getCoreRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";

import { Info } from "lucide-react";

import { Term } from "@/components/term";
import { TypeBadge } from "@/components/type-badge";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import type { LeaderboardRow } from "@/db/queries";
import { fmt, fmtSigned } from "@/lib/format";
import type { TermKey } from "@/lib/plain";

// column id -> glossary entry; rendered beside (never inside) the sort button
const HEADER_TERMS: Record<string, TermKey> = {
  xg: "xg",
  gMinusXg: "goalsAboveExpected",
  goalsP90: "per90",
  ratio: "goalsPerXg",
};

function HeaderTerm({ id }: { id: string }) {
  const k = HEADER_TERMS[id];
  if (!k) return null;
  return (
    <Term k={k} className="ml-1 inline-flex align-middle no-underline">
      <span className="sr-only">What does this mean?</span>
      <Info aria-hidden className="size-3" />
    </Term>
  );
}

function playerCell(row: LeaderboardRow) {
  return (
    <Link
      href={`/player/${row.playerId}`}
      className="font-sans text-sm font-medium text-foreground transition-colors hover:text-primary"
    >
      {row.name}
      <span className="ml-2 font-mono text-[0.6875rem] text-muted-foreground">
        {row.team ?? ""}
      </span>
    </Link>
  );
}

function flagCell(row: LeaderboardRow) {
  if (!row.activeAnomaly) return null;
  return (
    <Link href={`/anomaly/${row.activeAnomaly.id}`}>
      <TypeBadge type={row.activeAnomaly.type} size="sm" />
    </Link>
  );
}

const num = (v: number | null, dp = 2) => (
  <span className="tnum">{fmt(v, dp)}</span>
);

const OVERPERFORMER_COLUMNS: ColumnDef<LeaderboardRow>[] = [
  { id: "player", header: "Player", cell: (c) => playerCell(c.row.original), enableSorting: false },
  { accessorKey: "minutes", header: "Minutes", cell: (c) => num(c.row.original.minutes, 0) },
  { accessorKey: "goals", header: "Goals", cell: (c) => num(c.row.original.goals, 0) },
  { accessorKey: "xg", header: "xG", cell: (c) => num(c.row.original.xg) },
  {
    accessorKey: "gMinusXg",
    header: "Goals above xG",
    cell: (c) => (
      <span className="tnum font-semibold text-primary">
        {fmtSigned(c.row.original.gMinusXg)}
      </span>
    ),
  },
  { accessorKey: "goalsP90", header: "Goals per game", cell: (c) => num(c.row.original.goalsP90) },
  { id: "flag", header: "On the board", cell: (c) => flagCell(c.row.original), enableSorting: false },
];

const BREAKOUT_COLUMNS: ColumnDef<LeaderboardRow>[] = [
  { id: "player", header: "Player", cell: (c) => playerCell(c.row.original), enableSorting: false },
  { accessorKey: "matches", header: "Games", cell: (c) => num(c.row.original.matches, 0) },
  { accessorKey: "baselineXgP90", header: "xG per game, earlier", cell: (c) => num(c.row.original.baselineXgP90) },
  { accessorKey: "recentXgP90", header: "xG per game, last 6", cell: (c) => num(c.row.original.recentXgP90) },
  {
    accessorKey: "upliftXgP90",
    header: "Change",
    cell: (c) => (
      <span className="tnum font-semibold text-primary">
        {fmtSigned(c.row.original.upliftXgP90)}
      </span>
    ),
  },
  { id: "flag", header: "On the board", cell: (c) => flagCell(c.row.original), enableSorting: false },
];

const REGRESSION_COLUMNS: ColumnDef<LeaderboardRow>[] = [
  { id: "player", header: "Player", cell: (c) => playerCell(c.row.original), enableSorting: false },
  { accessorKey: "goals", header: "Goals", cell: (c) => num(c.row.original.goals, 0) },
  { accessorKey: "xg", header: "xG", cell: (c) => num(c.row.original.xg) },
  {
    id: "ratio",
    accessorFn: (r) => (r.xg > 0 ? r.goals / r.xg : 0),
    header: "Goals per xG",
    cell: (c) => (
      <span className="tnum font-semibold" style={{ color: "#fb923c" }}>
        {fmt(c.getValue<number>())}
      </span>
    ),
  },
  { accessorKey: "gMinusXg", header: "Goals above xG", cell: (c) => num(c.row.original.gMinusXg) },
  { id: "flag", header: "On the board", cell: (c) => flagCell(c.row.original), enableSorting: false },
];

function SortableTable({
  data,
  columns,
  initialSort,
  emptyNote,
}: {
  data: LeaderboardRow[];
  columns: ColumnDef<LeaderboardRow>[];
  initialSort: SortingState;
  /** Shown in place of rows when no player qualifies yet. */
  emptyNote: string;
}) {
  const [sorting, setSorting] = useState<SortingState>(initialSort);
  const table = useReactTable({
    data,
    columns,
    state: { sorting },
    onSortingChange: setSorting,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
  });

  return (
    <>
      <Table className="tnum">
        <TableHeader>
          {table.getHeaderGroups().map((hg) => (
            <TableRow key={hg.id} className="hover:bg-transparent">
              <TableHead className="microlabel h-9 w-8">#</TableHead>
              {hg.headers.map((h) => (
                <TableHead
                  key={h.id}
                  className="microlabel h-9 select-none"
                  aria-sort={
                    h.column.getIsSorted() === "asc"
                      ? "ascending"
                      : h.column.getIsSorted() === "desc"
                        ? "descending"
                        : "none"
                  }
                >
                  {h.column.getCanSort() ? (
                    <>
                      <button
                        type="button"
                        onClick={h.column.getToggleSortingHandler()}
                        className="microlabel inline-flex cursor-pointer items-center gap-1 transition-colors hover:text-foreground"
                      >
                        {flexRender(h.column.columnDef.header, h.getContext())}
                        <span className="text-[0.55rem]">
                          {h.column.getIsSorted() === "asc"
                            ? "▲"
                            : h.column.getIsSorted() === "desc"
                              ? "▼"
                              : "△"}
                        </span>
                      </button>
                      <HeaderTerm id={h.column.id} />
                    </>
                  ) : (
                    flexRender(h.column.columnDef.header, h.getContext())
                  )}
                </TableHead>
              ))}
            </TableRow>
          ))}
        </TableHeader>
        <TableBody>
          {table.getRowModel().rows.map((row, i) => (
            <TableRow key={row.id} className="font-mono text-xs">
              <TableCell className="py-2.5 text-muted-foreground">
                {i + 1}
              </TableCell>
              {row.getVisibleCells().map((cell) => (
                <TableCell key={cell.id} className="py-2.5 text-muted-foreground">
                  {flexRender(cell.column.columnDef.cell, cell.getContext())}
                </TableCell>
              ))}
            </TableRow>
          ))}
        </TableBody>
      </Table>
      {data.length === 0 ? (
        <p className="border-b border-border px-2 py-8 text-center text-sm text-muted-foreground">
          {emptyNote}
        </p>
      ) : null}
    </>
  );
}

export function LeaderboardTabs({ rows }: { rows: LeaderboardRow[] }) {
  const overperformers = rows
    .filter((r) => r.minutes >= 900)
    .sort((a, b) => b.gMinusXg - a.gMinusXg)
    .slice(0, 20);
  const breakouts = rows
    .filter((r) => r.matches >= 10 && r.upliftXgP90 !== null)
    .sort((a, b) => (b.upliftXgP90 ?? 0) - (a.upliftXgP90 ?? 0))
    .slice(0, 20);
  const regression = rows
    .filter((r) => r.goals >= 5 && r.xg > 0)
    .sort((a, b) => b.goals / b.xg - a.goals / a.xg)
    .slice(0, 20);

  const tabClass =
    "microlabel cursor-pointer whitespace-normal rounded-sm px-2 py-1.5 text-center leading-snug transition-colors sm:whitespace-nowrap sm:px-3 data-selected:bg-accent data-selected:text-primary hover:text-foreground";

  return (
    <Tabs defaultValue="overperformers">
      <TabsList className="h-auto w-full gap-1 rounded-sm sm:w-fit border border-border bg-card p-1">
        <TabsTrigger value="overperformers" className={tabClass}>
          Overperformers
        </TabsTrigger>
        <TabsTrigger value="breakouts" className={tabClass}>
          Breakout watch
        </TabsTrigger>
        <TabsTrigger value="regression" className={tabClass}>
          Regression watch
        </TabsTrigger>
      </TabsList>

      <TabsContent value="overperformers" className="mt-4">
        <p className="microlabel mb-3">
          Scoring more than their chances all season (900+ minutes) — a
          steady pattern the weekly check can&#39;t catch.
        </p>
        <SortableTable
          data={overperformers}
          columns={OVERPERFORMER_COLUMNS}
          initialSort={[{ id: "gMinusXg", desc: true }]}
          emptyNote="Not enough games yet this season. Players appear here once they reach 900 minutes."
        />
      </TabsContent>

      <TabsContent value="breakouts" className="mt-4">
        <p className="microlabel mb-3">
          Getting much better chances in the last 6 games than earlier this
          season (10+ games).
        </p>
        <SortableTable
          data={breakouts}
          columns={BREAKOUT_COLUMNS}
          initialSort={[{ id: "upliftXgP90", desc: true }]}
          emptyNote="Not enough games yet this season. Players appear here after 10 games of 30+ minutes."
        />
      </TabsContent>

      <TabsContent value="regression" className="mt-4">
        <p className="microlabel mb-3">
          Scoring far more than their chances suggest (5+ goals). History says
          that usually cools off — the higher the number, the bigger the
          likely drop.
        </p>
        <SortableTable
          data={regression}
          columns={REGRESSION_COLUMNS}
          initialSort={[{ id: "ratio", desc: true }]}
          emptyNote="Nobody has scored 5 goals yet this season."
        />
      </TabsContent>
    </Tabs>
  );
}
