import { beforeEach, describe, expect, it } from "vitest";
import {
  addAccessory,
  addCombination,
  addFabric,
  addMaterialCategory,
  addPurchase,
  addSupplier,
  completeCutting,
  completeHemming,
  completeIroning,
  completeLot,
  completeRework,
  confirmInspection,
  createAssignment,
  createBundle,
  createChallan,
  createDesign,
  createLot,
  flagDefect,
  getDemoSnapshot,
  inspectRoll,
  isRollUsable,
  issueFabric,
  moveGarmentStage,
  receiveAccessory,
  recordProduction,
  recordQc,
  resetDemoData,
  resolveHold,
  retireAccessory,
  signIn,
  STANDARD_SIZES,
  startCutting,
  startLayering,
  tagGarments,
  unlockClosedLot,
  updateAccessory,
  updateCombination,
  updateDesign,
  updateFabric,
  updateSupplier,
} from "./data";

describe("Phase 1: Designs, combinations, sizes and suppliers", () => {
  beforeEach(() => {
    window.localStorage.clear();
    signIn("owner", "owner123");
  });

  it("seeds suppliers with FS codes, Kurti design with 4 combinations, and valid lot lines", () => {
    const snap = getDemoSnapshot()!;
    expect(snap.suppliers.map((s) => s.code)).toEqual(["FS1", "FS2", "FS3"]);
    const kurti = snap.designs.find((d) => d.name === "Kurti");
    expect(kurti).toBeDefined();
    expect(kurti!.combinations).toHaveLength(4);
    expect(kurti!.combinations.every((c) => c.fabrics.length === 2)).toBe(true);
    for (const lot of snap.lots) {
      const sum = lot.lines.reduce((s, l) => s + l.quantity, 0);
      expect(sum).toBe(lot.target);
    }
    expect(STANDARD_SIZES).toEqual(["XS", "S", "M", "L", "XL", "2XL", "3XL"]);
  });

  it("adds and updates suppliers with auto-incrementing FS codes", () => {
    const s4 = addSupplier({ name: "LoomCraft", city: "Jaipur" });
    expect(s4.code).toBe("FS4");
    updateSupplier({ id: s4.id, name: "LoomCraft India", city: "Udaipur" });
    const snap = getDemoSnapshot()!;
    const updated = snap.suppliers.find((s) => s.id === s4.id);
    expect(updated?.name).toBe("LoomCraft India");
    expect(updated?.city).toBe("Udaipur");
  });

  it("adds and updates fabrics with pattern required for Handloom/Powerloom", () => {
    expect(() =>
      addFabric({
        name: "Silk Handloom",
        category: "Handloom",
        pattern: "",
        shade: "Gold",
        type: "Silk",
        color: "Gold",
        gsm: 130,
        supplierId: "S-01",
        ratePerMeter: 500,
        lowStockThreshold: 50,
      }),
    ).toThrow(/Pattern is required/i);

    const plain = addFabric({
      name: "Plain Voile",
      category: "Plain",
      shade: "Ivory",
      type: "Cotton",
      color: "White",
      gsm: 90,
      supplierId: "S-01",
      ratePerMeter: 180,
      lowStockThreshold: 60,
    });
    expect(plain.pattern).toBe("");
    updateFabric({
      id: plain.id,
      name: "Plain Voile Updated",
      category: "Custom",
      pattern: "Dobby",
      shade: "Cream",
      type: "Cotton",
      color: "Cream",
      gsm: 95,
      supplierId: "S-02",
      ratePerMeter: 190,
      lowStockThreshold: 70,
    });
    const snap = getDemoSnapshot()!;
    expect(snap.fabrics.find((f) => f.id === plain.id)?.category).toBe("Custom");
  });

  it("creates designs, enforces unique codes, validates combinations and protects used combinations", () => {
    expect(() =>
      createDesign({ name: "Dup", code: "SH-101", category: "Shirts" }),
    ).toThrow(/already in use/i);

    const design = createDesign({
      name: "Festive Anarkali",
      code: "AN-501",
      category: "Dresses",
      combinations: [
        {
          name: "Green + Purple",
          fabrics: [
            { fabricId: "F-07", metersPerPiece: 2.0 },
            { fabricId: "F-11", metersPerPiece: 1.5 },
          ],
          sizes: ["S", "M", "L", "4XL"],
        },
      ],
    });
    expect(design.combinations[0]?.code).toBe("C1");

    // Repeated fabric in combination should fail
    expect(() =>
      addCombination({
        designId: design.id,
        name: "Bad Combo",
        fabrics: [
          { fabricId: "F-07", metersPerPiece: 1 },
          { fabricId: "F-07", metersPerPiece: 1 },
        ],
        sizes: ["M"],
      }),
    ).toThrow(/repeat/i);

    // Fabric with 0 stock should fail
    const noStockFabric = addFabric({
      name: "Empty Fabric",
      category: "Plain",
      shade: "Grey",
      type: "Cotton",
      color: "Grey",
      gsm: 110,
      supplierId: "S-01",
      ratePerMeter: 200,
      lowStockThreshold: 50,
    });
    expect(() =>
      addCombination({
        designId: design.id,
        name: "No Stock Combo",
        fabrics: [{ fabricId: noStockFabric.id, metersPerPiece: 1 }],
        sizes: ["M"],
      }),
    ).toThrow(/no usable stock/i);

    updateDesign({ id: design.id, name: "Festive Anarkali v2", code: "AN-501", category: "Dresses" });

    // Create lot using the combination
    createLot({
      designId: design.id,
      lines: [
        { combinationId: design.combinations[0]!.id, size: "S", quantity: 10 },
        { combinationId: design.combinations[0]!.id, size: "4XL", quantity: 5 },
      ],
      dueDate: "2026-12-31",
    });

    const snap = getDemoSnapshot()!;
    expect(snap.lots[0]?.target).toBe(15);

    // Updating sizes is allowed, but changing fabrics or code on used combination fails
    expect(() =>
      updateCombination({
        designId: design.id,
        combinationId: design.combinations[0]!.id,
        code: "C9",
        name: "Green + Purple",
        fabrics: design.combinations[0]!.fabrics,
        sizes: ["S", "M"],
      }),
    ).toThrow(/already used by a lot/i);

    updateCombination({
      designId: design.id,
      combinationId: design.combinations[0]!.id,
      name: "Green + Purple Updated",
      fabrics: design.combinations[0]!.fabrics,
      sizes: ["S", "M", "4XL"],
    });
  });
});

