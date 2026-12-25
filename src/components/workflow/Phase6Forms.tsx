import { Check, RefreshCcw, X } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  completeIroning,
  completeRework,
  recordQc,
  type DemoSnapshot,
  type Garment,
  type QcChecks,
} from "@/services/data";

type TransactFn = (action: () => unknown, message: string) => void;

const ALL_OK: QcChecks = {
  stitching: true,
  looseThreads: true,
  buttonSecurity: true,
  sizingAccuracy: true,
  fabricDefects: true,
};

export function FinalQcTab({
  snapshot,
  transact,
}: {
  snapshot: DemoSnapshot;
  transact: TransactFn;
}) {
  const isOwner = snapshot.user.role === "owner";
  const waiting = snapshot.garments.filter((g) => g.stage === "Final QC" && !g.hold);
  const [selected, setSelected] = useState<string[]>([]);
  const [inspectorId, setInspectorId] = useState(snapshot.workers.find((w) => w.skill === "Quality check")?.id ?? snapshot.workers[0]?.id ?? "");
  const [failGarment, setFailGarment] = useState<Garment | null>(null);
  const [passTargets, setPassTargets] = useState<string[] | null>(null);
  const [passChecks, setPassChecks] = useState<QcChecks>({ ...ALL_OK });
  const [checks, setChecks] = useState<QcChecks>({ ...ALL_OK });
  const [reasons, setReasons] = useState("");
  const [notes, setNotes] = useState("");
  const [returnTo, setReturnTo] = useState<"Stitching" | "Hemming">("Stitching");

  const toggle = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const passSelected = () => {
    setPassChecks({ ...ALL_OK });
    setPassTargets([...selected]);
  };

  const confirmPass = (e: FormEvent) => {
    e.preventDefault();
    if (!passTargets?.length) return;
    transact(() => {
      for (const gId of passTargets) {
        recordQc({ garmentId: gId, inspectorId, checks: passChecks, result: "Pass" });
      }
      setSelected((prev) => prev.filter((id) => !passTargets.includes(id)));
      setPassTargets(null);
    }, `${passTargets.length} garment(s) passed Final QC`);
  };

  const submitFail = (e: FormEvent) => {
    e.preventDefault();
    if (!failGarment) return;
    transact(() => {
      recordQc({
        garmentId: failGarment.id,
        inspectorId,
        checks,
        result: "Fail",
        reasons,
        notes,
        returnTo,
      });
      setFailGarment(null);
      setReasons("");
      setNotes("");
    }, `${failGarment.id} failed QC · sent to ${returnTo}`);
  };

  return (
    <div className="panel fabric-table-panel">
      <div className="table-heading">
        <div>
          <span className="eyebrow">QUALITY GATE · FINAL QC</span>
          <h3>Garments in Final QC <span className="count-pill">{waiting.length} waiting</span></h3>
        </div>
        {isOwner && (
          <div className="table-tools" style={{ gap: "0.5rem" }}>
            <Select value={inspectorId} onValueChange={setInspectorId}>
              <SelectTrigger style={{ width: "12rem" }}><SelectValue /></SelectTrigger>
              <SelectContent>
                {snapshot.workers.map((w) => (
                  <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button className="button-primary" disabled={!selected.length} onClick={passSelected}>
              <Check size={15} /> Pass selected ({selected.length})
            </Button>
          </div>
        )}
      </div>

      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>SELECT</th>
              <th>GARMENT</th>
              <th>WORK ORDER</th>
              <th>SIZE</th>
              <th>REWORKS</th>
              {isOwner && <th>ACTIONS</th>}
            </tr>
          </thead>
          <tbody>
            {waiting.map((g) => (
              <tr key={g.id}>
                <td>
                  <input type="checkbox" checked={selected.includes(g.id)} onChange={() => toggle(g.id)} />
                </td>
                <td><strong>{g.id}</strong></td>
                <td>{g.lotId}</td>
                <td>{g.size}</td>
                <td>{g.reworkCount}</td>
                {isOwner && (
                  <td style={{ display: "flex", gap: "0.35rem" }}>
                    <button
                      className="filter-button"
                      onClick={() => { setPassChecks({ ...ALL_OK }); setPassTargets([g.id]); }}
                    >
                      <Check size={13} /> Pass
                    </button>
                    <button
                      className="filter-button"
                      onClick={() => { setChecks({ ...ALL_OK, stitching: false }); setFailGarment(g); }}
                    >
                      <X size={13} /> Fail
                    </button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {passTargets && (
        <div className="modal-backdrop" onClick={(e) => { if (e.currentTarget === e.target) setPassTargets(null); }}>
          <div className="dialog-card" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <div>
                <span className="eyebrow">FINAL QC · CONFIRM PASS</span>
                <h3>Confirm 5-point checklist ({passTargets.length} garment{passTargets.length === 1 ? "" : "s"})</h3>
              </div>
              <button className="icon-button" onClick={() => setPassTargets(null)}>✕</button>
            </div>
            <form className="dialog-form" onSubmit={confirmPass}>
              <div className="form-field">
                <span>All five checks must be confirmed OK</span>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem", fontSize: "0.85rem" }}>
                  {(
                    [
                      ["stitching", "Stitching"],
                      ["looseThreads", "Loose threads"],
                      ["buttonSecurity", "Button security"],
                      ["sizingAccuracy", "Sizing accuracy"],
                      ["fabricDefects", "Fabric defects"],
                    ] as const
                  ).map(([key, label]) => (
                    <label key={key} style={{ display: "flex", alignItems: "center", gap: "0.4rem", cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        style={{ width: "auto", margin: 0 }}
                        checked={passChecks[key]}
                        onChange={(e) => setPassChecks((prev) => ({ ...prev, [key]: e.currentTarget.checked }))}
                      />
                      {label} OK
                    </label>
                  ))}
                </div>
              </div>
              <div className="dialog-footer">
                <Button type="button" variant="outline" className="button-muted" onClick={() => setPassTargets(null)}>Cancel</Button>
                <Button type="submit" className="button-primary">Confirm &amp; pass</Button>
              </div>
            </form>
          </div>
        </div>
      )}

      {failGarment && (
        <div className="modal-backdrop" onClick={(e) => { if (e.currentTarget === e.target) setFailGarment(null); }}>
          <div className="dialog-card" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <div>
                <span className="eyebrow">{failGarment.id} · QC FAIL</span>
                <h3>Record QC failure</h3>
              </div>
              <button className="icon-button" onClick={() => setFailGarment(null)}>✕</button>
            </div>
            <form className="dialog-form" onSubmit={submitFail}>
              <div className="form-field">
                <span>Checklist</span>
                <div style={{ display: "flex", flexDirection: "column", gap: "0.35rem", fontSize: "0.85rem" }}>
                  {(
                    [
                      ["stitching", "Stitching"],
                      ["looseThreads", "Loose threads"],
                      ["buttonSecurity", "Button security"],
                      ["sizingAccuracy", "Sizing accuracy"],
                      ["fabricDefects", "Fabric defects"],
                    ] as const
                  ).map(([key, label]) => (
                    <label key={key} style={{ display: "flex", alignItems: "center", gap: "0.4rem", cursor: "pointer" }}>
                      <input
                        type="checkbox"
                        style={{ width: "auto", margin: 0 }}
                        checked={checks[key]}
                        onChange={(e) => setChecks((prev) => ({ ...prev, [key]: e.currentTarget.checked }))}
                      />
                      {label} OK
                    </label>
                  ))}
                </div>
              </div>
              <div className="form-two-columns">
                <label className="form-field">
                  <span>Return to</span>
                  <Select value={returnTo} onValueChange={(v) => setReturnTo(v as "Stitching" | "Hemming")}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Stitching">Stitching</SelectItem>
                      <SelectItem value="Hemming">Hemming</SelectItem>
                    </SelectContent>
                  </Select>
                </label>
                <label className="form-field">
                  <span>Failure reason</span>
                  <input value={reasons} onChange={(e) => setReasons(e.currentTarget.value)} placeholder="e.g. Open seam" required />
                </label>
              </div>
              <label className="form-field">
                <span>Notes</span>
                <input value={notes} onChange={(e) => setNotes(e.currentTarget.value)} placeholder="Optional notes" />
              </label>
              <div className="dialog-footer">
                <Button type="button" variant="outline" className="button-muted" onClick={() => setFailGarment(null)}>Cancel</Button>
                <Button type="submit" className="button-primary">Fail &amp; return</Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function ReworkTab({
  snapshot,
  transact,
}: {
  snapshot: DemoSnapshot;
  transact: TransactFn;
}) {
  const isOwner = snapshot.user.role === "owner";
  const reworkGarments = snapshot.garments.filter((g) => g.stage === "Stitching" && g.reworkCount > 0);
  const [workerId, setWorkerId] = useState(snapshot.workers[0]?.id ?? "");

  return (
    <div className="panel fabric-table-panel">
      <div className="table-heading">
        <div>
          <span className="eyebrow">CORRECTIONS</span>
          <h3>Rework queue <span className="count-pill">{reworkGarments.length} garments</span></h3>
        </div>
        {isOwner && (
          <Select value={workerId} onValueChange={setWorkerId}>
            <SelectTrigger style={{ width: "12rem" }}><SelectValue /></SelectTrigger>
            <SelectContent>
              {snapshot.workers.map((w) => (
                <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>GARMENT</th>
              <th>WORK ORDER</th>
              <th>SIZE</th>
              <th>REWORK COUNT</th>
              {isOwner && <th>ACTION</th>}
            </tr>
          </thead>
          <tbody>
            {reworkGarments.map((g) => (
              <tr key={g.id}>
                <td><strong>{g.id}</strong></td>
                <td>{g.lotId}</td>
                <td>{g.size}</td>
                <td>{g.reworkCount}</td>
                {isOwner && (
                  <td>
                    <Button className="button-primary" onClick={() => transact(() => completeRework(g.id, workerId), `${g.id} rework completed · moved to Hemming`)}>
                      <RefreshCcw size={14} /> Complete rework
                    </Button>
                  </td>
                )}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

export function IroningTab({
  snapshot,
  transact,
}: {
  snapshot: DemoSnapshot;
  transact: TransactFn;
}) {
  const isOwner = snapshot.user.role === "owner";
  const waiting = snapshot.garments.filter((g) => g.stage === "Ironing" && !g.hold);
  const [selected, setSelected] = useState<string[]>([]);
  const [workerId, setWorkerId] = useState(snapshot.workers[0]?.id ?? "");
  const [pressedAndFolded, setPressedAndFolded] = useState(false);

  const toggle = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="panel fabric-table-panel">
      <div className="table-heading">
        <div>
          <span className="eyebrow">FINISHING · IRONING</span>
          <h3>Garments ready for ironing <span className="count-pill">{waiting.length} waiting</span></h3>
        </div>
        {isOwner && (
          <div className="table-tools" style={{ gap: "0.5rem", flexWrap: "wrap" }}>
            <label style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem", fontSize: "0.85rem", cursor: "pointer" }}>
              <input type="checkbox" checked={pressedAndFolded} onChange={(e) => setPressedAndFolded(e.currentTarget.checked)} />
              Pressed and folded
            </label>
            <Select value={workerId} onValueChange={setWorkerId}>
              <SelectTrigger style={{ width: "12rem" }}><SelectValue /></SelectTrigger>
              <SelectContent>
                {snapshot.workers.map((w) => (
                  <SelectItem key={w.id} value={w.id}>{w.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button
              className="button-primary"
              disabled={!selected.length}
              onClick={() =>
                transact(() => {
                  completeIroning({ garmentIds: selected, workerId, pressedAndFolded });
                  setSelected([]);
                  setPressedAndFolded(false);
                }, `${selected.length} garment(s) moved to Tagging`)
              }
            >
              <Check size={15} /> Complete ironing ({selected.length})
            </Button>
          </div>
        )}
      </div>

      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>SELECT</th>
              <th>GARMENT</th>
              <th>WORK ORDER</th>
              <th>SIZE</th>
            </tr>
          </thead>
          <tbody>
            {waiting.map((g) => (
              <tr key={g.id}>
                <td>
                  <input type="checkbox" checked={selected.includes(g.id)} onChange={() => toggle(g.id)} />
                </td>
                <td><strong>{g.id}</strong></td>
                <td>{g.lotId}</td>
                <td>{g.size}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
