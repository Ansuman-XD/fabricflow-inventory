import { Archive, Check, PackagePlus, Plus } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  addAccessory,
  addMaterialCategory,
  completeHemming,
  receiveAccessory,
  retireAccessory,
  retireMaterialCategory,
  updateAccessory,
  updateMaterialCategory,
  type Accessory,
  type DemoSnapshot,
} from "@/services/data";

type TransactFn = (action: () => unknown, message: string) => void;

export function TrimsAccessoriesTab({
  snapshot,
  transact,
}: {
  snapshot: DemoSnapshot;
  transact: TransactFn;
}) {
  const isOwner = snapshot.user.role === "owner";
  const [catName, setCatName] = useState("");
  const [catParent, setCatParent] = useState("__none__");
  const [accModal, setAccModal] = useState<{ open: boolean; item: Accessory | null }>({ open: false, item: null });
  const [receiveModal, setReceiveModal] = useState<Accessory | null>(null);

  const activeCategories = snapshot.materialCategories.filter((c) => c.active);
  const activeAccessories = snapshot.accessories.filter((a) => a.active);

  const handleAddCat = (e: FormEvent) => {
    e.preventDefault();
    transact(() => {
      addMaterialCategory({ name: catName, ...(catParent !== "__none__" ? { parentId: catParent } : {}) });
      setCatName("");
    }, "Category added");
  };

  return (
    <div className="page-stack">
      <div className="panel fabric-table-panel">
        <div className="table-heading">
          <div>
            <span className="eyebrow">TRIMS &amp; ACCESSORIES</span>
            <h3>Stock &amp; low-stock alerts <span className="count-pill">{activeAccessories.length} active</span></h3>
          </div>
          {isOwner && (
            <Button className="button-primary" onClick={() => setAccModal({ open: true, item: null })}>
              <Plus size={15} /> Add accessory
            </Button>
          )}
        </div>
        <div className="table-scroll">
          <table className="data-table">
            <thead>
              <tr>
                <th>ITEM</th>
                <th>CATEGORY</th>
                <th>SPEC</th>
                <th>IN STOCK</th>
                <th>STATUS</th>
                {isOwner && <th>ACTIONS</th>}
              </tr>
            </thead>
            <tbody>
              {activeAccessories.map((item) => {
                const cat = snapshot.materialCategories.find((c) => c.id === item.categoryId);
                const low = item.quantity < item.threshold;
                const spec = [item.designCode, item.color, item.shade].filter(Boolean).join(" · ") || "—";
                return (
                  <tr key={item.id}>
                    <td><strong>{item.name}</strong></td>
                    <td>{cat?.name ?? item.categoryId}</td>
                    <td>{spec}</td>
                    <td>
                      <strong className={low ? "low-stock-value" : ""}>{item.quantity} {item.unit}</strong>
                      <span className="table-sub-text">min {item.threshold}</span>
                    </td>
                    <td>
                      <span className={low ? "stock-low-tag" : "stock-ok-tag"}>{low ? "Low stock" : "Healthy"}</span>
                    </td>
                    {isOwner && (
                      <td style={{ display: "flex", gap: "0.35rem" }}>
                        <button className="filter-button" onClick={() => setReceiveModal(item)}>
                          <PackagePlus size={13} /> Receive
                        </button>
                        <button className="filter-button" onClick={() => setAccModal({ open: true, item })}>
                          Edit
                        </button>
                        <button className="filter-button" onClick={() => transact(() => retireAccessory(item.id), `${item.name} retired`)}>
                          <Archive size={13} /> Retire
                        </button>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {isOwner && (
        <div className="panel fabric-table-panel">
          <div className="table-heading">
            <div>
              <span className="eyebrow">MATERIAL CATEGORIES</span>
              <h3>Categories <span className="count-pill">{activeCategories.length} active</span></h3>
            </div>
          </div>
          <form onSubmit={handleAddCat} style={{ display: "flex", gap: "0.5rem", flexWrap: "wrap", marginBottom: "0.75rem" }}>
            <input value={catName} onChange={(e) => setCatName(e.currentTarget.value)} placeholder="New category name" required />
            <Select value={catParent} onValueChange={setCatParent}>
              <SelectTrigger style={{ width: "12rem" }}><SelectValue placeholder="Parent (optional)" /></SelectTrigger>
              <SelectContent>
                <SelectItem value="__none__">Top-level category</SelectItem>
                {activeCategories.filter((c) => !c.parentId).map((c) => (
                  <SelectItem key={c.id} value={c.id}>Under {c.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button type="submit" variant="outline" className="button-muted">
              <Plus size={14} /> Add category
            </Button>
          </form>
          <div style={{ display: "flex", flexWrap: "wrap", gap: "0.4rem" }}>
            {activeCategories.map((c) => (
              <span key={c.id} className="status-badge status-planned" style={{ display: "inline-flex", alignItems: "center", gap: "0.35rem" }}>
                {c.name}
                <button
                  type="button"
                  style={{ background: "none", border: "none", cursor: "pointer", padding: 0, fontSize: "0.75rem" }}
                  onClick={() => {
                    const next = window.prompt("Rename category", c.name);
                    if (next && next.trim()) {
                      transact(() => updateMaterialCategory({ id: c.id, name: next.trim(), ...(c.parentId ? { parentId: c.parentId } : {}) }), "Category renamed");
                    }
                  }}
                  title="Rename category"
                >
                  ✎
                </button>
                <button
                  type="button"
                  style={{ background: "none", border: "none", cursor: "pointer", padding: 0, fontSize: "0.75rem" }}
                  onClick={() => transact(() => retireMaterialCategory(c.id), `${c.name} retired`)}
                  title="Retire category"
                >
                  ✕
                </button>
              </span>
            ))}
          </div>
        </div>
      )}

      {accModal.open && (
        <AccessoryDialog snapshot={snapshot} item={accModal.item} onClose={() => setAccModal({ open: false, item: null })} transact={transact} />
      )}
      {receiveModal && (
        <ReceiveAccessoryDialog snapshot={snapshot} item={receiveModal} onClose={() => setReceiveModal(null)} transact={transact} />
      )}
    </div>
  );
}

function AccessoryDialog({
  snapshot,
  item,
  onClose,
  transact,
}: {
  snapshot: DemoSnapshot;
  item: Accessory | null;
  onClose: () => void;
  transact: TransactFn;
}) {
  const activeCategories = snapshot.materialCategories.filter((c) => c.active);
  const [name, setName] = useState(item?.name ?? "");
  const [categoryId, setCategoryId] = useState(item?.categoryId ?? activeCategories[0]?.id ?? "");
  const [quantity, setQuantity] = useState(String(item?.quantity ?? 0));
  const [unit, setUnit] = useState(item?.unit ?? "pcs");
  const [threshold, setThreshold] = useState(String(item?.threshold ?? 50));
  const [designCode, setDesignCode] = useState(item?.designCode ?? "");
  const [supplierId, setSupplierId] = useState(item?.supplierId ?? snapshot.suppliers[0]?.id ?? "");
  const [color, setColor] = useState(item?.color ?? "");
  const [shade, setShade] = useState(item?.shade ?? "");

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    transact(() => {
      if (item) {
        updateAccessory({ id: item.id, name, categoryId, unit, threshold: Number(threshold), designCode, supplierId, color, shade });
      } else {
        addAccessory({ name, categoryId, quantity: Number(quantity), unit, threshold: Number(threshold), designCode, supplierId, color, shade });
      }
      onClose();
    }, item ? "Accessory updated" : "Accessory added");
  };

  return (
    <div className="modal-backdrop" onClick={(e) => { if (e.currentTarget === e.target) onClose(); }}>
      <div className="dialog-card" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <div>
            <span className="eyebrow">ACCESSORY</span>
            <h3>{item ? `Edit ${item.name}` : "Add accessory"}</h3>
          </div>
          <button className="icon-button" onClick={onClose}>✕</button>
        </div>
        <form className="dialog-form" onSubmit={handleSubmit}>
          <div className="form-two-columns">
            <label className="form-field">
              <span>Name</span>
              <input value={name} onChange={(e) => setName(e.currentTarget.value)} required />
            </label>
            <label className="form-field">
              <span>Category</span>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {activeCategories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>{c.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
          </div>
          <div className="form-two-columns">
            <label className="form-field">
              <span>Unit</span>
              <input value={unit} onChange={(e) => setUnit(e.currentTarget.value)} placeholder="pcs / cones / m" required />
            </label>
            <label className="form-field">
              <span>Low-stock threshold</span>
              <input type="number" min="0" value={threshold} onChange={(e) => setThreshold(e.currentTarget.value)} required />
            </label>
          </div>
          {!item && (
            <label className="form-field">
              <span>Opening quantity</span>
              <input type="number" min="0" step="0.1" value={quantity} onChange={(e) => setQuantity(e.currentTarget.value)} required />
            </label>
          )}
          <div className="form-two-columns">
            <label className="form-field">
              <span>Design code (Buttons)</span>
              <input value={designCode} onChange={(e) => setDesignCode(e.currentTarget.value)} placeholder="e.g. BTN-WD-01" />
            </label>
            <label className="form-field">
              <span>Supplier (Lining)</span>
              <Select value={supplierId} onValueChange={setSupplierId}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {snapshot.suppliers.map((s) => (
                    <SelectItem key={s.id} value={s.id}>{s.code} · {s.name}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
          </div>
          <div className="form-two-columns">
            <label className="form-field">
              <span>Colour (Lining / Threads)</span>
              <input value={color} onChange={(e) => setColor(e.currentTarget.value)} placeholder="e.g. Blue" />
            </label>
            <label className="form-field">
              <span>Shade (Threads)</span>
              <input value={shade} onChange={(e) => setShade(e.currentTarget.value)} placeholder="e.g. Navy" />
            </label>
          </div>
          <div className="dialog-footer">
            <Button type="button" variant="outline" className="button-muted" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="button-primary">{item ? "Save" : "Add accessory"}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function ReceiveAccessoryDialog({
  snapshot,
  item,
  onClose,
  transact,
}: {
  snapshot: DemoSnapshot;
  item: Accessory;
  onClose: () => void;
  transact: TransactFn;
}) {
  const [quantity, setQuantity] = useState("50");
  const [supplierId, setSupplierId] = useState(item.supplierId ?? snapshot.suppliers[0]?.id ?? "");
  const [invoiceNo, setInvoiceNo] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    transact(() => {
      receiveAccessory({ accessoryId: item.id, quantity: Number(quantity), supplierId, invoiceNo, date });
      onClose();
    }, `Received ${quantity} ${item.unit} of ${item.name}`);
  };

  return (
    <div className="modal-backdrop" onClick={(e) => { if (e.currentTarget === e.target) onClose(); }}>
      <div className="dialog-card" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <div>
            <span className="eyebrow">RECEIVE STOCK</span>
            <h3>{item.name}</h3>
          </div>
          <button className="icon-button" onClick={onClose}>✕</button>
        </div>
        <form className="dialog-form" onSubmit={handleSubmit}>
          <div className="form-two-columns">
            <label className="form-field">
              <span>Quantity ({item.unit})</span>
              <input type="number" min="0.1" step="0.1" value={quantity} onChange={(e) => setQuantity(e.currentTarget.value)} required />
            </label>
            <label className="form-field">
              <span>Date</span>
              <input type="date" value={date} onChange={(e) => setDate(e.currentTarget.value)} required />
            </label>
          </div>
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
              <span>Invoice no.</span>
              <input value={invoiceNo} onChange={(e) => setInvoiceNo(e.currentTarget.value)} placeholder="e.g. TRM-205" />
            </label>
          </div>
          <div className="dialog-footer">
            <Button type="button" variant="outline" className="button-muted" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="button-primary">Receive stock</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function HemmingTab({
  snapshot,
  transact,
}: {
  snapshot: DemoSnapshot;
  transact: TransactFn;
}) {
  const isOwner = snapshot.user.role === "owner";
  const waiting = snapshot.garments.filter((g) => g.stage === "Hemming" && !g.hold);
  const [selected, setSelected] = useState<string[]>([]);
  const [workerId, setWorkerId] = useState(snapshot.workers[0]?.id ?? "");

  const toggle = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  const trimPreview = new Map<string, number>();
  for (const gId of selected) {
    const g = waiting.find((item) => item.id === gId);
    if (!g || g.trimsDeducted) continue;
    const lot = snapshot.lots.find((l) => l.id === g.lotId);
    const design = snapshot.designs.find((d) => d.id === lot?.designId);
    for (const t of design?.trims ?? []) {
      trimPreview.set(t.accessoryId, (trimPreview.get(t.accessoryId) ?? 0) + t.quantityPerGarment);
    }
  }

  return (
    <div className="panel fabric-table-panel">
      <div className="table-heading">
        <div>
          <span className="eyebrow">FINISHING · HEMMING</span>
          <h3>Garments waiting for hemming <span className="count-pill">{waiting.length} waiting</span></h3>
        </div>
        {isOwner && (
          <div className="table-tools" style={{ gap: "0.5rem" }}>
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
                  completeHemming({ garmentIds: selected, workerId });
                  setSelected([]);
                }, `${selected.length} garment(s) moved to Final QC`)
              }
            >
              <Check size={15} /> Complete hemming ({selected.length})
            </Button>
          </div>
        )}
      </div>

      {trimPreview.size > 0 && (
        <div style={{ padding: "0.6rem", background: "var(--muted)", borderRadius: "0.5rem", marginBottom: "0.75rem", fontSize: "0.85rem", display: "flex", gap: "1rem", flexWrap: "wrap" }}>
          <strong>Trims to deduct:</strong>
          {[...trimPreview.entries()].map(([accId, qty]) => {
            const acc = snapshot.accessories.find((a) => a.id === accId);
            return (
              <span key={accId}>
                {acc?.name ?? accId}: <strong>{qty} {acc?.unit}</strong>
              </span>
            );
          })}
        </div>
      )}

      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>SELECT</th>
              <th>GARMENT</th>
              <th>WORK ORDER</th>
              <th>SIZE</th>
              <th>TRIMS</th>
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
                <td>{g.trimsDeducted ? "Already deducted" : "Will deduct"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