describe("Phase 2: Procurement and incoming fabric checking", () => {
  beforeEach(() => {
    window.localStorage.clear();
    signIn("owner", "owner123");
  });

  it("50 pending thanas add nothing to stock, and after rejecting 5 and confirming, 45 are usable", () => {
    const before = getDemoSnapshot()!;
    const pendingDelivery = before.rolls.filter((r) => r.invoiceNo === "INV-26-300" && r.supplierId === "S-01");
    expect(pendingDelivery).toHaveLength(50);
    expect(pendingDelivery.every((r) => !isRollUsable(r))).toBe(true);

    const stockBeforeF07 = before.fabrics.find((f) => f.id === "F-07")!.stockMeters;

    // Cannot confirm while pending
    expect(() => confirmInspection("INV-26-300", "S-01")).toThrow(/pending/i);

    // Reject 2 on colour check, 3 on fabric check (requires reason)
    pendingDelivery.forEach((roll, idx) => {
      if (idx < 2) {
        inspectRoll({ rollId: roll.id, check: "color", result: "Rejected", notes: "Shade mismatch" });
      } else if (idx < 5) {
        inspectRoll({ rollId: roll.id, check: "color", result: "Accepted" });
        expect(() => inspectRoll({ rollId: roll.id, check: "fabric", result: "Rejected" })).toThrow(/reason/i);
        inspectRoll({ rollId: roll.id, check: "fabric", result: "Rejected", reason: "weaving defect" });
      } else {
        inspectRoll({ rollId: roll.id, check: "color", result: "Accepted" });
        inspectRoll({ rollId: roll.id, check: "fabric", result: "Accepted" });
      }
    });

    confirmInspection("INV-26-300", "S-01");
    const after = getDemoSnapshot()!;
    const afterDelivery = after.rolls.filter((r) => r.invoiceNo === "INV-26-300" && r.supplierId === "S-01");
    const usable = afterDelivery.filter(isRollUsable);
    expect(usable).toHaveLength(45);

    const addedF07 = usable.filter((r) => r.fabricId === "F-07").reduce((s, r) => s + r.remainingMeters, 0);
    expect(after.fabrics.find((f) => f.id === "F-07")!.stockMeters).toBeCloseTo(stockBeforeF07 + addedF07, 2);
  });

  it("supports multi-line addPurchase and FIFO issueFromRolls (oldest first)", () => {
    addPurchase({
      supplierId: "S-01",
      invoiceNo: "INV-26-999",
      date: "2026-12-25",
      lines: [
        { fabricId: "F-01", rolls: [50, 60] },
        { fabricId: "F-02", rolls: [40] },
      ],
    });
    const snap = getDemoSnapshot()!;
    const invPurchases = snap.purchases.filter((p) => p.invoiceNo === "INV-26-999");
    expect(invPurchases).toHaveLength(2);

    // Issue 10m from F-01: should deduct from oldest usable roll (R-001) first
    const oldestBefore = snap.rolls.find((r) => r.id === "R-001")!.remainingMeters;
    issueFabric({ fabricId: "F-01", meters: 10, note: "FIFO test" });
    const after = getDemoSnapshot()!;
    expect(after.rolls.find((r) => r.id === "R-001")!.remainingMeters).toBe(oldestBefore - 10);
  });
});

