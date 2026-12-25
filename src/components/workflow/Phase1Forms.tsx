import { Edit3, Plus, Shirt, Trash2 } from "lucide-react";
import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  addCombination,
  addFabric,
  addSupplier,
  createDesign,
  createLot,
  STANDARD_SIZES,
  updateCombination,
  updateDesign,
  updateFabric,
  updateSupplier,
  type Combination,
  type CombinationFabric,
  type DemoSnapshot,
  type Design,
  type FabricView,
  type Supplier,
} from "@/services/data";

type TransactFn = (action: () => unknown, message: string) => void;

export function SuppliersTab({
  snapshot,
  transact,
}: {
  snapshot: DemoSnapshot;
  transact: TransactFn;
}) {
  const [editing, setEditing] = useState<Supplier | null>(null);
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");
  const [city, setCity] = useState("");

  const openAdd = () => {
    setEditing(null);
    setName("");
    setCity("");
    setAdding(true);
  };

  const openEdit = (supplier: Supplier) => {
    setAdding(false);
    setEditing(supplier);
    setName(supplier.name);
    setCity(supplier.city);
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (editing) {
      transact(() => {
        updateSupplier({ id: editing.id, name, city });
        setEditing(null);
      }, "Supplier updated");
    } else {
      transact(() => {
        addSupplier({ name, city });
        setAdding(false);
      }, "Supplier added");
    }
  };

  return (
    <div className="panel fabric-table-panel">
      <div className="table-heading">
        <div>
          <span className="eyebrow">FABRIC SUPPLIERS</span>
          <h3>
            Suppliers <span className="count-pill">{snapshot.suppliers.length} suppliers</span>
          </h3>
        </div>
        <Button className="button-primary" onClick={openAdd}>
          <Plus size={16} /> Add supplier
        </Button>
      </div>
      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>CODE</th>
              <th>SUPPLIER</th>
              <th>CITY</th>
              <th>PURCHASED (₹)</th>
              <th>ACTIONS</th>
            </tr>
          </thead>
          <tbody>
            {snapshot.suppliers.map((supplier) => {
              const purchased = snapshot.purchases
                .filter((p) => p.supplierId === supplier.id)
                .reduce((sum, p) => sum + p.amount, 0);
              return (
                <tr key={supplier.id}>
                  <td>
                    <span className="status-badge status-planned">{supplier.code}</span>
                  </td>
                  <td>
                    <strong>{supplier.name}</strong>
                  </td>
                  <td>{supplier.city}</td>
                  <td>
                    <strong>₹{Math.round(purchased).toLocaleString("en-IN")}</strong>
                  </td>
                  <td>
                    <button className="filter-button" onClick={() => openEdit(supplier)}>
                      <Edit3 size={14} /> Edit
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {(adding || editing) && (
        <div className="modal-backdrop" onClick={() => { setAdding(false); setEditing(null); }}>
          <div className="dialog-card" onClick={(e) => e.stopPropagation()}>
            <div className="dialog-header">
              <div>
                <span className="eyebrow">SUPPLIER</span>
                <h3>{editing ? `Edit ${editing.code}` : "Add supplier"}</h3>
              </div>
              <button className="icon-button" onClick={() => { setAdding(false); setEditing(null); }}>
                ✕
              </button>
            </div>
            <form className="dialog-form" onSubmit={handleSubmit}>
              <label className="form-field">
                <span>Supplier name</span>
                <input value={name} onChange={(e) => setName(e.currentTarget.value)} placeholder="e.g. LoomCraft India" required />
              </label>
              <label className="form-field">
                <span>City</span>
                <input value={city} onChange={(e) => setCity(e.currentTarget.value)} placeholder="e.g. Surat" required />
              </label>
              <div className="dialog-footer">
                <Button type="button" variant="outline" className="button-muted" onClick={() => { setAdding(false); setEditing(null); }}>
                  Cancel
                </Button>
                <Button type="submit" className="button-primary">
                  {editing ? "Save changes" : "Add supplier"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export function FabricDialog({
  snapshot,
  fabric,
  onClose,
  transact,
}: {
  snapshot: DemoSnapshot;
  fabric: FabricView | null;
  onClose: () => void;
  transact: TransactFn;
}) {
  const [name, setName] = useState(fabric?.name ?? "");
  const [categoryChoice, setCategoryChoice] = useState(
    fabric ? (["Handloom", "Powerloom", "Plain"].includes(fabric.category) ? fabric.category : "__custom__") : "Handloom",
  );
  const [customCategory, setCustomCategory] = useState(
    fabric && !["Handloom", "Powerloom", "Plain"].includes(fabric.category) ? fabric.category : "",
  );
  const [pattern, setPattern] = useState(fabric?.pattern ?? "");
  const [shade, setShade] = useState(fabric?.shade ?? "");
  const [type, setType] = useState(fabric?.type ?? "Cotton");
  const [color, setColor] = useState(fabric?.color ?? "");
  const [gsm, setGsm] = useState(String(fabric?.gsm ?? 140));
  const [supplierId, setSupplierId] = useState(fabric?.supplierId ?? snapshot.suppliers[0]?.id ?? "");
  const [ratePerMeter, setRatePerMeter] = useState(String(fabric?.ratePerMeter ?? 300));
  const [lowStockThreshold, setLowStockThreshold] = useState(String(fabric?.lowStockThreshold ?? 100));

  const effectiveCategory = categoryChoice === "__custom__" ? customCategory : categoryChoice;
  const patternRequired = ["handloom", "powerloom"].includes(effectiveCategory.trim().toLowerCase());

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const payload = {
      name,
      category: effectiveCategory,
      pattern,
      shade,
      type,
      color,
      gsm: Number(gsm),
      supplierId,
      ratePerMeter: Number(ratePerMeter),
      lowStockThreshold: Number(lowStockThreshold),
    };
    transact(() => {
      if (fabric) {
        updateFabric({ id: fabric.id, ...payload });
      } else {
        addFabric(payload);
      }
      onClose();
    }, fabric ? "Fabric updated" : "Fabric added");
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="dialog-card" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <div>
            <span className="eyebrow">FABRIC CATALOG</span>
            <h3>{fabric ? `Edit ${fabric.name}` : "Add fabric"}</h3>
          </div>
          <button className="icon-button" onClick={onClose}>✕</button>
        </div>
        <form className="dialog-form" onSubmit={handleSubmit}>
          <div className="form-two-columns">
            <label className="form-field">
              <span>Fabric name</span>
              <input value={name} onChange={(e) => setName(e.currentTarget.value)} required />
            </label>
            <label className="form-field">
              <span>Category</span>
              <Select value={categoryChoice} onValueChange={setCategoryChoice}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Handloom">Handloom</SelectItem>
                  <SelectItem value="Powerloom">Powerloom</SelectItem>
                  <SelectItem value="Plain">Plain</SelectItem>
                  <SelectItem value="__custom__">Other (type new)</SelectItem>
                </SelectContent>
              </Select>
            </label>
          </div>
          {categoryChoice === "__custom__" && (
            <label className="form-field">
              <span>Custom category</span>
              <input value={customCategory} onChange={(e) => setCustomCategory(e.currentTarget.value)} placeholder="e.g. Jacquard" required />
            </label>
          )}
          <div className="form-two-columns">
            <label className="form-field">
              <span>Pattern {patternRequired ? "(required)" : "(optional)"}</span>
              <input value={pattern} onChange={(e) => setPattern(e.currentTarget.value)} placeholder="e.g. Ikat, Twill" required={patternRequired} />
            </label>
            <label className="form-field">
              <span>Shade</span>
              <input value={shade} onChange={(e) => setShade(e.currentTarget.value)} placeholder="e.g. Emerald" required />
            </label>
          </div>
          <div className="form-two-columns">
            <label className="form-field">
              <span>Colour</span>
              <input value={color} onChange={(e) => setColor(e.currentTarget.value)} placeholder="e.g. Green" required />
            </label>
            <label className="form-field">
              <span>Type</span>
              <input value={type} onChange={(e) => setType(e.currentTarget.value)} placeholder="e.g. Cotton" required />
            </label>
          </div>
          <div className="form-two-columns">
            <label className="form-field">
              <span>GSM</span>
              <input type="number" min="1" value={gsm} onChange={(e) => setGsm(e.currentTarget.value)} required />
            </label>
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
          </div>
          <div className="form-two-columns">
            <label className="form-field">
              <span>Rate / m (₹)</span>
              <input type="number" min="0" step="0.01" value={ratePerMeter} onChange={(e) => setRatePerMeter(e.currentTarget.value)} required />
            </label>
            <label className="form-field">
              <span>Low stock min (m)</span>
              <input type="number" min="0" value={lowStockThreshold} onChange={(e) => setLowStockThreshold(e.currentTarget.value)} required />
            </label>
          </div>
          <div className="dialog-footer">
            <Button type="button" variant="outline" className="button-muted" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="button-primary">{fabric ? "Save fabric" : "Add fabric"}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function DesignLibraryPanel({
  snapshot,
  transact,
}: {
  snapshot: DemoSnapshot;
  transact: TransactFn;
}) {
  const [designModal, setDesignModal] = useState<{ mode: "add" | "edit"; design?: Design } | null>(null);
  const [comboModal, setComboModal] = useState<{ design: Design; combo?: Combination } | null>(null);

  return (
    <div className="panel design-library">
      <div className="panel-heading">
        <div>
          <span className="eyebrow">STYLE LIBRARY</span>
          <h3>Designs in this collection</h3>
        </div>
        <div className="table-tools">
          <span className="count-pill">{snapshot.designs.length} styles</span>
          <Button variant="outline" className="button-muted small-outline" onClick={() => setDesignModal({ mode: "add" })}>
            <Plus size={14} /> Add design
          </Button>
        </div>
      </div>

      <div className="design-library-grid">
        {snapshot.designs.map((design, index) => (
          <div
            className="design-library-card"
            key={design.id}
            style={{ display: "flex", flexDirection: "column", alignItems: "stretch", gap: "0.75rem", minWidth: 0, height: "auto" }}
          >
            <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: "0.75rem", flexWrap: "wrap" }}>
              <div style={{ display: "flex", alignItems: "center", gap: "0.75rem", minWidth: 0 }}>
                <div className={`design-art design-art-${index % 4}`} style={{ flexShrink: 0 }}>
                  <Shirt size={21} strokeWidth={1.45} />
                </div>
                <div style={{ minWidth: 0 }}>
                  <strong style={{ display: "block", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{design.name}</strong>
                  <span style={{ display: "block", fontSize: "0.8rem", color: "var(--muted-foreground)" }}>
                    {design.code} · {design.category} · {design.combinations.length} combo{design.combinations.length === 1 ? "" : "s"}
                  </span>
                </div>
              </div>
              <div style={{ display: "flex", gap: "0.35rem", flexShrink: 0 }}>
                <button className="filter-button" style={{ whiteSpace: "nowrap" }} onClick={() => setDesignModal({ mode: "edit", design })}>
                  <Edit3 size={13} /> Edit
                </button>
                <button className="filter-button" style={{ whiteSpace: "nowrap" }} onClick={() => setComboModal({ design })}>
                  <Plus size={13} /> Combo
                </button>
              </div>
            </div>

            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem", borderTop: "1px solid var(--border)", paddingTop: "0.6rem" }}>
              {design.combinations.map((combo) => (
                <div key={combo.id} style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: "0.82rem", gap: "0.5rem" }}>
                  <div>
                    <strong>{combo.code}</strong> · {combo.name}{" "}
                    <span style={{ color: "var(--muted-foreground)" }}>
                      ({combo.sizes.join(", ")})
                    </span>
                  </div>
                  <button className="text-action" onClick={() => setComboModal({ design, combo })}>
                    Edit
                  </button>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {designModal && (
        <DesignDialog
          snapshot={snapshot}
          design={designModal.design ?? null}
          onClose={() => setDesignModal(null)}
          transact={transact}
        />
      )}

      {comboModal && (
        <CombinationDialog
          snapshot={snapshot}
          design={comboModal.design}
          combo={comboModal.combo ?? null}
          onClose={() => setComboModal(null)}
          transact={transact}
        />
      )}
    </div>
  );
}

function DesignDialog({
  snapshot,
  design,
  onClose,
  transact,
}: {
  snapshot: DemoSnapshot;
  design: Design | null;
  onClose: () => void;
  transact: TransactFn;
}) {
  const [name, setName] = useState(design?.name ?? "");
  const [code, setCode] = useState(design?.code ?? "");
  const [category, setCategory] = useState(design?.category ?? "Kurtis");
  const activeAccessories = snapshot.accessories.filter((a) => a.active);
  const [trims, setTrims] = useState<Array<{ accessoryId: string; quantityPerGarment: number }>>(
    design?.trims ?? [],
  );

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    transact(() => {
      if (design) {
        updateDesign({ id: design.id, name, code, category, trims });
      } else {
        createDesign({ name, code, category, trims });
      }
      onClose();
    }, design ? "Design updated" : "Design created");
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="dialog-card" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <div>
            <span className="eyebrow">STYLE LIBRARY</span>
            <h3>{design ? `Edit ${design.code}` : "Add design"}</h3>
          </div>
          <button className="icon-button" onClick={onClose}>✕</button>
        </div>
        <form className="dialog-form" onSubmit={handleSubmit}>
          <label className="form-field">
            <span>Design name</span>
            <input value={name} onChange={(e) => setName(e.currentTarget.value)} placeholder="e.g. Festive Anarkali" required />
          </label>
          <div className="form-two-columns">
            <label className="form-field">
              <span>Design code</span>
              <input value={code} onChange={(e) => setCode(e.currentTarget.value)} placeholder="e.g. AN-501" required />
            </label>
            <label className="form-field">
              <span>Category</span>
              <input value={category} onChange={(e) => setCategory(e.currentTarget.value)} placeholder="e.g. Kurtis" required />
            </label>
          </div>
          <div className="form-field">
            <span>Trims &amp; accessories per garment</span>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.4rem" }}>
              {trims.map((t, idx) => (
                <div key={idx} style={{ display: "flex", gap: "0.4rem", alignItems: "center" }}>
                  <Select
                    value={t.accessoryId}
                    onValueChange={(val) =>
                      setTrims((prev) => prev.map((row, i) => (i === idx ? { ...row, accessoryId: val } : row)))
                    }
                  >
                    <SelectTrigger style={{ flex: 1 }}><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {activeAccessories.map((a) => (
                        <SelectItem key={a.id} value={a.id}>{a.name} ({a.unit})</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    style={{ width: "5.5rem" }}
                    value={t.quantityPerGarment}
                    onChange={(e) => {
                      const val = Number(e.currentTarget.value);
                      setTrims((prev) => prev.map((row, i) => (i === idx ? { ...row, quantityPerGarment: val } : row)));
                    }}
                    required
                  />
                  <button type="button" className="icon-button" onClick={() => setTrims((prev) => prev.filter((_, i) => i !== idx))}>
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
              <Button
                type="button"
                variant="outline"
                className="button-muted small-outline"
                onClick={() => setTrims((prev) => [...prev, { accessoryId: activeAccessories[0]?.id ?? "", quantityPerGarment: 1 }])}
              >
                <Plus size={14} /> Add trim
              </Button>
            </div>
          </div>
          <div className="dialog-footer">
            <Button type="button" variant="outline" className="button-muted" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="button-primary">{design ? "Save design" : "Create design"}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

function CombinationDialog({
  snapshot,
  design,
  combo,
  onClose,
  transact,
}: {
  snapshot: DemoSnapshot;
  design: Design;
  combo: Combination | null;
  onClose: () => void;
  transact: TransactFn;
}) {
  const usableFabrics = snapshot.fabrics.filter((f) => f.stockMeters > 0 || combo?.fabrics.some((cf) => cf.fabricId === f.id));
  const [name, setName] = useState(combo?.name ?? "");
  const [code, setCode] = useState(combo?.code ?? `C${design.combinations.length + 1}`);
  const [fabrics, setFabrics] = useState<CombinationFabric[]>(
    combo?.fabrics.length ? combo.fabrics : [{ fabricId: usableFabrics[0]?.id ?? "", metersPerPiece: 1.5 }],
  );
  const [sizes, setSizes] = useState<string[]>(combo?.sizes ?? ["S", "M", "L", "XL"]);
  const [customSize, setCustomSize] = useState("");

  const toggleSize = (size: string) => {
    setSizes((prev) => (prev.includes(size) ? prev.filter((s) => s !== size) : [...prev, size]));
  };

  const addCustomSize = () => {
    const trimmed = customSize.trim().toUpperCase();
    if (!trimmed) return;
    if (!sizes.includes(trimmed)) setSizes((prev) => [...prev, trimmed]);
    setCustomSize("");
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    transact(() => {
      if (combo) {
        updateCombination({ designId: design.id, combinationId: combo.id, code, name, fabrics, sizes });
      } else {
        addCombination({ designId: design.id, code, name, fabrics, sizes });
      }
      onClose();
    }, combo ? "Combination updated" : "Combination added");
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="dialog-card" onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <div>
            <span className="eyebrow">{design.code} · COMBINATION</span>
            <h3>{combo ? `Edit ${combo.code}` : "Add combination"}</h3>
          </div>
          <button className="icon-button" onClick={onClose}>✕</button>
        </div>
        <form className="dialog-form" onSubmit={handleSubmit}>
          <div className="form-two-columns">
            <label className="form-field">
              <span>Combination name</span>
              <input value={name} onChange={(e) => setName(e.currentTarget.value)} placeholder="e.g. Green + Purple" required />
            </label>
            <label className="form-field">
              <span>Code</span>
              <input value={code} onChange={(e) => setCode(e.currentTarget.value)} placeholder="C1" required />
            </label>
          </div>

          <div className="form-field">
            <span>Fabrics in combination</span>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.5rem" }}>
              {fabrics.map((row, idx) => (
                <div key={idx} style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                  <Select
                    value={row.fabricId}
                    onValueChange={(val) =>
                      setFabrics((prev) => prev.map((r, i) => (i === idx ? { ...r, fabricId: val } : r)))
                    }
                  >
                    <SelectTrigger style={{ flex: 1 }}><SelectValue placeholder="Select fabric" /></SelectTrigger>
                    <SelectContent>
                      {usableFabrics.map((f) => (
                        <SelectItem key={f.id} value={f.id}>
                          {f.name} ({f.color}) · {f.stockMeters}m
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <input
                    type="number"
                    min="0.1"
                    step="0.05"
                    style={{ width: "5.5rem" }}
                    value={row.metersPerPiece}
                    onChange={(e) =>
                      setFabrics((prev) =>
                        prev.map((r, i) => (i === idx ? { ...r, metersPerPiece: Number(e.currentTarget.value) } : r)),
                      )
                    }
                    required
                  />
                  <span style={{ fontSize: "0.8rem", color: "var(--muted-foreground)" }}>m/pc</span>
                  {fabrics.length > 1 && (
                    <button
                      type="button"
                      className="icon-button"
                      onClick={() => setFabrics((prev) => prev.filter((_, i) => i !== idx))}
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
                onClick={() =>
                  setFabrics((prev) => [...prev, { fabricId: usableFabrics[0]?.id ?? "", metersPerPiece: 1.0 }])
                }
              >
                <Plus size={14} /> Add another fabric
              </Button>
            </div>
          </div>

          <div className="form-field">
            <span>Sizes</span>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.5rem" }}>
              {[...new Set([...STANDARD_SIZES, ...sizes])].map((size) => (
                <label key={size} style={{ display: "inline-flex", alignItems: "center", gap: "0.3rem", fontSize: "0.85rem", cursor: "pointer" }}>
                  <input type="checkbox" checked={sizes.includes(size)} onChange={() => toggleSize(size)} />
                  {size}
                </label>
              ))}
            </div>
            <div style={{ display: "flex", gap: "0.5rem", marginTop: "0.4rem" }}>
              <input
                value={customSize}
                onChange={(e) => setCustomSize(e.currentTarget.value)}
                placeholder="Custom size (e.g. 4XL)"
              />
              <Button type="button" variant="outline" className="button-muted" onClick={addCustomSize}>
                Add
              </Button>
            </div>
          </div>

          <div className="dialog-footer">
            <Button type="button" variant="outline" className="button-muted" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="button-primary">{combo ? "Save combination" : "Add combination"}</Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function WorkOrderDialog({
  snapshot,
  onClose,
  transact,
}: {
  snapshot: DemoSnapshot;
  onClose: () => void;
  transact: TransactFn;
}) {
  const [designId, setDesignId] = useState(snapshot.designs[0]?.id ?? "");
  const [dueDate, setDueDate] = useState(() => new Date(Date.now() + 7 * 86400000).toISOString().slice(0, 10));
  const [grid, setGrid] = useState<Record<string, number>>({});

  const design = snapshot.designs.find((d) => d.id === designId);
  const allSizes = design
    ? [...new Set(design.combinations.flatMap((c) => c.sizes))]
    : [];

  const getQty = (comboId: string, size: string) => grid[`${comboId}::${size}`] ?? 0;
  const setQty = (comboId: string, size: string, qty: number) => {
    setGrid((prev) => ({ ...prev, [`${comboId}::${size}`]: Math.max(0, qty) }));
  };

  const totalPieces = design
    ? design.combinations.reduce(
        (sum, combo) => sum + combo.sizes.reduce((s, size) => s + getQty(combo.id, size), 0),
        0,
      )
    : 0;

  const fabricNeeds = new Map<string, number>();
  if (design) {
    for (const combo of design.combinations) {
      const comboPieces = combo.sizes.reduce((s, size) => s + getQty(combo.id, size), 0);
      if (comboPieces <= 0) continue;
      for (const cf of combo.fabrics) {
        fabricNeeds.set(cf.fabricId, (fabricNeeds.get(cf.fabricId) ?? 0) + comboPieces * cf.metersPerPiece);
      }
    }
  }

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!design) return;
    const lines = design.combinations.flatMap((combo) =>
      combo.sizes
        .map((size) => ({ combinationId: combo.id, size, quantity: getQty(combo.id, size) }))
        .filter((l) => l.quantity > 0),
    );
    transact(() => {
      createLot({ designId: design.id, lines, dueDate });
      onClose();
    }, "Work order created");
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="dialog-card" style={{ maxWidth: "42rem" }} onClick={(e) => e.stopPropagation()}>
        <div className="dialog-header">
          <div>
            <span className="eyebrow">WORK ORDER</span>
            <h3>Create work order</h3>
          </div>
          <button className="icon-button" onClick={onClose}>✕</button>
        </div>
        <form className="dialog-form" onSubmit={handleSubmit}>
          <div className="form-two-columns">
            <label className="form-field">
              <span>Design</span>
              <Select
                value={designId}
                onValueChange={(val) => {
                  setDesignId(val);
                  setGrid({});
                }}
              >
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  {snapshot.designs.map((d) => (
                    <SelectItem key={d.id} value={d.id}>
                      {d.code} · {d.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </label>
            <label className="form-field">
              <span>Due date</span>
              <input type="date" value={dueDate} onChange={(e) => setDueDate(e.currentTarget.value)} required />
            </label>
          </div>

          {design && design.combinations.length > 0 ? (
            <div className="table-scroll">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>COMBINATION</th>
                    {allSizes.map((size) => (
                      <th key={size}>{size}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {design.combinations.map((combo) => (
                    <tr key={combo.id}>
                      <td>
                        <strong>{combo.code}</strong>
                        <span className="table-sub-text">{combo.name}</span>
                      </td>
                      {allSizes.map((size) => (
                        <td key={size}>
                          {combo.sizes.includes(size) ? (
                            <input
                              type="number"
                              min="0"
                              style={{ width: "4rem" }}
                              value={getQty(combo.id, size) || ""}
                              placeholder="0"
                              onChange={(e) => setQty(combo.id, size, Number(e.currentTarget.value))}
                            />
                          ) : (
                            <span style={{ color: "var(--muted-foreground)" }}>—</span>
                          )}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p style={{ fontSize: "0.85rem", color: "var(--muted-foreground)" }}>
              Add at least one combination to this design before creating a work order.
            </p>
          )}

          <div style={{ display: "flex", justifyContent: "space-between", flexWrap: "wrap", gap: "0.5rem", fontSize: "0.85rem", padding: "0.6rem", background: "var(--muted)", borderRadius: "0.5rem" }}>
            <strong>Total: {totalPieces} pieces</strong>
            <div style={{ display: "flex", flexWrap: "wrap", gap: "0.75rem" }}>
              {[...fabricNeeds.entries()].map(([fId, meters]) => {
                const fab = snapshot.fabrics.find((f) => f.id === fId);
                return (
                  <span key={fId}>
                    {fab?.name ?? fId}: <strong>{meters.toFixed(1)} m</strong>
                  </span>
                );
              })}
            </div>
          </div>

          <div className="dialog-footer">
            <Button type="button" variant="outline" className="button-muted" onClick={onClose}>Cancel</Button>
            <Button type="submit" className="button-primary" disabled={totalPieces <= 0}>Create work order</Button>
          </div>
        </form>
      </div>
    </div>
  );
}
