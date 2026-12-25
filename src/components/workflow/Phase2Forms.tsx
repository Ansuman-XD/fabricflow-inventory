import { Check, Plus, Trash2, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  addPurchase,
  confirmInspection,
  inspectRoll,
  isRollUsable,
  type DemoSnapshot,
  type FabricDefectReason,
} from "@/services/data";

type TransactFn = (action: () => unknown, message: string) => void;

const DEFECT_REASONS: FabricDefectReason[] = [
  "weaving defect",
  "tear",
  "hole",
  "structural damage",
  "other",
];

export function PurchaseDialog({
  snapshot,
  onClose,
  transact,
}: {
  snapshot: DemoSnapshot;
  onClose: () => void;
  transact: TransactFn;
}) {
  const [supplierId, setSupplierId] = useState(snapshot.suppliers[0]?.id ?? "");
  const [invoiceNo, setInvoiceNo] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [lines, setLines] = useState<Array<{ fabricId: string; rollsText: string }>>([
    { fabricId: snapshot.fabrics[0]?.id ?? "", rollsText: "" },
  ]);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const parsedLines = lines.map((line) => ({
      fabricId: line.fabricId,
      rolls: line.rollsText
        .split(/[,\s]+/)
        .map((v) => Number(v.trim()))
        .filter((v) => !Number.isNaN(v) && v > 0),
    }));
    transact(() => {
      addPurchase({ supplierId, invoiceNo, date, lines: parsedLines });
      onClose();
    }, "Purchase recorded · pending incoming inspection");
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="dialog-card" style={{ maxWidth: "40rem" }} onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <div>
            <span className="eyebrow">INVENTORY · RECEIVING</span>
            <h3>Record a fabric purchase</h3>
          </div>
          <button className="icon-button" onClick={onClose}>✕</button>
        </div>
        <form className="dialog-form" onSubmit={handleSubmit}>
          <div className="form-two-columns">
            <label className="form-field">
              <span>Supplier</span>
              <Select value={supplierId} onValueChange={setSupplierId}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {snapshot.suppliers.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.code} · {s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
            <label className="form-field">
              <span>Invoice number</span>
              <input value={invoiceNo} onChange={(e) => setInvoiceNo(e.currentTarget.value)} placeholder="e.g. INV-26-305" required />
            </label>
          </div>
          <label className="form-field">
            <span>Received on</span>
            <input type="date" value={date} onChange={(e) => setDate(e.currentTarget.value)} required />
          </label>

          <div className="form-field">
            <span>Fabric lines (thana lengths in meters)</span>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.6rem" }}>
              {lines.map((line, idx) => (
                <div key={idx} style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                  <Select
                    value={line.fabricId}
                    onValueChange={(val) =>
                      setLines((prev) => prev.map((l, i) => (i === idx ? { ...l, fabricId: val } : l)))
                    }
                  >
                    <SelectTrigger style={{ flex: 1 }}><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {snapshot.fabrics.map((f) => (
                        <SelectItem key={f.id} value={f.id}>{f.name} · {f.color}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <input
                    style={{ flex: 1 }}
                    value={line.rollsText}
                    onChange={(e) =>
                      setLines((prev) => prev.map((l, i) => (i === idx ? { ...l, rollsText: e.currentTarget.value } : l)))
                    }
                    placeholder="e.g. 45, 52, 48"
                    required
                  />
                  {lines.length > 1 && (
                    <button
                      type="button"
                      className="icon-button"
                      onClick={() => setLines((prev) => prev.filter((_, i) => i !== idx))}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                className="button-muted small-outline"
                onClick={() => setLines((prev) => [...prev, { fabricId: snapshot.fabrics[0]?.id ?? "", rollsText: "" }])}
              >
                <Plus size={14} /> Add fabric line
              </Button>
            </div>
          </div>

          <div className="dialog-footer">
            <Button type="button" variant="outline" className="button-muted" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="button-primary">Save purchase</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function FabricCheckingTab({
  snapshot,
  transact,
}: {
  snapshot: DemoSnapshot;
  transact: TransactFn;
}) {
  const deliveriesMap = new Map<string, typeof snapshot.rolls>();
  for (const roll of snapshot.rolls) {
    if (roll.invoiceNo === "OPENING") continue;
    const key = `${roll.invoiceNo}::${roll.supplierId}`;
    const list = deliveriesMap.get(key) ?? [];
    list.push(roll);
    deliveriesMap.set(key, list);
  }
  const deliveries = [...deliveriesMap.entries()].map(([key, rolls]) => {
    const [invoiceNo = "", supplierId = ""] = key.split("::");
    const procured = rolls.length;
    const rejected = rolls.filter((r) => r.colorCheck.result === "Rejected" || r.fabricCheck.result === "Rejected").length;
    const accepted = rolls.filter((r) => r.colorCheck.result === "Accepted" && r.fabricCheck.result === "Accepted").length;
    const pending = procured - rejected - accepted;
    const confirmed = rolls.some((r) => Boolean(r.confirmedAt)) && pending === 0;
    return { key, invoiceNo, supplierId, rolls, procured, rejected, accepted, pending, confirmed };
  });

  const [selectedKey, setSelectedKey] = useState<string>(deliveries[0]?.key ?? "");
  const [rejectState, setRejectState] = useState<{ rollId: string; check: "color" | "fabric" } | null>(null);
  const [reason, setReason] = useState<FabricDefectReason>("weaving defect");
  const [notes, setNotes] = useState("");

  const active = deliveries.find((d) => d.key === selectedKey) ?? deliveries[0];

  const acceptAllPending = () => {
    if (!active) return;
    transact(() => {
      for (const roll of active.rolls) {
        if (roll.confirmedAt) continue;
        if (roll.colorCheck.result === "Pending") {
          inspectRoll({ rollId: roll.id, check: "color", result: "Accepted" });
        }
        if (roll.colorCheck.result !== "Rejected" && roll.fabricCheck.result === "Pending") {
          inspectRoll({ rollId: roll.id, check: "fabric", result: "Accepted" });
        }
      }
    }, "All pending checks accepted");
  };

  const submitReject = (event: FormEvent) => {
    event.preventDefault();
    if (!rejectState) return;
    transact(() => {
      inspectRoll({
        rollId: rejectState.rollId,
        check: rejectState.check,
        result: "Rejected",
        ...(rejectState.check === "fabric" ? { reason } : {}),
        notes,
      });
      setRejectState(null);
      setNotes("");
    }, "Thana rejected");
  };

  return (
    <div className="page-stack">
      <div className="panel fabric-table-panel">
        <div className="table-heading">
          <div>
            <span className="eyebrow">INCOMING DELIVERIES</span>
            <h3>Fabric checking <span className="count-pill">{deliveries.length} deliveries</span></h3>
          </div>
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>INVOICE</th>
                <th>SUPPLIER</th>
                <th>SUMMARY</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>
            <tbody>
              {deliveries.map((d) => {
                const supplier = snapshot.suppliers.find((s) => s.id === d.supplierId);
                return (
                  <tr key={d.key} style={active?.key === d.key ? { background: "var(--muted)" } : undefined}>
                    <td><strong>{d.invoiceNo}</strong></td>
                    <td>{supplier ? `${supplier.code} · ${supplier.name}` : d.supplierId}</td>
                    <td>
                      <strong>{d.procured}</strong> procured · <strong>{d.rejected}</strong> rejected · <strong>{d.accepted}</strong> accepted
                      {d.pending > 0 && <span className="table-sub-text">{d.pending} pending</span>}
                    </td>
                    <td>
                      <span className={`status-badge ${d.confirmed ? "status-completed" : d.pending === 0 ? "status-in-progress" : "status-planned"}`}>
                        {d.confirmed ? "Confirmed" : d.pending === 0 ? "Ready to confirm" : "Pending"}
                      </span>
                    </td>
                    <td style={{ display: "flex", gap: "0.4rem" }}>
                      <button className="filter-button" onClick={() => setSelectedKey(d.key)}>Inspect</button>
                      {!d.confirmed && d.pending === 0 && (
                        <Button
                          className="button-primary"
                          onClick={() => transact(() => confirmInspection(d.invoiceNo, d.supplierId), `Delivery ${d.invoiceNo} confirmed`)}
                        >
                          Confirm
                        </Button>
                      )}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {active && (
        <div className="panel fabric-table-panel">
          <div className="table-heading">
            <div>
              <span className="eyebrow">THANA-BY-THANA INSPECTION</span>
              <h3>{active.invoiceNo} · {active.procured} procured, {active.rejected} rejected, {active.accepted} accepted</h3>
            </div>
            <div className="table-tools">
              {active.pending > 0 && (
                <Button variant="outline" className="button-muted" onClick={acceptAllPending}>
                  <Check size={15} /> Accept all pending
                </Button>
              )}
              {!active.confirmed && active.pending === 0 && (
                <Button className="button-primary" onClick={() => transact(() => confirmInspection(active.invoiceNo, active.supplierId), `Delivery ${active.invoiceNo} confirmed`)}>
                  Confirm inspection
                </Button>
              )}
            </div>
          </div>

          <div className="table-scroll">
            <table className="data-table">
              <thead>
                <tr>
                  <th>THANA</th>
                  <th>FABRIC</th>
                  <th>METERS</th>
                  <th>COLOUR CHECK</th>
                  <th>FABRIC CHECK</th>
                  <th>USABLE</th>
                </tr>
              </thead>
              <tbody>
                {active.rolls.map((roll) => {
                  const fabric = snapshot.fabrics.find((f) => f.id === roll.fabricId);
                  return (
                    <tr key={roll.id}>
                      <td><strong>{roll.id}</strong></td>
                      <td>{fabric?.name ?? roll.fabricId} <span className="table-sub-text">{fabric?.category}</span></td>
                      <td>{roll.originalMeters} m</td>
                      <td>
                        {roll.colorCheck.result === "Pending" ? (
                          <div style={{ display: "flex", gap: "0.3rem" }}>
                            <button className="filter-button" onClick={() => transact(() => inspectRoll({ rollId: roll.id, check: "color", result: "Accepted" }), `${roll.id} colour accepted`)}>
                              <Check size={13} /> Accept
                            </button>
                            <button className="filter-button" onClick={() => setRejectState({ rollId: roll.id, check: "color" })}>
                              <X size={13} /> Reject
                            </button>
                          </div>
                        ) : (
                          <span className={`status-badge ${roll.colorCheck.result === "Accepted" ? "status-completed" : "status-closed"}`}>
                            {roll.colorCheck.result}
                          </span>
                        )}
                      </td>
                      <td>
                        {roll.colorCheck.result === "Rejected" ? (
                          <span className="table-sub-text">Skipped (colour rejected)</span>
                        ) : roll.colorCheck.result === "Pending" ? (
                          <span className="table-sub-text">Waiting for colour</span>
                        ) : roll.fabricCheck.result === "Pending" ? (
                          <div style={{ display: "flex", gap: "0.3rem" }}>
                            <button className="filter-button" onClick={() => transact(() => inspectRoll({ rollId: roll.id, check: "fabric", result: "Accepted" }), `${roll.id} fabric accepted`)}>
                              <Check size={13} /> Accept
                            </button>
                            <button className="filter-button" onClick={() => setRejectState({ rollId: roll.id, check: "fabric" })}>
                              <X size={13} /> Reject
                            </button>
                          </div>
                        ) : (
                          <div>
                            <span className={`status-badge ${roll.fabricCheck.result === "Accepted" ? "status-completed" : "status-closed"}`}>
                              {roll.fabricCheck.result}
                            </span>
                            {roll.fabricCheck.reason && <span className="table-sub-text">{roll.fabricCheck.reason}</span>}
                          </div>
                        )}
                      </td>
                      <td>{isRollUsable(roll) ? "Yes" : "No"}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {rejectState && (
        <div className="modal-backdrop" onClick={() => setRejectState(null)}>
          <div className="dialog-card" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <div>
                <span className="eyebrow">REJECT THANA</span>
                <h3>{rejectState.rollId} · {rejectState.check === "color" ? "Colour check" : "Fabric check"}</h3>
              </div>
              <button className="icon-button" onClick={() => setRejectState(null)}>✕</button>
            </div>
            <form className="dialog-form" onSubmit={submitReject}>
              {rejectState.check === "fabric" && (
                <label className="form-field">
                  <span>Defect reason</span>
                  <Select value={reason} onValueChange={(v) => setReason(v as FabricDefectReason)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {DEFECT_REASONS.map((r) => (
                        <SelectItem key={r} value={r}>{r}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </label>
              )}
              <label className="form-field">
                <span>Notes</span>
                <input value={notes} onChange={(e) => setNotes(e.currentTarget.value)} placeholder="Optional inspection notes" />
              </label>
              <div className="dialog-footer">
                <Button type="button" variant="outline" className="button-muted" onClick={() => setRejectState(null)}>Cancel</Button>
                <Button type="submit" className="button-primary">Confirm rejection</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