describe("Phase 3: Stage tracking, layering, cutting and leftovers", () => {
  beforeEach(() => {
    window.localStorage.clear();
    signIn("owner", "owner123");
  });

  it("moves a lot from Planned -> In Layering -> In Cutting -> In Progress, creates garments & reusable leftovers", () => {
    const before = getDemoSnapshot()!;
    const stockBefore = before.fabrics.find((f) => f.id === "F-01")!.stockMeters;

    createLot({
      designId: "D-01",
      lines: [
        { combinationId: "CB-01", size: "M", quantity: 10 },
        { combinationId: "CB-01", size: "L", quantity: 5 },
      ],
      dueDate: "2026-12-31",
    });

    const afterCreate = getDemoSnapshot()!;
    const lot = afterCreate.lots[0]!;
    expect(lot.status).toBe("Planned");
    expect(lot.issuedMeters).toBe(0);
    // createLot no longer takes fabric from stock
    expect(afterCreate.fabrics.find((f) => f.id === "F-01")!.stockMeters).toBe(stockBefore);

    startLayering({
      lotId: lot.id,
      cuttingMasterId: "W-01",
      issues: [{ source: "roll", sourceId: "R-001", meters: 30 }],
      markingNotes: "Standard lay",
    });

    expect(() => startCutting(lot.id, false)).toThrow(/patterns and markings/i);
    startCutting(lot.id, true);

    const garments = completeCutting({
      lotId: lot.id,
      cut: [
        { combinationId: "CB-01", size: "M", quantity: 10 },
        { combinationId: "CB-01", size: "L", quantity: 5 },
      ],
      leftovers: [{ fabricId: "F-01", meters: 4.5 }],
      wastageMeters: 1.5,
    });
    expect(garments).toHaveLength(15);
    expect(garments.every((g) => g.stage === "Awaiting Bundle")).toBe(true);

    // Stage skipping is rejected
    expect(() =>
      moveGarmentStage(garments[0]!, "Hemming", { id: "U-OWNER", name: "Rhea Kapoor", role: "owner" }),
    ).toThrow(/cannot be skipped/i);

    const afterCut = getDemoSnapshot()!;
    expect(afterCut.lots.find((l) => l.id === lot.id)?.status).toBe("In Progress");
    const newRemnant = afterCut.remnants.find((r) => r.sourceLotId === lot.id);
    expect(newRemnant?.remainingMeters).toBe(4.5);

    // Reuse remnant in another lot
    createLot({
      designId: "D-01",
      lines: [{ combinationId: "CB-01", size: "M", quantity: 2 }],
      dueDate: "2026-12-31",
    });
    const lot2 = getDemoSnapshot()!.lots[0]!;
    startLayering({
      lotId: lot2.id,
      cuttingMasterId: "W-01",
      issues: [{ source: "remnant", sourceId: newRemnant!.id, meters: 3.5 }],
    });
    expect(getDemoSnapshot()!.remnants.find((r) => r.id === newRemnant!.id)?.remainingMeters).toBe(1.0);
  });

  it("recordProduction creates a remnant for returnedMeters and unlockClosedLot sets Completed", () => {
    const snap = getDemoSnapshot()!;
    const remCountBefore = snap.remnants.length;
    recordProduction({
      assignmentId: "AS-001",
      piecesCompleted: 2,
      defects: 0,
      wastageMeters: 0.5,
      wastageTag: "Measured",
      returnedMeters: 1.5,
      defectReason: "Other",
      notes: "Returned end piece",
    });
    const after = getDemoSnapshot()!;
    expect(after.remnants).toHaveLength(remCountBefore + 1);
    expect(after.remnants[0]?.originalMeters).toBe(1.5);

    unlockClosedLot("LOT-26045");
    expect(getDemoSnapshot()!.lots.find((l) => l.id === "LOT-26045")?.status).toBe("Completed");
  });
});

