import { AlertTriangle, PackagePlus, Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  createAssignment,
  createBundle,
  isRollUsable,
  recordProduction,
  resolveHold,
  type DefectReason,
  type DemoSnapshot,
  type Garment,
} from "@/services/data";

type TransactFn = (action: () => unknown, message: string) => void;

export function BundlesTab({
  snapshot,
  transact,
}: {
  snapshot: DemoSnapshot;
  transact: TransactFn;
}) {
  const isOwner = snapshot.user.role === "owner";
  const [creating, setCreating] = useState(false);
  const [assignBundleId, setAssignBundleId] = useState<string | null>(null);
  const unbundled = snapshot.garments.filter((g) => g.stage === "Awaiting Bundle" && !g.bundleId);
  const lotsWithUnbundled = snapshot.lots.filter((l) => unbundled.some((g) => g.lotId === l.id));
  const [lotId, setLotId] = useState(lotsWithUnbundled[0]?.id ?? snapshot.lots[0]?.id ?? "");
  const activeLotId = lotsWithUnbundled.some((l) => l.id === lotId) ? lotId : (lotsWithUnbundled[0]?.id ?? lotId);
  const [combinationId, setCombinationId] = useState("");
  const [size, setSize] = useState("");
  const [quantity, setQuantity] = useState("4");

  const lotGarments = unbundled.filter((g) => g.lotId === activeLotId);
  const comboIds = [...new Set(lotGarments.map((g) => g.combinationId))];
  const activeComboId = comboIds.includes(combinationId) ? combinationId : (comboIds[0] ?? "");
  const sizes = [...new Set(lotGarments.filter((g) => g.combinationId === activeComboId).map((g) => g.size))];
  const activeSize = sizes.includes(size) ? size : (sizes[0] ?? "");

  const handleCreate = (e: FormEvent) => {
    e.preventDefault();
    transact(() => {
      createBundle({ lotId: activeLotId, combinationId: activeComboId, size: activeSize, quantity: Number(quantity) });
      setCreating(false);
    }, "Size bundle created");
  };

  return (
    <div className="panel fabric-table-panel">
      <div className="table-heading">
        <div>
          <span className="eyebrow">SIZE BUNDLES</span>
          <h3>Bundles <span className="count-pill">{snapshot.bundles.length} bundles</span></h3>
        </div>
        {isOwner && (
          <Button className="button-primary" onClick={() => setCreating(true)}>
            <PackagePlus size={15} /> Create bundle
          </Button>
        )}
      </div>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>BUNDLE</th>
              <th>WORK ORDER</th>
              <th>COMBINATION</th>
              <th>SIZE</th>
              <th>PIECES</th>
              <th>ASSIGNED TO</th>
            </tr>
          </thead>
          <tbody>
            {snapshot.bundles.map((b) => {
              const lot = snapshot.lots.find((l) => l.id === b.lotId);
              const design = snapshot.designs.find((d) => d.id === lot?.designId);
              const combo = design?.combinations.find((c) => c.id === b.combinationId);
              const assignment = snapshot.assignments.find((a) => a.id === b.assignmentId);
              const worker = snapshot.workers.find((w) => w.id === assignment?.workerId);
              return (
                <tr key={b.id}>
                  <td><strong>{b.id}</strong></td>
                  <td>{b.lotId}</td>
                  <td>{combo ? `${combo.code} · ${combo.name}` : b.combinationId}</td>
                  <td><span className="status-badge status-planned">{b.size}</span></td>
                  <td>{b.garmentIds.length} pcs</td>
                  <td>
                    {worker ? (
                      worker.name
                    ) : isOwner ? (
                      <button className="filter-button" onClick={() => setAssignBundleId(b.id)}>
                        Assign
                      </button>
                    ) : (
                      <span className="table-sub-text">Unassigned</span>
                    )}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {creating && (
        <div className="modal-backdrop" onClick={() => setCreating(false)}>
          <div className="dialog-card" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <div>
                <span className="eyebrow">BUNDLING</span>
                <h3>Create size bundle</h3>
              </div>
              <button className="icon-button" onClick={() => setCreating(false)}>✕</button>
            </div>
            <form className="dialog-form" onSubmit={handleCreate}>
              <label className="form-field">
                <span>Work order</span>
                <Select value={activeLotId} onValueChange={setLotId}>
                  <SelectTrigger><SelectValue placeholder="No unbundled garments" /></SelectTrigger>
                  <SelectContent>
                    {lotsWithUnbundled.map((l) => {
                      const count = unbundled.filter((g) => g.lotId === l.id).length;
                      return (
                        <SelectItem key={l.id} value={l.id}>
                          {l.id} ({count} unbundled)
                        </SelectItem>
                      );
                    })}
                  </SelectContent>
                </Select>
              </label>
              <div className="form-two-columns">
                <label className="form-field">
                  <span>Combination</span>
                  <Select value={activeComboId} onValueChange={setCombinationId}>
                    <SelectTrigger><SelectValue placeholder="No unbundled" /></SelectTrigger>
                    <SelectContent>
                      {comboIds.map((cId) => {
                        const lotObj = snapshot.lots.find((l) => l.id === activeLotId);
                        const desObj = snapshot.designs.find((d) => d.id === lotObj?.designId);
                        const cbObj = desObj?.combinations.find((c) => c.id === cId);
                        return (
                          <SelectItem key={cId} value={cId}>
                            {cbObj ? `${cbObj.code} · ${cbObj.name}` : cId}
                          </SelectItem>
                        );
                      })}
                    </SelectContent>
                  </Select>
                </label>
                <label className="form-field">
                  <span>Size</span>
                  <Select value={activeSize} onValueChange={setSize}>
                    <SelectTrigger><SelectValue placeholder="No unbundled" /></SelectTrigger>
                    <SelectContent>
                      {sizes.map((s) => (
                        <SelectItem key={s} value={s}>{s}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </label>
              </div>
              <label className="form-field">
                <span>Quantity</span>
                <input type="number" min="1" value={quantity} onChange={(e) => setQuantity(e.currentTarget.value)} required />
              </label>
              <div className="dialog-footer">
                <Button type="button" variant="outline" className="button-muted" onClick={() => setCreating(false)}>Cancel</Button>
                <Button type="submit" className="button-primary" disabled={!activeComboId || !activeSize}>Create bundle</Button>
              </div>
            </form>
          </div>
        </div>
      )}
      {assignBundleId && (
        <AssignmentDialog
          snapshot={snapshot}
          initialBundleId={assignBundleId}
          onClose={() => setAssignBundleId(null)}
          transact={transact}
        />
      )}
    </div>
  );
}

export function HoldQueueTab({
  snapshot,
  transact,
}: {
  snapshot: DemoSnapshot;
  transact: TransactFn;
}) {
  const isOwner = snapshot.user.role === "owner";
  const held = snapshot.garments.filter((g) => Boolean(g.hold));
  const [resolving, setResolving] = useState<Garment | null>(null);
  const [source, setSource] = useState<"roll" | "remnant">("roll");
  const [sourceId, setSourceId] = useState("");
  const [meters, setMeters] = useState("1.5");

  const openResolve = (g: Garment) => {
    const fId = g.hold?.fabricId;
    const firstRoll = snapshot.rolls.find((r) => isRollUsable(r) && r.remainingMeters > 0 && (!fId || r.fabricId === fId));
    const firstRem = snapshot.remnants.find((r) => r.remainingMeters > 0 && (!fId || r.fabricId === fId));
    setSource(firstRoll ? "roll" : "remnant");
    setSourceId(firstRoll?.id ?? firstRem?.id ?? "");
    setMeters("1.5");
    setResolving(g);
  };

  const handleResolve = (e: FormEvent) => {
    e.preventDefault();
    if (!resolving) return;
    transact(() => {
      resolveHold({ garmentId: resolving.id, source, sourceId, meters: Number(meters) });
      setResolving(null);
    }, `Hold resolved for ${resolving.id}`);
  };

  return (
    <div className="panel fabric-table-panel">
      <div className="table-heading">
        <div>
          <span className="eyebrow">DEFECT HOLDS</span>
          <h3>Hold queue <span className="count-pill">{held.length} on hold</span></h3>
        </div>
      </div>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>GARMENT</th>
              <th>LOT &amp; SIZE</th>
              <th>DEFECT</th>
              <th>FABRIC NEEDED</th>
              <th>STOCK AVAILABLE</th>
              {isOwner && <th>ACTION</th>}
            </tr>
          </thead>
          <tbody>
            {held.map((g) => {
              const fab = snapshot.fabrics.find((f) => f.id === g.hold?.fabricId);
              const usableRollStock = snapshot.rolls
                .filter((r) => isRollUsable(r) && (!g.hold?.fabricId || r.fabricId === g.hold.fabricId))
                .reduce((s, r) => s + r.remainingMeters, 0);
              const remStock = snapshot.remnants
                .filter((r) => !g.hold?.fabricId || r.fabricId === g.hold.fabricId)
                .reduce((s, r) => s + r.remainingMeters, 0);
              const available = usableRollStock + remStock;
              return (
                <tr key={g.id}>
                  <td><strong>{g.id}</strong></td>
                  <td>{g.lotId} · {g.size}</td>
                  <td>
                    <span className="status-badge status-closed"><AlertTriangle size={12} /> {g.hold?.reason}</span>
                    {g.hold?.notes && <span className="table-sub-text">{g.hold.notes}</span>}
                  </td>
                  <td>{fab ? fab.name : "Any"}</td>
                  <td>{available > 0 ? `${available.toFixed(1)} m` : <span className="low-stock-value">Out of stock</span>}</td>
                  {isOwner && (
                    <td>
                      <Button className="button-primary" onClick={() => openResolve(g)} disabled={available <= 0}>
                        Resolve hold
                      </Button>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {resolving && (
        <div className="modal-backdrop" onClick={() => setResolving(null)}>
          <div className="dialog-card" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <div>
                <span className="eyebrow">{resolving.id} · RESOLVE HOLD</span>
                <h3>Assign replacement fabric</h3>
              </div>
              <button className="icon-button" onClick={() => setResolving(null)}>✕</button>
            </div>
            <form className="dialog-form" onSubmit={handleResolve}>
              <div className="form-two-columns">
                <label className="form-field">
                  <span>Source</span>
                  <Select value={source} onValueChange={(v) => setSource(v as "roll" | "remnant")}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="roll">Thana</SelectItem>
                      <SelectItem value="remnant">Leftover</SelectItem>
                    </SelectContent>
                  </Select>
                </label>
                <label className="form-field">
                  <span>Thana / Leftover</span>
                  <Select value={sourceId} onValueChange={setSourceId}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {source === "roll"
                        ? snapshot.rolls
                            .filter((r) => isRollUsable(r) && r.remainingMeters > 0 && (!resolving.hold?.fabricId || r.fabricId === resolving.hold.fabricId))
                            .map((r) => <SelectItem key={r.id} value={r.id}>{r.id} ({r.remainingMeters} m)</SelectItem>)
                        : snapshot.remnants
                            .filter((r) => r.remainingMeters > 0 && (!resolving.hold?.fabricId || r.fabricId === resolving.hold.fabricId))
                            .map((r) => <SelectItem key={r.id} value={r.id}>{r.id} ({r.remainingMeters} m)</SelectItem>)}
                    </SelectContent>
                  </Select>
                </label>
              </div>
              <label className="form-field">
                <span>Replacement meters</span>
                <input type="number" min="0.1" step="0.1" value={meters} onChange={(e) => setMeters(e.currentTarget.value)} required />
              </label>
              <div className="dialog-footer">
                <Button type="button" variant="outline" className="button-muted" onClick={() => setResolving(null)}>Cancel</Button>
                <Button type="submit" className="button-primary">Resolve hold</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function AssignmentDialog({
  snapshot,
  initialBundleId,
  onClose,
  transact,
}: {
  snapshot: DemoSnapshot;
  initialBundleId?: string;
  onClose: () => void;
  transact: TransactFn;
}) {
  const unassignedBundles = snapshot.bundles.filter((b) => !b.assignmentId);
  const [bundleId, setBundleId] = useState(initialBundleId ?? unassignedBundles[0]?.id ?? "");
  const [workerId, setWorkerId] = useState(snapshot.workers[0]?.id ?? "");
  const [dueDate, setDueDate] = useState(() => new Date(Date.now() + 5 * 86400000).toISOString().slice(0, 10));

  const selectedBundle = unassignedBundles.find((b) => b.id === bundleId);
  const lot = snapshot.lots.find((l) => l.id === selectedBundle?.lotId);
  const design = snapshot.designs.find((d) => d.id === lot?.designId);
  const combo = design?.combinations.find((c) => c.id === selectedBundle?.combinationId);
  const perPiece = combo?.fabrics.reduce((s, f) => s + f.metersPerPiece, 0) ?? design?.consumption ?? 1.5;
  const defaultMeters = selectedBundle ? Math.round(selectedBundle.garmentIds.length * perPiece * 10) / 10 : 0;
  const [metersGiven, setMetersGiven] = useState(String(defaultMeters || 10));

  const handleBundleChange = (id: string) => {
    setBundleId(id);
    const b = unassignedBundles.find((item) => item.id === id);
    if (b) {
      const l = snapshot.lots.find((lotItem) => lotItem.id === b.lotId);
      const d = snapshot.designs.find((des) => des.id === l?.designId);
      const c = d?.combinations.find((cb) => cb.id === b.combinationId);
      const mpp = c?.fabrics.reduce((s, f) => s + f.metersPerPiece, 0) ?? d?.consumption ?? 1.5;
      setMetersGiven(String(Math.round(b.garmentIds.length * mpp * 10) / 10));
    }
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    transact(() => {
      createAssignment({ bundleId, workerId, metersGiven: Number(metersGiven), dueDate });
      onClose();
    }, "Bundle assigned to karigar");
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="dialog-card" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <div>
            <span className="eyebrow">PRODUCTION · ASSIGNMENT</span>
            <h3>Assign bundle to karigar</h3>
          </div>
          <button className="icon-button" onClick={onClose}>✕</button>
        </div>
        <form className="dialog-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Unassigned bundle</span>
            <Select value={bundleId} onValueChange={handleBundleChange}>
              <SelectTrigger><SelectValue placeholder="No unassigned bundles" /></SelectTrigger>
              <SelectContent>
                {unassignedBundles.map((b) => (
                  <SelectItem key={b.id} value={b.id}>
                    {b.id} · {b.lotId} · {b.size} ({b.garmentIds.length} pcs)
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
          <label className="form-field">
            <span>Karigar</span>
            <Select value={workerId} onValueChange={setWorkerId}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {snapshot.workers.map((w) => (
                  <SelectItem key={w.id} value={w.id}>{w.name} · {w.skill}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
          <div className="form-two-columns">
            <label className="form-field">
              <span>Meters allocated</span>
              <input type="number" min="0.1" step="0.1" value={metersGiven} onChange={(e) => setMetersGiven(e.currentTarget.value)} required />
            </label>
            <label className="form-field">
              <span>Due date</span>
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.currentTarget.value)} required />
            </label>
          </div>
          <div className="dialog-footer">
            <Button type="button" variant="outline" className="button-muted" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="button-primary" disabled={!bundleId}>Assign bundle</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function ProductionDialog({
  snapshot,
  onClose,
  transact,
}: {
  snapshot: DemoSnapshot;
  onClose: () => void;
  transact: TransactFn;
}) {
  const [assignmentId, setAssignmentId] = useState(snapshot.assignments[0]?.id ?? "");
  const [wastageMeters, setWastageMeters] = useState("0");
  const [wastageTag, setWastageTag] = useState<"Measured" | "Estimated">("Measured");
  const [returnedMeters, setReturnedMeters] = useState("0");
  const [returnedFabricId, setReturnedFabricId] = useState("");
  const [defectReason, setDefectReason] = useState<DefectReason>("Stitching error");
  const [defectFabricId, setDefectFabricId] = useState("");
  const [notes, setNotes] = useState("");
  const [goodIds, setGoodIds] = useState<string[]>([]);
  const [defectIds, setDefectIds] = useState<string[]>([]);

  const assignment = snapshot.assignments.find((a) => a.id === assignmentId);
  const lot = snapshot.lots.find((l) => l.id === assignment?.lotId);
  const design = snapshot.designs.find((d) => d.id === lot?.designId);
  const bundle = snapshot.bundles.find((b) => b.id === assignment?.bundleId);
  const combo = design?.combinations.find((c) => c.id === bundle?.combinationId);
  const comboFabricIds = combo?.fabrics.map((f) => f.fabricId) ?? [];
  const lotFabricIds = [...new Set(lot?.fabricIssues.map((fi) => fi.fabricId) ?? [])];
  const bundleGarments = snapshot.garments.filter(
    (g) => bundle?.garmentIds.includes(g.id) && g.stage === "Stitching" && !g.hold,
  );

  const toggleGood = (id: string) => {
    setDefectIds((prev) => prev.filter((x) => x !== id));
    setGoodIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const toggleDefect = (id: string) => {
    setGoodIds((prev) => prev.filter((x) => x !== id));
    setDefectIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    transact(() => {
      recordProduction({
        assignmentId,
        piecesCompleted: goodIds.length,
        defects: defectIds.length,
        wastageMeters: Number(wastageMeters),
        wastageTag,
        returnedMeters: Number(returnedMeters),
        defectReason,
        ...(defectReason === "Fabric fault" && defectIds.length > 0 && comboFabricIds.length > 1
          ? { defectFabricId: defectFabricId || comboFabricIds[0] }
          : {}),
        ...(Number(returnedMeters) > 0 && lotFabricIds.length > 1
          ? { returnedFabricId: returnedFabricId || lotFabricIds[0] }
          : {}),
        notes,
        ...(bundleGarments.length > 0 ? { goodGarmentIds: goodIds, defectiveGarmentIds: defectIds } : {}),
      });
      onClose();
    }, "Production recorded");
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="dialog-card" style={{ maxWidth: "40rem" }} onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <div>
            <span className="eyebrow">PRODUCTION · DAILY ENTRY</span>
            <h3>Record stitching shift</h3>
          </div>
          <button className="icon-button" onClick={onClose}>✕</button>
        </div>
        <form className="dialog-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Assignment</span>
            <Select value={assignmentId} onValueChange={(v) => { setAssignmentId(v); setGoodIds([]); setDefectIds([]); }}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {snapshot.assignments.map((a) => {
                  const w = snapshot.workers.find((wk) => wk.id === a.workerId);
                  return (
                    <SelectItem key={a.id} value={a.id}>
                      {w?.name ?? a.workerId} · {a.lotId} {a.bundleId ? `(${a.bundleId})` : ""}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>
          </label>

          {bundleGarments.length > 0 && (
            <div className="form-field">
              <span>Select garments ({goodIds.length} good, {defectIds.length} defective)</span>
              <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem", maxHeight: "10rem", overflowY: "auto" }}>
                {bundleGarments.map((g) => (
                  <div key={g.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.85rem", padding: "0.25rem 0.4rem", background: "var(--muted)", borderRadius: "0.35rem" }}>
                    <span><strong>{g.id}</strong> · {g.size}</span>
                    <div style={{ display: "flex", gap: "0.4rem" }}>
                      <button type="button" className="filter-button" style={goodIds.includes(g.id) ? { background: "var(--primary)", color: "#fff" } : undefined} onClick={() => toggleGood(g.id)}>
                        Good
                      </button>
                      <button type="button" className="filter-button" style={defectIds.includes(g.id) ? { background: "#dc2626", color: "#fff" } : undefined} onClick={() => toggleDefect(g.id)}>
                        Defect
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="form-two-columns">
            <label className="form-field">
              <span>Wastage (m)</span>
              <input type="number" min="0" step="0.1" value={wastageMeters} onChange={(e) => setWastageMeters(e.currentTarget.value)} required />
            </label>
            <label className="form-field">
              <span>Wastage tag</span>
              <Select value={wastageTag} onValueChange={(v) => setWastageTag(v as "Measured" | "Estimated")}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Measured">Measured</SelectItem>
                  <SelectItem value="Estimated">Estimated</SelectItem>
                </SelectContent>
              </Select>
            </label>
          </div>
          <div className="form-two-columns">
            <label className="form-field">
              <span>Returned leftover (m)</span>
              <input type="number" min="0" step="0.1" value={returnedMeters} onChange={(e) => setReturnedMeters(e.currentTarget.value)} required />
            </label>
          <label className="form-field">
            <span>Defect reason</span>
            <Select value={defectReason} onValueChange={(v) => setDefectReason(v as DefectReason)}>
              <SelectTrigger><SelectValue /></SelectTrigger>
              <SelectContent>
                {(["Stitching error", "Fabric fault", "Size issue", "Cutting error", "Other"] as DefectReason[]).map((r) => (
                  <SelectItem key={r} value={r}>{r}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </label>
          {defectReason === "Fabric fault" && defectIds.length > 0 && comboFabricIds.length > 1 && (
            <label className="form-field">
              <span>Which fabric is faulty?</span>
              <Select value={defectFabricId || comboFabricIds[0] || ""} onValueChange={setDefectFabricId}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {comboFabricIds.map((fId) => {
                    const f = snapshot.fabrics.find((fab) => fab.id === fId);
                    return <SelectItem key={fId} value={fId}>{f ? `${f.name} (${f.color})` : fId}</SelectItem>;
                  })}
                </SelectContent>
              </Select>
            </label>
          )}
          {Number(returnedMeters) > 0 && lotFabricIds.length > 1 && (
            <label className="form-field">
              <span>Returned fabric</span>
              <Select value={returnedFabricId || lotFabricIds[0] || ""} onValueChange={setReturnedFabricId}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {lotFabricIds.map((fId) => {
                    const f = snapshot.fabrics.find((fab) => fab.id === fId);
                    return <SelectItem key={fId} value={fId}>{f ? `${f.name} (${f.color})` : fId}</SelectItem>;
                  })}
                </SelectContent>
              </Select>
            </label>
          )}
          </div>
          <label className="form-field">
            <span>Notes</span>
            <input value={notes} onChange={(e) => setNotes(e.currentTarget.value)} placeholder="Optional shift notes" />
          </label>
          <div className="dialog-footer">
            <Button type="button" variant="outline" className="button-muted" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="button-primary"><Plus size={14} /> Save production</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
