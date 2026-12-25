import { Plus, Scissors, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  completeCutting,
  GARMENT_STAGES,
  isRollUsable,
  startCutting,
  startLayering,
  type DemoSnapshot,
  type Lot,
} from "@/services/data";

type TransactFn = (action: () => unknown, message: string) => void;

export function LeftoversTab({ snapshot }: { snapshot: DemoSnapshot }) {
  const totalLeftover = snapshot.remnants.reduce((sum, r) => sum + r.remainingMeters, 0);
  return (
    <div className="panel fabric-table-panel">
      <div className="table-heading">
        <div>
          <span className="eyebrow">REUSABLE REMNANTS</span>
          <h3>
            Leftover stock <span className="count-pill">{totalLeftover.toFixed(1)} m available</span>
          </h3>
        </div>
      </div>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>FABRIC</th>
              <th>COLOUR</th>
              <th>CATEGORY</th>
              <th>REMAINING</th>
              <th>SOURCE LOT</th>
              <th>DATE</th>
            </tr>
          </thead>
          <tbody>
            {snapshot.remnants.map((rem) => {
              const fab = snapshot.fabrics.find((f) => f.id === rem.fabricId);
              return (
                <tr key={rem.id}>
                  <td><strong>{rem.id}</strong></td>
                  <td>{fab?.name ?? rem.fabricId}</td>
                  <td>{rem.color}</td>
                  <td>{rem.category}</td>
                  <td>
                    <strong>{rem.remainingMeters.toFixed(1)} m</strong>
                    <span className="table-sub-text">of {rem.originalMeters.toFixed(1)} m</span>
                  </td>
                  <td>{rem.sourceLotId}</td>
                  <td>{rem.date}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function StageBoardTab({ snapshot }: { snapshot: DemoSnapshot }) {
  const [lotFilter, setLotFilter] = useState("all");
  const garments = snapshot.garments.filter((g) => lotFilter === "all" || g.lotId === lotFilter);

  return (
    <div className="page-stack">
      <div className="panel fabric-table-panel">
        <div className="table-heading">
          <div>
            <span className="eyebrow">GARMENT FLOW</span>
            <h3>Stage board <span className="count-pill">{garments.length} garments</span></h3>
          </div>
          <div className="table-tools" style={{ minWidth: "14rem" }}>
            <Select value={lotFilter} onValueChange={setLotFilter}>
              <SelectTrigger><SelectValue placeholder="Filter by lot" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All work orders</SelectItem>
                {snapshot.lots.map((l) => (
                  <SelectItem key={l.id} value={l.id}>{l.id}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>
        <div className="lot-overview-strip" style={{ flexWrap: "wrap" }}>
          {GARMENT_STAGES.map((stage) => {
            const count = garments.filter((g) => g.stage === stage).length;
            return (
              <div key={stage}>
                <span className="status-mark in-progress" />
                <span>{stage}</span>
                <strong>{String(count).padStart(2, "0")}</strong>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

export function LayeringCuttingTab({
  snapshot,
  transact,
}: {
  snapshot: DemoSnapshot;
  transact: TransactFn;
}) {
  const isOwner = snapshot.user.role === "owner";
  const [layerLot, setLayerLot] = useState<Lot | null>(null);
  const [cutLot, setCutLot] = useState<Lot | null>(null);
  const [patternsLot, setPatternsLot] = useState<Lot | null>(null);
  const [patternsTick, setPatternsTick] = useState(false);

  const activeLots = snapshot.lots.filter((l) =>
    l.status === "Planned" || l.status === "In Layering" || l.status === "In Cutting",
  );

  return (
    <div className="panel fabric-table-panel">
      <div className="table-heading">
        <div>
          <span className="eyebrow">CUTTING FLOOR</span>
          <h3>Layering &amp; cutting <span className="count-pill">{activeLots.length} lots</span></h3>
        </div>
      </div>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>WORK ORDER</th>
              <th>DESIGN</th>
              <th>TARGET</th>
              <th>ISSUED</th>
              <th>STATUS</th>
              {isOwner && <th>ACTION</th>}
            </tr>
          </thead>
          <tbody>
            {activeLots.map((lot) => {
              const design = snapshot.designs.find((d) => d.id === lot.designId);
              return (
                <tr key={lot.id}>
                  <td><strong>{lot.id}</strong></td>
                  <td>{design?.name ?? lot.designId}</td>
                  <td>{lot.target} pcs</td>
                  <td>{lot.issuedMeters} m</td>
                  <td><span className="status-badge status-planned">{lot.status}</span></td>
                  {isOwner && (
                    <td>
                      {lot.status === "Planned" && (
                        <Button className="button-primary" onClick={() => setLayerLot(lot)}>
                          Start layering
                        </Button>
                      )}
                      {lot.status === "In Layering" && (
                        <Button className="button-primary" onClick={() => { setPatternsTick(false); setPatternsLot(lot); }}>
                          <Scissors size={14} /> Start cutting
                        </Button>
                      )}
                      {lot.status === "In Cutting" && (
                        <Button className="button-primary" onClick={() => setCutLot(lot)}>
                          Complete cutting
                        </Button>
                      )}
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {layerLot && (
        <LayeringDialog snapshot={snapshot} lot={layerLot} onClose={() => setLayerLot(null)} transact={transact} />
      )}

      {patternsLot && (
        <div className="modal-backdrop" onClick={() => setPatternsLot(null)}>
          <div className="dialog-card" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <div>
                <span className="eyebrow">{patternsLot.id} · CUTTING</span>
                <h3>Start cutting</h3>
              </div>
              <button className="icon-button" onClick={() => setPatternsLot(null)}>✕</button>
            </div>
            <div className="dialog-form">
              <label style={{ display: "flex", alignItems: "center", gap: "0.5rem", cursor: "pointer" }}>
                <input type="checkbox" checked={patternsTick} onChange={(e) => setPatternsTick(e.currentTarget.checked)} />
                <span>Patterns and markings applied</span>
              </label>
              <div className="dialog-footer">
                <Button type="button" variant="outline" className="button-muted" onClick={() => setPatternsLot(null)}>Cancel</Button>
                <Button
                  type="button"
                  className="button-primary"
                  onClick={() =>
                    transact(() => {
                      startCutting(patternsLot.id, patternsTick);
                      setPatternsLot(null);
                    }, `${patternsLot.id} moved to In Cutting`)
                  }
                >
                  Confirm &amp; start cutting
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {cutLot && (
        <CompleteCuttingDialog snapshot={snapshot} lot={cutLot} onClose={() => setCutLot(null)} transact={transact} />
      )}
    </div>
  );
}

function LayeringDialog({
  snapshot,
  lot,
  onClose,
  transact,
}: {
  snapshot: DemoSnapshot;
  lot: Lot;
  onClose: () => void;
  transact: TransactFn;
}) {
  const usableRolls = snapshot.rolls.filter((r) => isRollUsable(r) && r.remainingMeters > 0);
  const usableRemnants = snapshot.remnants.filter((r) => r.remainingMeters > 0);
  const [cuttingMasterId, setCuttingMasterId] = useState(snapshot.workers[0]?.id ?? "");
  const [markingNotes, setMarkingNotes] = useState("");
  const [issues, setIssues] = useState<Array<{ source: "roll" | "remnant"; sourceId: string; meters: number }>>([
    { source: "roll", sourceId: usableRolls[0]?.id ?? "", meters: 0 },
  ]);

  const design = snapshot.designs.find((d) => d.id === lot.designId);
  const needed = new Map<string, number>();
  if (design) {
    for (const line of lot.lines) {
      const combo = design.combinations.find((c) => c.id === line.combinationId);
      if (!combo) continue;
      for (const cf of combo.fabrics) {
        needed.set(cf.fabricId, (needed.get(cf.fabricId) ?? 0) + line.quantity * cf.metersPerPiece);
      }
    }
  }
  const totalNeeded = [...needed.values()].reduce((s, v) => s + v, 0);
  const totalSelected = issues.reduce((s, i) => s + (Number.isFinite(i.meters) ? i.meters : 0), 0);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    transact(() => {
      startLayering({ lotId: lot.id, cuttingMasterId, issues, markingNotes });
      onClose();
    }, `${lot.id} moved to In Layering`);
  };

  return (
    <div className="modal-backdrop" onClick={(e) => { if (e.currentTarget === e.target) onClose(); }}>
      <div className="dialog-card" style={{ maxWidth: "42rem" }} onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <div>
            <span className="eyebrow">{lot.id} · LAYERING</span>
            <h3>Issue thanas &amp; leftovers</h3>
          </div>
          <button className="icon-button" onClick={onClose}>✕</button>
        </div>
        <form className="dialog-form" onSubmit={handleSubmit}>
          <div className="form-two-columns">
            <label className="form-field">
              <span>Cutting master</span>
              <Select value={cuttingMasterId} onValueChange={setCuttingMasterId}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {snapshot.workers.map((w) => (
                    <SelectItem key={w.id} value={w.id}>{w.name} · {w.skill}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
            <label className="form-field">
              <span>Marking notes</span>
              <input value={markingNotes} onChange={(e) => setMarkingNotes(e.currentTarget.value)} placeholder="Optional lay notes" />
            </label>
          </div>

          <div className="form-field">
            <span>Thanas &amp; leftovers</span>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {issues.map((issue, idx) => (
                <div key={idx} style={{ display: "flex", gap: "0.4rem", alignItems: "center" }}>
                  <Select
                    value={issue.source}
                    onValueChange={(val) =>
                      setIssues((prev) =>
                        prev.map((row, i) =>
                          i === idx
                            ? {
                                source: val as "roll" | "remnant",
                                sourceId: val === "roll" ? (usableRolls[0]?.id ?? "") : (usableRemnants[0]?.id ?? ""),
                                meters: row.meters,
                              }
                            : row,
                        ),
                      )
                    }
                  >
                    <SelectTrigger style={{ width: "7rem" }}><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="roll">Thana</SelectItem>
                      <SelectItem value="remnant">Leftover</SelectItem>
                    </SelectContent>
                  </Select>
                  <Select
                    value={issue.sourceId}
                    onValueChange={(val) =>
                      setIssues((prev) => prev.map((row, i) => (i === idx ? { ...row, sourceId: val } : row)))
                    }
                  >
                    <SelectTrigger style={{ flex: 1 }}><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {issue.source === "roll"
                        ? usableRolls.map((r) => {
                            const f = snapshot.fabrics.find((fab) => fab.id === r.fabricId);
                            return <SelectItem key={r.id} value={r.id}>{r.id} · {f?.name} ({r.remainingMeters} m)</SelectItem>;
                          })
                        : usableRemnants.map((r) => {
                            const f = snapshot.fabrics.find((fab) => fab.id === r.fabricId);
                            return <SelectItem key={r.id} value={r.id}>{r.id} · {f?.name} ({r.remainingMeters} m)</SelectItem>;
                          })}
                    </SelectContent>
                  </Select>
                  <input
                    type="number"
                    min="0.1"
                    step="0.1"
                    style={{ width: "5.5rem" }}
                    value={issue.meters || ""}
                    placeholder="m"
                    onChange={(e) => {
                      const val = Number(e.currentTarget.value);
                      setIssues((prev) =>
                        prev.map((row, i) => (i === idx ? { ...row, meters: val } : row)),
                      );
                    }}
                    required
                  />
                  {issues.length > 1 && (
                    <button type="button" className="icon-button" onClick={() => setIssues((prev) => prev.filter((_, i) => i !== idx))}>
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                className="button-muted small-outline"
                onClick={() => setIssues((prev) => [...prev, { source: "roll", sourceId: usableRolls[0]?.id ?? "", meters: 0 }])}
              >
                <Plus size={14} /> Add thana / leftover
              </Button>
            </div>
          </div>

          <div style={{ fontSize: "0.85rem", padding: "0.6rem", background: "var(--muted)", borderRadius: "0.5rem", display: "flex", flexDirection: "column", gap: "0.25rem" }}>
            <div>
              Total needed: <strong>{totalNeeded.toFixed(1)} m</strong> · Selected: <strong>{totalSelected.toFixed(1)} m</strong>
            </div>
            {[...needed.entries()].map(([fId, reqMeters]) => {
              const fab = snapshot.fabrics.find((f) => f.id === fId);
              const selMeters = issues.reduce((sum, iss) => {
                const itemFab = iss.source === "roll"
                  ? snapshot.rolls.find((r) => r.id === iss.sourceId)?.fabricId
                  : snapshot.remnants.find((r) => r.id === iss.sourceId)?.fabricId;
                return itemFab === fId ? sum + (Number.isFinite(iss.meters) ? iss.meters : 0) : sum;
              }, 0);
              const short = selMeters < reqMeters;
              return (
                <div key={fId} style={{ display: "flex", justifyContent: "space-between", color: short ? "#b45309" : "inherit" }}>
                  <span>{fab?.name ?? fId}: need <strong>{reqMeters.toFixed(1)} m</strong></span>
                  <span>selected <strong>{selMeters.toFixed(1)} m</strong>{short ? " (short)" : ""}</span>
                </div>
              );
            })}
          </div>

          <div className="dialog-footer">
            <Button type="button" variant="outline" className="button-muted" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="button-primary">Start layering</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CompleteCuttingDialog({
  snapshot,
  lot,
  onClose,
  transact,
}: {
  snapshot: DemoSnapshot;
  lot: Lot;
  onClose: () => void;
  transact: TransactFn;
}) {
  const design = snapshot.designs.find((d) => d.id === lot.designId);
  const [cutMap, setCutMap] = useState<Record<string, number>>(() =>
    Object.fromEntries(lot.lines.map((l) => [`${l.combinationId}::${l.size}`, l.quantity])),
  );
  const lotFabricIds = [...new Set(lot.fabricIssues.map((fi) => fi.fabricId))];
  const [leftoversMap, setLeftoversMap] = useState<Record<string, number>>({});
  const [wastageMeters, setWastageMeters] = useState("0");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    const cut = lot.lines.map((l) => ({
      combinationId: l.combinationId,
      size: l.size,
      quantity: cutMap[`${l.combinationId}::${l.size}`] ?? 0,
    }));
    const leftovers = lotFabricIds.map((fId) => ({ fabricId: fId, meters: leftoversMap[fId] ?? 0 }));
    transact(() => {
      completeCutting({ lotId: lot.id, cut, leftovers, wastageMeters: Number(wastageMeters) });
      onClose();
    }, `${lot.id} cutting completed`);
  };

  return (
    <div className="modal-backdrop" onClick={(e) => { if (e.currentTarget === e.target) onClose(); }}>
      <div className="dialog-card" style={{ maxWidth: "38rem" }} onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <div>
            <span className="eyebrow">{lot.id} · COMPLETE CUTTING</span>
            <h3>Record cut pieces &amp; leftovers</h3>
          </div>
          <button className="icon-button" onClick={onClose}>✕</button>
        </div>
        <form className="dialog-form" onSubmit={handleSubmit}>
          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>COMBINATION</th>
                  <th>SIZE</th>
                  <th>PLANNED</th>
                  <th>ACTUAL CUT</th>
                </tr>
              </thead>
              <tbody>
                {lot.lines.map((l) => {
                  const combo = design?.combinations.find((c) => c.id === l.combinationId);
                  const key = `${l.combinationId}::${l.size}`;
                  return (
                    <tr key={key}>
                      <td>{combo?.code ?? l.combinationId}</td>
                      <td>{l.size}</td>
                      <td>{l.quantity}</td>
                      <td>
                        <input
                          type="number"
                          min="0"
                          max={l.quantity}
                          style={{ width: "4.5rem" }}
                          value={cutMap[key] ?? 0}
                          onChange={(e) => setCutMap((prev) => ({ ...prev, [key]: Number(e.currentTarget.value) }))}
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="form-two-columns">
            {lotFabricIds.map((fId) => {
              const fab = snapshot.fabrics.find((f) => f.id === fId);
              return (
                <label className="form-field" key={fId}>
                  <span>Leftover · {fab?.name ?? fId} (m)</span>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={leftoversMap[fId] ?? 0}
                    onChange={(e) => setLeftoversMap((prev) => ({ ...prev, [fId]: Number(e.currentTarget.value) }))}
                  />
                </label>
              );
            })}
            <label className="form-field">
              <span>Cutting wastage (m)</span>
              <input type="number" min="0" step="0.1" value={wastageMeters} onChange={(e) => setWastageMeters(e.currentTarget.value)} required />
            </label>
          </div>

          <div className="dialog-footer">
            <Button type="button" variant="outline" className="button-muted" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="button-primary">Complete cutting</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