describe("Phase 4: Size bundles, stitching and defect holds", () => {
  beforeEach(() => {
    window.localStorage.clear();
    signIn("owner", "owner123");
  });

  it("bundles garments, assigns to karigar, flags defect hold, and resolves hold with replacement fabric", () => {
    const bundle = createBundle({
      lotId: "LOT-26042",
      combinationId: "CB-02",
      size: "M",
      quantity: 4,
    });
    expect(bundle.garmentIds).toHaveLength(4);

    createAssignment({
      bundleId: bundle.id,
      workerId: "W-02",
      metersGiven: 8,
      dueDate: "2026-12-31",
    });

    const afterAssign = getDemoSnapshot()!;
    for (const gId of bundle.garmentIds) {
      expect(afterAssign.garments.find((g) => g.id === gId)?.stage).toBe("Stitching");
    }

    const g0 = bundle.garmentIds[0]!;
    flagDefect({ garmentId: g0, fabricId: "F-03", reason: "Fabric fault", notes: "Hole" });
    expect(getDemoSnapshot()!.garments.find((g) => g.id === g0)?.hold?.reason).toContain("On Hold - Defect Found");

    // Cannot move held garment
    expect(() =>
      moveGarmentStage(getDemoSnapshot()!.garments.find((g) => g.id === g0)!, "Hemming", {
        id: "U-OWNER",
        name: "Rhea Kapoor",
        role: "owner",
      }),
    ).toThrow(/on hold/i);

    // Wrong fabric or insufficient meters leaves garment on hold
    expect(() =>
      resolveHold({ garmentId: g0, source: "roll", sourceId: "R-001", meters: 2 }),
    ).toThrow(/must match/i);
    expect(getDemoSnapshot()!.garments.find((g) => g.id === g0)?.hold).toBeDefined();

    // Valid replacement fabric clears hold and keeps garment in Stitching
    resolveHold({ garmentId: g0, source: "roll", sourceId: "R-005", meters: 2 });
    const afterResolve = getDemoSnapshot()!;
    const resolved = afterResolve.garments.find((g) => g.id === g0)!;
    expect(resolved.hold).toBeUndefined();
    expect(resolved.stage).toBe("Stitching");
  });
});

describe("Phase 5: Trims, accessories and hemming", () => {
  beforeEach(() => {
    window.localStorage.clear();
    signIn("owner", "owner123");
  });

  it("adds/edits/retires categories & accessories, receives stock, and deducts trims once on completeHemming", () => {
    const cat = addMaterialCategory({ name: "Zippers" });
    expect(cat.active).toBe(true);

    // Buttons require designCode
    expect(() =>
      addAccessory({ name: "Pearl Button", categoryId: "MC-02", quantity: 100, unit: "pcs", threshold: 20 }),
    ).toThrow(/design code/i);

    const btn = addAccessory({
      name: "Pearl Button",
      categoryId: "MC-02",
      designCode: "BTN-PRL-01",
      quantity: 60,
      unit: "pcs",
      threshold: 20,
    });
    receiveAccessory({ accessoryId: btn.id, quantity: 40, invoiceNo: "TRM-201", date: "2026-12-25" });
    expect(getDemoSnapshot()!.accessories.find((a) => a.id === btn.id)?.quantity).toBe(100);

    updateAccessory({
      id: btn.id,
      name: "Pearl Button v2",
      categoryId: "MC-02",
      unit: "pcs",
      threshold: 25,
      designCode: "BTN-PRL-02",
    });
    retireAccessory(btn.id);
    expect(getDemoSnapshot()!.accessories.find((a) => a.id === btn.id)?.active).toBe(false);

    // Hemming 4 garments of LOT-26042 (D-02 has 2 buttons + 1 zip per garment)
    const hemmingIds = getDemoSnapshot()!
      .garments.filter((g) => g.lotId === "LOT-26042" && g.stage === "Hemming")
      .map((g) => g.id);
    expect(hemmingIds).toHaveLength(4);

    const buttonsBefore = getDemoSnapshot()!.accessories.find((a) => a.id === "A-01")!.quantity;
    const zipsBefore = getDemoSnapshot()!.accessories.find((a) => a.id === "A-02")!.quantity;

    completeHemming({ garmentIds: hemmingIds, workerId: "W-04" });
    const afterHem = getDemoSnapshot()!;
    expect(afterHem.accessories.find((a) => a.id === "A-01")!.quantity).toBe(buttonsBefore - 8);
    expect(afterHem.accessories.find((a) => a.id === "A-02")!.quantity).toBe(zipsBefore - 4);
    for (const id of hemmingIds) {
      const g = afterHem.garments.find((item) => item.id === id)!;
      expect(g.stage).toBe("Final QC");
      expect(g.trimsDeducted).toBe(true);
    }
  });
});

describe("Phase 6: Final QC, rework and ironing", () => {
  beforeEach(() => {
    window.localStorage.clear();
    signIn("owner", "owner123");
  });

  it("blocks ironing for a failed QC garment until reworked and passed QC, without double-charging trims", () => {
    const qcGarment = getDemoSnapshot()!.garments.find((g) => g.stage === "Final QC")!;
    const allOk = {
      stitching: true,
      looseThreads: true,
      buttonSecurity: true,
      sizingAccuracy: true,
      fabricDefects: true,
    };

    // Fail QC -> returns to Stitching, increments reworkCount
    recordQc({
      garmentId: qcGarment.id,
      inspectorId: "W-06",
      checks: { ...allOk, stitching: false },
      result: "Fail",
      reasons: "Open seam",
      returnTo: "Stitching",
    });

    // Cannot iron a garment that failed QC
    expect(() =>
      completeIroning({ garmentIds: [qcGarment.id], workerId: "W-08", pressedAndFolded: true }),
    ).toThrow(/not Ironing/i);

    // Rework in Stitching -> Hemming -> Final QC (trims not charged twice)
    completeRework(qcGarment.id, "W-02");
    const labelsBefore = getDemoSnapshot()!.accessories.find((a) => a.id === "A-04")!.quantity;
    completeHemming({ garmentIds: [qcGarment.id], workerId: "W-04" });
    expect(getDemoSnapshot()!.accessories.find((a) => a.id === "A-04")!.quantity).toBe(labelsBefore);

    // Pass QC -> Ironing -> Tagging
    recordQc({
      garmentId: qcGarment.id,
      inspectorId: "W-06",
      checks: allOk,
      result: "Pass",
    });
    completeIroning({ garmentIds: [qcGarment.id], workerId: "W-08", pressedAndFolded: true });
    const after = getDemoSnapshot()!;
    expect(after.garments.find((g) => g.id === qcGarment.id)?.stage).toBe("Tagging");
    expect(after.qcAttempts.filter((q) => q.garmentId === qcGarment.id)).toHaveLength(2);
  });
});

describe("Phase 7: Tagging, serials and finished goods", () => {
  beforeEach(() => {
    window.localStorage.clear();
    signIn("owner", "owner123");
  });

  it("tags garments with BMT-{designCode}-{combo}-{size}-{lot}-{seq} serials and dispatches them", () => {
    const qcGarment = getDemoSnapshot()!.garments.find((g) => g.stage === "Final QC")!;
    recordQc({
      garmentId: qcGarment.id,
      inspectorId: "W-06",
      checks: { stitching: true, looseThreads: true, buttonSecurity: true, sizingAccuracy: true, fabricDefects: true },
      result: "Pass",
    });
    completeIroning({ garmentIds: [qcGarment.id], workerId: "W-08", pressedAndFolded: true });

    const pieces = tagGarments([qcGarment.id]);
    expect(pieces).toHaveLength(1);
    const piece = pieces[0]!;
    expect(piece.serial).toMatch(/^BMT-KN042-C1-[A-Z0-9]+-26043-\d{4}$/);
    expect(piece.serial).not.toMatch(/[\s,;]/);
    expect(piece.combinationId).toBe(qcGarment.combinationId);
    expect(piece.size).toBe(qcGarment.size);

    const challanId = createChallan({ storeId: "ST-01", serials: [piece.serial] });
    expect(challanId).toMatch(/^CH-/);
    expect(getDemoSnapshot()!.pieces.find((p) => p.serial === piece.serial)?.status).toBe("Dispatched");
  });
});

describe("Phase 8: Full end-to-end workflow and security guards", () => {
  beforeEach(() => {
    window.localStorage.clear();
    signIn("owner", "owner123");
  });

  it("runs a small lot through every stage from purchase to dispatch", () => {
    const sup = addSupplier({ name: "E2E Mills", city: "Surat" });
    const fab = addFabric({
      name: "E2E Handloom",
      category: "Handloom",
      pattern: "Ikat",
      shade: "Teal",
      type: "Cotton",
      color: "Teal",
      gsm: 140,
      supplierId: sup.id,
      ratePerMeter: 350,
      lowStockThreshold: 20,
    });
    addPurchase({
      supplierId: sup.id,
      invoiceNo: "INV-E2E-1",
      date: "2026-12-25",
      lines: [{ fabricId: fab.id, rolls: [30] }],
    });
    const roll = getDemoSnapshot()!.rolls.find((r) => r.invoiceNo === "INV-E2E-1")!;
    inspectRoll({ rollId: roll.id, check: "color", result: "Accepted" });
    inspectRoll({ rollId: roll.id, check: "fabric", result: "Accepted" });
    confirmInspection("INV-E2E-1", sup.id);

    const design = createDesign({
      name: "E2E Tunic",
      code: "TU-901",
      category: "Kurtis",
      combinations: [{ name: "Teal", fabrics: [{ fabricId: fab.id, metersPerPiece: 2 }], sizes: ["M"] }],
      trims: [{ accessoryId: "A-01", quantityPerGarment: 3 }],
    });

    createLot({
      designId: design.id,
      lines: [{ combinationId: design.combinations[0]!.id, size: "M", quantity: 2 }],
      dueDate: "2026-12-31",
    });
    const lot = getDemoSnapshot()!.lots[0]!;
    startLayering({
      lotId: lot.id,
      cuttingMasterId: "W-01",
      issues: [{ source: "roll", sourceId: roll.id, meters: 10 }],
    });
    startCutting(lot.id, true);
    const garments = completeCutting({
      lotId: lot.id,
      cut: [{ combinationId: design.combinations[0]!.id, size: "M", quantity: 2 }],
      leftovers: [{ fabricId: fab.id, meters: 5 }],
      wastageMeters: 1,
    });

    const bundle = createBundle({
      lotId: lot.id,
      combinationId: design.combinations[0]!.id,
      size: "M",
      quantity: 2,
    });
    createAssignment({ bundleId: bundle.id, workerId: "W-02", metersGiven: 4, dueDate: "2026-12-31" });

    // Hold one garment, resolve it, then complete stitching for both
    flagDefect({ garmentId: garments[0]!.id, fabricId: fab.id, reason: "Fabric fault" });
    resolveHold({ garmentId: garments[0]!.id, source: "roll", sourceId: roll.id, meters: 2 });
    recordProduction({
      assignmentId: getDemoSnapshot()!.assignments[0]!.id,
      piecesCompleted: 2,
      defects: 0,
      wastageMeters: 0,
      wastageTag: "Measured",
      returnedMeters: 0,
      defectReason: "Other",
      notes: "Done",
      goodGarmentIds: garments.map((g) => g.id),
      defectiveGarmentIds: [],
    });

    completeHemming({ garmentIds: garments.map((g) => g.id), workerId: "W-04" });

    const allOk = { stitching: true, looseThreads: true, buttonSecurity: true, sizingAccuracy: true, fabricDefects: true };
    recordQc({
      garmentId: garments[0]!.id,
      inspectorId: "W-06",
      checks: { ...allOk, stitching: false },
      result: "Fail",
      reasons: "Loose hem",
      returnTo: "Hemming",
    });
    completeHemming({ garmentIds: [garments[0]!.id], workerId: "W-04" });

    for (const g of garments) {
      recordQc({ garmentId: g.id, inspectorId: "W-06", checks: allOk, result: "Pass" });
    }
    completeIroning({ garmentIds: garments.map((g) => g.id), workerId: "W-08", pressedAndFolded: true });
    const pieces = tagGarments(garments.map((g) => g.id));
    expect(pieces).toHaveLength(2);
    const challanId = createChallan({ storeId: "ST-01", serials: pieces.map((p) => p.serial) });
    expect(challanId).toMatch(/^CH-/);
  });

  it("staff see everything except revenue", () => {
    const ownerSnap = getDemoSnapshot()!;
    signIn("staff", "staff123");
    const snap = getDemoSnapshot()!;
    expect(snap.user.role).toBe("staff");
    expect(snap.revenueHistory).toBeUndefined();
    expect(snap.fabrics.every((f) => typeof f.ratePerMeter === "number")).toBe(true);
    expect(snap.workers.every((w) => typeof w.lossValue === "number")).toBe(true);
    expect(snap.purchases.every((p) => typeof p.amount === "number")).toBe(true);
    expect(snap.assignments).toHaveLength(ownerSnap.assignments.length);
  });
});

describe("Workflow review fixes", () => {
  beforeEach(() => {
    window.localStorage.clear();
    signIn("owner", "owner123");
  });

  it("Item 1: requires defectFabricId from garment combination on Fabric fault in recordProduction & flagDefect", () => {
    // LOT-26046 is Kurti (CB-05: F-07 + F-11) in In Layering
    startCutting("LOT-26046", true);
    const garments = completeCutting({
      lotId: "LOT-26046",
      cut: [
        { combinationId: "CB-05", size: "M", quantity: 2 },
        { combinationId: "CB-05", size: "L", quantity: 2 },
      ],
      leftovers: [],
      wastageMeters: 0,
    });
    const bundle = createBundle({ lotId: "LOT-26046", combinationId: "CB-05", size: "M", quantity: 2 });
    createAssignment({ bundleId: bundle.id, workerId: "W-02", metersGiven: 5, dueDate: "2026-12-31" });
    const assignment = getDemoSnapshot()!.assignments[0]!;

    // flagDefect without defectFabricId on 2-fabric combo should throw
    expect(() =>
      flagDefect({ garmentId: garments[0]!.id, reason: "Fabric fault" }),
    ).toThrow(/fabric/i);

    // flagDefect with fabric not in combination (F-01) should throw
    expect(() =>
      flagDefect({ garmentId: garments[0]!.id, fabricId: "F-01", reason: "Fabric fault" }),
    ).toThrow(/combination/i);

    // recordProduction with Fabric fault and defectFabricId = F-11 sets hold.fabricId to F-11
    recordProduction({
      assignmentId: assignment.id,
      piecesCompleted: 1,
      defects: 1,
      wastageMeters: 0,
      wastageTag: "Measured",
      returnedMeters: 0,
      defectReason: "Fabric fault",
      defectFabricId: "F-11",
      notes: "Purple fabric tear",
      goodGarmentIds: [garments[0]!.id],
      defectiveGarmentIds: [garments[1]!.id],
    });
    const held = getDemoSnapshot()!.garments.find((g) => g.id === garments[1]!.id)!;
    expect(held.hold?.fabricId).toBe("F-11");
  });

  it("Item 2: rejects leftover/returned fabric not issued to the lot", () => {
    expect(() =>
      completeCutting({
        lotId: "LOT-26047",
        cut: [{ combinationId: "CB-01", size: "M", quantity: 5 }],
        leftovers: [{ fabricId: "F-03", meters: 2 }],
        wastageMeters: 0,
      }),
    ).toThrow(/not issued/i);

    expect(() =>
      recordProduction({
        assignmentId: "AS-001",
        piecesCompleted: 0,
        defects: 0,
        wastageMeters: 0,
        wastageTag: "Measured",
        returnedMeters: 2,
        returnedFabricId: "F-03",
        defectReason: "Other",
        notes: "",
      }),
    ).toThrow(/not issued/i);
  });

  it("Item 4: completeLot rejects Planned lot with no garments", () => {
    expect(() => completeLot("LOT-26044")).toThrow(/In Progress|garments/i);
  });

  it("Item 13: recordProduction rejects garment IDs not in assignment's own bundle", () => {
    // AS-003 has bundle BD-003 (G-0005..G-0008). Pass G-0013 (from LOT-26043) to AS-003
    expect(() =>
      recordProduction({
        assignmentId: "AS-003",
        piecesCompleted: 1,
        defects: 0,
        wastageMeters: 0,
        wastageTag: "Measured",
        returnedMeters: 0,
        defectReason: "Other",
        notes: "",
        goodGarmentIds: ["G-0013"],
        defectiveGarmentIds: [],
      }),
    ).toThrow(/bundle/i);
  });

  it("Item 14: staff see the same garments as the owner", () => {
    const ownerGarments = getDemoSnapshot()!.garments;
    signIn("staff", "staff123");
    const staffGarments = getDemoSnapshot()!.garments;
    expect(staffGarments).toHaveLength(ownerGarments.length);
  });

  it("Item 15: completeHemming across multiple lots records accessoryTransactions per lot", () => {
    const gLot42 = getDemoSnapshot()!.garments.find((g) => g.lotId === "LOT-26042" && g.stage === "Hemming")!;
    // Move a LOT-26043 garment to Hemming
    const gLot43 = getDemoSnapshot()!.garments.find((g) => g.lotId === "LOT-26043" && g.stage === "Awaiting Bundle")!;
    const b = createBundle({ lotId: "LOT-26043", combinationId: "CB-03", size: gLot43.size, quantity: 1 });
    createAssignment({ bundleId: b.id, workerId: "W-02", metersGiven: 2, dueDate: "2026-12-31" });
    recordProduction({
      assignmentId: getDemoSnapshot()!.assignments[0]!.id,
      piecesCompleted: 1,
      defects: 0,
      wastageMeters: 0,
      wastageTag: "Measured",
      returnedMeters: 0,
      defectReason: "Other",
      notes: "",
      goodGarmentIds: [gLot43.id],
      defectiveGarmentIds: [],
    });

    const txBefore = getDemoSnapshot()!.accessoryTransactions.length;
    completeHemming({ garmentIds: [gLot42.id, gLot43.id], workerId: "W-04" });
    const newTxs = getDemoSnapshot()!.accessoryTransactions.slice(0, getDemoSnapshot()!.accessoryTransactions.length - txBefore);
    const lotIds = new Set(newTxs.map((t) => t.lotId));
    expect(lotIds.has("LOT-26042")).toBe(true);
    expect(lotIds.has("LOT-26043")).toBe(true);
  });
});

describe("Staff full workflow access", () => {
  beforeEach(() => {
    window.localStorage.clear();
    signIn("staff", "staff123");
  });

  it("1. staff can take a piece from start layering through tagging with no permission error", () => {
    createLot({
      designId: "D-01",
      lines: [{ combinationId: "CB-01", size: "M", quantity: 1 }],
      dueDate: "2026-12-31",
    });
    const lot = getDemoSnapshot()!.lots[0]!;
    startLayering({
      lotId: lot.id,
      cuttingMasterId: "W-01",
      issues: [{ source: "roll", sourceId: "R-001", meters: 2 }],
    });
    startCutting(lot.id, true);
    const garments = completeCutting({
      lotId: lot.id,
      cut: [{ combinationId: "CB-01", size: "M", quantity: 1 }],
      leftovers: [],
      wastageMeters: 0,
    });
    const bundle = createBundle({ lotId: lot.id, combinationId: "CB-01", size: "M", quantity: 1 });
    createAssignment({ bundleId: bundle.id, workerId: "W-02", metersGiven: 2, dueDate: "2026-12-31" });
    recordProduction({
      assignmentId: getDemoSnapshot()!.assignments[0]!.id,
      piecesCompleted: 1,
      defects: 0,
      wastageMeters: 0,
      wastageTag: "Measured",
      returnedMeters: 0,
      defectReason: "Other",
      notes: "",
      goodGarmentIds: [garments[0]!.id],
      defectiveGarmentIds: [],
    });
    completeHemming({ garmentIds: [garments[0]!.id], workerId: "W-04" });
    recordQc({
      garmentId: garments[0]!.id,
      inspectorId: "W-06",
      checks: { stitching: true, looseThreads: true, buttonSecurity: true, sizingAccuracy: true, fabricDefects: true },
      result: "Pass",
    });
    completeIroning({ garmentIds: [garments[0]!.id], workerId: "W-08", pressedAndFolded: true });
    const pieces = tagGarments([garments[0]!.id]);
    expect(pieces).toHaveLength(1);
    expect(getDemoSnapshot()!.garments.find((g) => g.id === garments[0]!.id)?.stage).toBe("Finished");
  });

  it("2. staff can fail Final QC and complete rework", () => {
    const qcGarment = getDemoSnapshot()!.garments.find((g) => g.stage === "Final QC")!;
    recordQc({
      garmentId: qcGarment.id,
      inspectorId: "W-06",
      checks: { stitching: false, looseThreads: true, buttonSecurity: true, sizingAccuracy: true, fabricDefects: true },
      result: "Fail",
      reasons: "Loose seam",
      returnTo: "Stitching",
    });
    completeRework(qcGarment.id, "W-02");
    expect(getDemoSnapshot()!.garments.find((g) => g.id === qcGarment.id)?.stage).toBe("Hemming");
  });

  it("3. staff can change a fabric rate and owner sees the new rate", () => {
    const fab = getDemoSnapshot()!.fabrics.find((f) => f.id === "F-01")!;
    updateFabric({
      id: fab.id,
      name: fab.name,
      category: fab.category,
      pattern: fab.pattern,
      shade: fab.shade,
      type: fab.type,
      color: fab.color,
      gsm: fab.gsm,
      supplierId: fab.supplierId,
      ratePerMeter: 999,
      lowStockThreshold: fab.lowStockThreshold,
    });
    signIn("owner", "owner123");
    expect(getDemoSnapshot()!.fabrics.find((f) => f.id === "F-01")?.ratePerMeter).toBe(999);
  });

  it("4. staff can record a purchase and both logins see the same amount", () => {
    const rate = getDemoSnapshot()!.fabrics.find((f) => f.id === "F-01")!.ratePerMeter!;
    addPurchase({
      supplierId: "S-01",
      invoiceNo: "INV-STAFF-1",
      date: "2026-12-26",
      lines: [{ fabricId: "F-01", rolls: [20, 30] }],
    });
    const staffAmount = getDemoSnapshot()!.purchases.find((p) => p.invoiceNo === "INV-STAFF-1")?.amount;
    expect(staffAmount).toBe(50 * rate);
    signIn("owner", "owner123");
    const ownerAmount = getDemoSnapshot()!.purchases.find((p) => p.invoiceNo === "INV-STAFF-1")?.amount;
    expect(ownerAmount).toBe(staffAmount);
  });

  it("5. resetDemoData still throws for staff", () => {
    expect(() => resetDemoData()).toThrow(/owner only/i);
  });
});
