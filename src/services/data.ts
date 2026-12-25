export type UserRole = "owner" | "staff";
export type LotStatus = "Planned" | "In Layering" | "In Cutting" | "In Progress" | "Completed" | "Closed";
export type GarmentStage = "Awaiting Bundle" | "Stitching" | "Hemming" | "Final QC" | "Ironing" | "Tagging" | "Finished";
export const GARMENT_STAGES: readonly GarmentStage[] = [
  "Awaiting Bundle",
  "Stitching",
  "Hemming",
  "Final QC",
  "Ironing",
  "Tagging",
  "Finished",
] as const;
export type PieceStatus = "In Stock" | "Dispatched" | "Received" | "Sold" | "Returned" | "Missing";
export type DefectReason = "Stitching error" | "Fabric fault" | "Size issue" | "Cutting error" | "Other";

export const STANDARD_SIZES = ["XS", "S", "M", "L", "XL", "2XL", "3XL"] as const;

export interface DemoUser {
  id: string;
  name: string;
  role: UserRole;
  workerId?: string;
}

export type CheckResult = "Pending" | "Accepted" | "Rejected";
export type FabricDefectReason = "weaving defect" | "tear" | "hole" | "structural damage" | "other";

export interface RollCheck {
  result: CheckResult;
  reason?: string;
  notes?: string;
  checkedAt?: string;
  checkedBy?: string;
}

export interface Supplier { id: string; code: string; name: string; city: string; }
export interface Fabric { id: string; name: string; category: string; pattern: string; shade: string; type: string; color: string; gsm: number; supplierId: string; ratePerMeter: number; lowStockThreshold: number; }
export interface Roll { id: string; fabricId: string; supplierId: string; invoiceNo: string; purchasedAt: string; originalMeters: number; remainingMeters: number; colorCheck: RollCheck; fabricCheck: RollCheck; confirmedAt?: string; }
export interface Purchase { id: string; fabricId: string; supplierId: string; invoiceNo: string; date: string; meters: number; amount: number; }
export interface MaterialCategory { id: string; name: string; parentId?: string; active: boolean; }
export interface Accessory {
  id: string;
  name: string;
  categoryId: string;
  quantity: number;
  unit: string;
  threshold: number;
  designCode?: string;
  supplierId?: string;
  color?: string;
  shade?: string;
  active: boolean;
}
export interface QcChecks {
  stitching: boolean;
  looseThreads: boolean;
  buttonSecurity: boolean;
  sizingAccuracy: boolean;
  fabricDefects: boolean;
}
export interface QcAttempt {
  id: string;
  garmentId: string;
  lotId: string;
  inspectorId: string;
  date: string;
  checks: QcChecks;
  result: "Pass" | "Fail";
  reasons?: string;
  notes?: string;
  returnTo?: "Stitching" | "Hemming";
}
export interface AccessoryTransaction {
  id: string;
  accessoryId: string;
  type: "receipt" | "deduction";
  quantity: number;
  date: string;
  supplierId?: string;
  invoiceNo?: string;
  lotId?: string;
  note?: string;
}
export interface CombinationFabric { fabricId: string; metersPerPiece: number; }
export interface Combination { id: string; code: string; name: string; fabrics: CombinationFabric[]; sizes: string[]; }
export interface DesignTrim { accessoryId: string; quantityPerGarment: number; }
export interface Design { id: string; name: string; code: string; category: string; consumption: number; combinations: Combination[]; trims: DesignTrim[]; }
export interface LotLine { combinationId: string; size: string; quantity: number; }
export interface FabricIssue { source: "roll" | "remnant"; sourceId: string; fabricId: string; meters: number; }
export interface Lot {
  id: string;
  designId: string;
  target: number;
  lines: LotLine[];
  fabricIssues: FabricIssue[];
  issuedMeters: number;
  dueDate: string;
  status: LotStatus;
  piecesCompleted: number;
  cuttingMasterId?: string;
  markingNotes?: string;
  cuttingWastageMeters?: number;
}
export interface GarmentHistoryEntry { stage: GarmentStage; date: string; user: string; note?: string; }
export interface Garment {
  id: string;
  lotId: string;
  combinationId: string;
  size: string;
  stage: GarmentStage;
  bundleId?: string;
  hold?: { reason: string; fabricId?: string; notes?: string; flaggedAt: string; flaggedBy: string };
  reworkCount: number;
  trimsDeducted: boolean;
  serial?: string;
  history: GarmentHistoryEntry[];
}
export interface Remnant {
  id: string;
  fabricId: string;
  color: string;
  category: string;
  originalMeters: number;
  remainingMeters: number;
  sourceLotId: string;
  date: string;
}
export interface Bundle {
  id: string;
  lotId: string;
  combinationId: string;
  size: string;
  garmentIds: string[];
  assignmentId?: string;
}
export interface Worker { id: string; name: string; phone: string; skill: string; joinedAt: string; lossValue: number; }
export interface Assignment { id: string; lotId: string; bundleId?: string; workerId: string; metersGiven: number; quantityAssigned: number; assignedAt: string; dueDate: string; }
export interface ProductionEntry { id: string; assignmentId: string; workerId: string; lotId: string; date: string; piecesCompleted: number; defects: number; wastageMeters: number; wastageTag: "Measured" | "Estimated"; returnedMeters: number; defectReason: DefectReason; notes: string; }
export interface Store { id: string; name: string; city: string; contact: string; }
export const BRAND_PREFIX = "BMT";
export interface Piece { serial: string; lotId: string; designId: string; combinationId: string; size: string; garmentId?: string; status: PieceStatus; }
export interface Challan { id: string; storeId: string; date: string; serials: string[]; receivedSerials: string[]; }
export interface ProductionDay { date: string; workerId: string; pieces: number; wastage: number; }
export interface RevenueDay { date: string; amount: number; }
export interface AuditEntry { id: string; date: string; user: string; action: string; detail: string; }
export interface OpeningStock { id: string; date: string; fabricId: string; meters: number; }

export interface FabricView extends Omit<Fabric, "ratePerMeter"> { stockMeters: number; ratePerMeter?: number; }
export interface WorkerView extends Omit<Worker, "lossValue"> { lossValue?: number; }
export interface DemoSnapshot {
  user: DemoUser;
  suppliers: Supplier[];
  fabrics: FabricView[];
  rolls: Roll[];
  purchases: Purchase[];
  materialCategories: MaterialCategory[];
  accessories: Accessory[];
  accessoryTransactions: AccessoryTransaction[];
  designs: Design[];
  lots: Lot[];
  garments: Garment[];
  bundles: Bundle[];
  qcAttempts: QcAttempt[];
  remnants: Remnant[];
  workers: WorkerView[];
  assignments: Assignment[];
  productionEntries: ProductionEntry[];
  stores: Store[];
  pieces: Piece[];
  challans: Challan[];
  productionHistory: ProductionDay[];
  revenueHistory?: RevenueDay[];
  auditLog: AuditEntry[];
  openingStock: OpeningStock[];
}

interface DemoStore {
  version: 8;
  session: DemoUser | null;
  suppliers: Supplier[];
  fabrics: Fabric[];
  rolls: Roll[];
  purchases: Purchase[];
  materialCategories: MaterialCategory[];
  accessories: Accessory[];
  accessoryTransactions: AccessoryTransaction[];
  designs: Design[];
  lots: Lot[];
  garments: Garment[];
  bundles: Bundle[];
  qcAttempts: QcAttempt[];
  remnants: Remnant[];
  workers: Worker[];
  assignments: Assignment[];
  productionEntries: ProductionEntry[];
  stores: Store[];
  pieces: Piece[];
  challans: Challan[];
  productionHistory: ProductionDay[];
  revenueHistory: RevenueDay[];
  auditLog: AuditEntry[];
  openingStock: OpeningStock[];
  sequence: number;
}

const STORAGE_KEY = "stitchtrack.demo.v8";
const STAFF_WORKER_ID = "W-03";
const STAFF_ACCOUNTS: Record<string, { password: string; user: DemoUser }> = {
  owner: { password: "owner123", user: { id: "U-OWNER", name: "Rhea Kapoor", role: "owner" } },
  staff: { password: "staff123", user: { id: "U-STAFF", name: "Nikhil Rao", role: "staff", workerId: STAFF_WORKER_ID } },
};

const dateAgo = (days: number): string => {
  const date = new Date();
  date.setDate(date.getDate() - days);
  return date.toISOString().slice(0, 10);
};
const money = (amount: number): number => Math.round(amount * 100) / 100;

function createSeed(): DemoStore {
  const suppliers: Supplier[] = [
    { id: "S-01", code: "FS1", name: "Meridian Textiles", city: "Surat" },
    { id: "S-02", code: "FS2", name: "Indigo Loom House", city: "Ahmedabad" },
    { id: "S-03", code: "FS3", name: "Cotton & Co.", city: "Mumbai" },
  ];
  const fabrics: Fabric[] = [
    { id: "F-01", name: "Cotton Poplin", category: "Plain", pattern: "", shade: "Cloud white", type: "Cotton", color: "Cloud white", gsm: 120, supplierId: "S-03", ratePerMeter: 245, lowStockThreshold: 180 },
    { id: "F-02", name: "Linen Blend", category: "Plain", pattern: "", shade: "Oat", type: "Linen", color: "Oat", gsm: 165, supplierId: "S-01", ratePerMeter: 390, lowStockThreshold: 140 },
    { id: "F-03", name: "Indigo Denim", category: "Powerloom", pattern: "Twill weave", shade: "Deep indigo", type: "Denim", color: "Deep indigo", gsm: 280, supplierId: "S-02", ratePerMeter: 520, lowStockThreshold: 120 },
    { id: "F-04", name: "Modal Jersey", category: "Plain", pattern: "", shade: "Sage", type: "Knit", color: "Sage", gsm: 180, supplierId: "S-03", ratePerMeter: 315, lowStockThreshold: 160 },
    { id: "F-05", name: "Cotton Twill", category: "Powerloom", pattern: "Diagonal twill", shade: "Warm khaki", type: "Twill", color: "Warm khaki", gsm: 240, supplierId: "S-01", ratePerMeter: 355, lowStockThreshold: 160 },
    { id: "F-06", name: "Satin Charcoal", category: "Plain", pattern: "", shade: "Charcoal", type: "Satin", color: "Charcoal", gsm: 150, supplierId: "S-02", ratePerMeter: 440, lowStockThreshold: 100 },
    { id: "F-07", name: "Handloom Green", category: "Handloom", pattern: "Ikat", shade: "Emerald", type: "Handloom Cotton", color: "Green", gsm: 140, supplierId: "S-01", ratePerMeter: 410, lowStockThreshold: 100 },
    { id: "F-08", name: "Handloom Light Green", category: "Handloom", pattern: "Block Print", shade: "Mint", type: "Handloom Cotton", color: "Light Green", gsm: 140, supplierId: "S-01", ratePerMeter: 415, lowStockThreshold: 100 },
    { id: "F-09", name: "Handloom Red", category: "Handloom", pattern: "Woven Border", shade: "Crimson", type: "Handloom Cotton", color: "Red", gsm: 145, supplierId: "S-02", ratePerMeter: 425, lowStockThreshold: 100 },
    { id: "F-10", name: "Handloom Blue", category: "Handloom", pattern: "Jamdani", shade: "Royal", type: "Handloom Cotton", color: "Blue", gsm: 145, supplierId: "S-02", ratePerMeter: 430, lowStockThreshold: 100 },
    { id: "F-11", name: "Plain Purple", category: "Plain", pattern: "", shade: "Plum", type: "Cotton", color: "Purple", gsm: 125, supplierId: "S-03", ratePerMeter: 260, lowStockThreshold: 100 },
    { id: "F-12", name: "Plain Maroon", category: "Plain", pattern: "", shade: "Wine", type: "Cotton", color: "Maroon", gsm: 125, supplierId: "S-03", ratePerMeter: 265, lowStockThreshold: 100 },
    { id: "F-13", name: "Plain Yellow", category: "Plain", pattern: "", shade: "Mustard", type: "Cotton", color: "Yellow", gsm: 125, supplierId: "S-03", ratePerMeter: 255, lowStockThreshold: 100 },
    { id: "F-14", name: "Plain Black", category: "Plain", pattern: "", shade: "Jet", type: "Cotton", color: "Black", gsm: 130, supplierId: "S-03", ratePerMeter: 260, lowStockThreshold: 100 },
  ];
  const acceptedCheck = (d: string): RollCheck => ({ result: "Accepted", checkedAt: `${d}T10:00:00`, checkedBy: "Rhea Kapoor" });
  const pendingCheck = (): RollCheck => ({ result: "Pending" });
  const seededRolls: Roll[] = fabrics.flatMap((fabric, index) => {
    const d1 = dateAgo(18 + index);
    const d2 = dateAgo(9 + index);
    return [
      { id: `R-${String(index * 2 + 1).padStart(3, "0")}`, fabricId: fabric.id, supplierId: fabric.supplierId, invoiceNo: `INV-26-${String(210 + index)}`, purchasedAt: d1, originalMeters: 280 + index * 12, remainingMeters: 198 + index * 10, colorCheck: acceptedCheck(d1), fabricCheck: acceptedCheck(d1), confirmedAt: `${d1}T11:00:00` },
      { id: `R-${String(index * 2 + 2).padStart(3, "0")}`, fabricId: fabric.id, supplierId: suppliers[(index + 1) % suppliers.length]?.id ?? "S-01", invoiceNo: `INV-26-${String(216 + index)}`, purchasedAt: d2, originalMeters: 240 + index * 9, remainingMeters: 156 + index * 8, colorCheck: acceptedCheck(d2), fabricCheck: acceptedCheck(d2), confirmedAt: `${d2}T11:00:00` },
    ];
  });
  const pendingSpecs: Array<{ fabricId: string; count: number; baseLen: number }> = [
    { fabricId: "F-07", count: 20, baseLen: 42 },
    { fabricId: "F-03", count: 20, baseLen: 48 },
    { fabricId: "F-01", count: 10, baseLen: 55 },
  ];
  let pendingIdx = 101;
  const pendingRolls: Roll[] = pendingSpecs.flatMap((spec) =>
    Array.from({ length: spec.count }, (_, i) => {
      const len = spec.baseLen + ((i * 7) % 15);
      return {
        id: `R-${String(pendingIdx++).padStart(3, "0")}`,
        fabricId: spec.fabricId,
        supplierId: "S-01",
        invoiceNo: "INV-26-300",
        purchasedAt: dateAgo(1),
        originalMeters: len,
        remainingMeters: len,
        colorCheck: pendingCheck(),
        fabricCheck: pendingCheck(),
      };
    }),
  );
  const rolls: Roll[] = [...pendingRolls, ...seededRolls];
  const purchases: Purchase[] = rolls.slice(0, 6).map((roll, index) => {
    const fabric = fabrics.find((item) => item.id === roll.fabricId) ?? fabrics[0]!;
    return { id: `P-${String(index + 1).padStart(3, "0")}`, fabricId: roll.fabricId, supplierId: roll.supplierId, invoiceNo: roll.invoiceNo, date: roll.purchasedAt, meters: roll.originalMeters, amount: money(roll.originalMeters * fabric.ratePerMeter) };
  });
  const materialCategories: MaterialCategory[] = [
    { id: "MC-01", name: "Buttons", active: true },
    { id: "MC-02", name: "Wooden", parentId: "MC-01", active: true },
    { id: "MC-03", name: "Plastic", parentId: "MC-01", active: true },
    { id: "MC-04", name: "Metal", parentId: "MC-01", active: true },
    { id: "MC-05", name: "Lining", active: true },
    { id: "MC-06", name: "Threads", active: true },
    { id: "MC-07", name: "Blue", parentId: "MC-06", active: true },
    { id: "MC-08", name: "Other", active: true },
  ];
  const accessories: Accessory[] = [
    { id: "A-01", name: "Matte buttons", categoryId: "MC-02", designCode: "BTN-WD-01", quantity: 1640, unit: "pcs", threshold: 500, active: true },
    { id: "A-02", name: "Metal zips", categoryId: "MC-08", quantity: 280, unit: "pcs", threshold: 100, active: true },
    { id: "A-03", name: "Core-spun thread", categoryId: "MC-07", color: "Blue", shade: "Navy", quantity: 42, unit: "cones", threshold: 12, active: true },
    { id: "A-04", name: "Woven labels", categoryId: "MC-08", quantity: 720, unit: "pcs", threshold: 240, active: true },
    { id: "A-05", name: "Cotton Voile Lining", categoryId: "MC-05", supplierId: "S-03", color: "Cloud white", quantity: 320, unit: "m", threshold: 80, active: true },
    { id: "A-06", name: "Sky Blue Thread", categoryId: "MC-07", color: "Blue", shade: "Sky Blue", quantity: 25, unit: "cones", threshold: 8, active: true },
    { id: "A-07", name: "Royal Blue Thread", categoryId: "MC-07", color: "Blue", shade: "Royal Blue", quantity: 20, unit: "cones", threshold: 8, active: true },
    { id: "A-08", name: "Teal Thread", categoryId: "MC-07", color: "Blue", shade: "Teal", quantity: 18, unit: "cones", threshold: 8, active: true },
  ];
  const accessoryTransactions: AccessoryTransaction[] = [
    { id: "AT-001", accessoryId: "A-01", type: "receipt", quantity: 1640, date: dateAgo(12), invoiceNo: "TRM-101", note: "Opening stock" },
  ];
  const designs: Design[] = [
    {
      id: "D-01",
      name: "The Everyday Shirt",
      code: "SH-101",
      category: "Shirts",
      consumption: 1.65,
      combinations: [
        { id: "CB-01", code: "C1", name: "Cloud White Poplin", fabrics: [{ fabricId: "F-01", metersPerPiece: 1.65 }], sizes: ["S", "M", "L", "XL"] },
      ],
      trims: [
        { accessoryId: "A-01", quantityPerGarment: 6 },
        { accessoryId: "A-03", quantityPerGarment: 0.1 },
      ],
    },
    {
      id: "D-02",
      name: "Harbor Trousers",
      code: "TR-208",
      category: "Trousers",
      consumption: 1.9,
      combinations: [
        { id: "CB-02", code: "C1", name: "Deep Indigo Denim", fabrics: [{ fabricId: "F-03", metersPerPiece: 1.9 }], sizes: ["S", "M", "L", "XL", "2XL"] },
      ],
      trims: [
        { accessoryId: "A-01", quantityPerGarment: 2 },
        { accessoryId: "A-02", quantityPerGarment: 1 },
      ],
    },
    {
      id: "D-03",
      name: "Softform Tee",
      code: "KN-042",
      category: "Knitwear",
      consumption: 1.25,
      combinations: [
        { id: "CB-03", code: "C1", name: "Sage Modal", fabrics: [{ fabricId: "F-04", metersPerPiece: 1.25 }], sizes: ["XS", "S", "M", "L", "XL"] },
      ],
      trims: [{ accessoryId: "A-04", quantityPerGarment: 1 }],
    },
    {
      id: "D-04",
      name: "Linen Day Dress",
      code: "DR-315",
      category: "Dresses",
      consumption: 2.45,
      combinations: [
        { id: "CB-04", code: "C1", name: "Oat Linen", fabrics: [{ fabricId: "F-02", metersPerPiece: 2.45 }], sizes: ["XS", "S", "M", "L"] },
      ],
      trims: [{ accessoryId: "A-05", quantityPerGarment: 1.2 }],
    },
    {
      id: "D-05",
      name: "Kurti",
      code: "KU-101",
      category: "Kurtis",
      consumption: 2.5,
      combinations: [
        { id: "CB-05", code: "C1", name: "Green + Purple", fabrics: [{ fabricId: "F-07", metersPerPiece: 1.5 }, { fabricId: "F-11", metersPerPiece: 1.0 }], sizes: ["S", "M", "L", "XL"] },
        { id: "CB-06", code: "C2", name: "Light Green + Yellow", fabrics: [{ fabricId: "F-08", metersPerPiece: 1.5 }, { fabricId: "F-13", metersPerPiece: 1.0 }], sizes: ["S", "M", "L", "XL"] },
        { id: "CB-07", code: "C3", name: "Red + Black", fabrics: [{ fabricId: "F-09", metersPerPiece: 1.5 }, { fabricId: "F-14", metersPerPiece: 1.0 }], sizes: ["M", "L", "XL", "2XL"] },
        { id: "CB-08", code: "C4", name: "Blue + Maroon", fabrics: [{ fabricId: "F-10", metersPerPiece: 1.5 }, { fabricId: "F-12", metersPerPiece: 1.0 }], sizes: ["S", "M", "L", "XL", "2XL"] },
      ],
      trims: [
        { accessoryId: "A-01", quantityPerGarment: 4 },
        { accessoryId: "A-03", quantityPerGarment: 0.15 },
      ],
    },
  ];
  const workers: Worker[] = [
    { id: "W-01", name: "Aarav Patel", phone: "+91 98210 45120", skill: "Cutting", joinedAt: dateAgo(410), lossValue: 980 },
    { id: "W-02", name: "Priya Desai", phone: "+91 98210 45121", skill: "Stitching", joinedAt: dateAgo(355), lossValue: 640 },
    { id: STAFF_WORKER_ID, name: "Nikhil Rao", phone: "+91 98210 45122", skill: "Stitching", joinedAt: dateAgo(280), lossValue: 420 },
    { id: "W-04", name: "Meera Shah", phone: "+91 98210 45123", skill: "Finishing", joinedAt: dateAgo(225), lossValue: 1180 },
    { id: "W-05", name: "Kabir Singh", phone: "+91 98210 45124", skill: "Cutting", joinedAt: dateAgo(190), lossValue: 310 },
    { id: "W-06", name: "Anaya Joshi", phone: "+91 98210 45125", skill: "Quality check", joinedAt: dateAgo(160), lossValue: 780 },
    { id: "W-07", name: "Ishaan Mehta", phone: "+91 98210 45126", skill: "Stitching", joinedAt: dateAgo(130), lossValue: 560 },
    { id: "W-08", name: "Sana Iyer", phone: "+91 98210 45127", skill: "Finishing", joinedAt: dateAgo(90), lossValue: 260 },
  ];
  const lots: Lot[] = [
    {
      id: "LOT-26041",
      designId: "D-01",
      target: 120,
      lines: [
        { combinationId: "CB-01", size: "S", quantity: 30 },
        { combinationId: "CB-01", size: "M", quantity: 40 },
        { combinationId: "CB-01", size: "L", quantity: 30 },
        { combinationId: "CB-01", size: "XL", quantity: 20 },
      ],
      fabricIssues: [{ source: "roll", sourceId: "R-001", fabricId: "F-01", meters: 205 }],
      issuedMeters: 205,
      dueDate: dateAgo(-3),
      status: "Completed",
      piecesCompleted: 116,
    },
    {
      id: "LOT-26042",
      designId: "D-02",
      target: 96,
      lines: [
        { combinationId: "CB-02", size: "M", quantity: 36 },
        { combinationId: "CB-02", size: "L", quantity: 36 },
        { combinationId: "CB-02", size: "XL", quantity: 24 },
      ],
      fabricIssues: [{ source: "roll", sourceId: "R-005", fabricId: "F-03", meters: 190 }],
      issuedMeters: 190,
      dueDate: dateAgo(-2),
      status: "In Progress",
      piecesCompleted: 62,
    },
    {
      id: "LOT-26043",
      designId: "D-03",
      target: 144,
      lines: [
        { combinationId: "CB-03", size: "S", quantity: 48 },
        { combinationId: "CB-03", size: "M", quantity: 48 },
        { combinationId: "CB-03", size: "L", quantity: 48 },
      ],
      fabricIssues: [{ source: "roll", sourceId: "R-007", fabricId: "F-04", meters: 184 }],
      issuedMeters: 184,
      dueDate: dateAgo(-5),
      status: "In Progress",
      piecesCompleted: 91,
    },
    {
      id: "LOT-26044",
      designId: "D-04",
      target: 72,
      lines: [
        { combinationId: "CB-04", size: "S", quantity: 24 },
        { combinationId: "CB-04", size: "M", quantity: 24 },
        { combinationId: "CB-04", size: "L", quantity: 24 },
      ],
      fabricIssues: [],
      issuedMeters: 0,
      dueDate: dateAgo(-8),
      status: "Planned",
      piecesCompleted: 0,
    },
    {
      id: "LOT-26045",
      designId: "D-01",
      target: 60,
      lines: [
        { combinationId: "CB-01", size: "M", quantity: 30 },
        { combinationId: "CB-01", size: "L", quantity: 30 },
      ],
      fabricIssues: [{ source: "roll", sourceId: "R-009", fabricId: "F-05", meters: 114 }],
      issuedMeters: 114,
      dueDate: dateAgo(2),
      status: "Closed",
      piecesCompleted: 58,
    },
    {
      id: "LOT-26046",
      designId: "D-05",
      target: 40,
      lines: [
        { combinationId: "CB-05", size: "M", quantity: 20 },
        { combinationId: "CB-05", size: "L", quantity: 20 },
      ],
      fabricIssues: [
        { source: "roll", sourceId: "R-013", fabricId: "F-07", meters: 60 },
        { source: "roll", sourceId: "R-021", fabricId: "F-11", meters: 40 },
      ],
      issuedMeters: 100,
      dueDate: dateAgo(-6),
      status: "In Layering",
      piecesCompleted: 0,
      cuttingMasterId: "W-01",
      markingNotes: "Standard Kurti lay",
    },
    {
      id: "LOT-26047",
      designId: "D-01",
      target: 30,
      lines: [
        { combinationId: "CB-01", size: "M", quantity: 15 },
        { combinationId: "CB-01", size: "L", quantity: 15 },
      ],
      fabricIssues: [{ source: "roll", sourceId: "R-002", fabricId: "F-01", meters: 50 }],
      issuedMeters: 50,
      dueDate: dateAgo(-4),
      status: "In Cutting",
      piecesCompleted: 0,
      cuttingMasterId: "W-05",
    },
  ];
  const garments: Garment[] = [
    ...Array.from({ length: 12 }, (_, i) => ({
      id: `G-${String(i + 1).padStart(4, "0")}`,
      lotId: "LOT-26042",
      combinationId: "CB-02",
      size: i < 4 ? "M" : i < 8 ? "L" : "XL",
      stage: (i < 4 ? "Awaiting Bundle" : i < 8 ? "Stitching" : "Hemming") as GarmentStage,
      ...(i >= 4 && i < 8 ? { bundleId: "BD-003" } : {}),
      ...(i === 4 ? { hold: { reason: "On Hold - Defect Found: Fabric fault", fabricId: "F-03", notes: "Slub in denim", flaggedAt: dateAgo(1), flaggedBy: "Nikhil Rao" } } : {}),
      reworkCount: 0,
      trimsDeducted: false,
      history: [{ stage: "Awaiting Bundle" as GarmentStage, date: dateAgo(3), user: "Rhea Kapoor" }],
    })),
    ...Array.from({ length: 8 }, (_, i) => ({
      id: `G-${String(i + 13).padStart(4, "0")}`,
      lotId: "LOT-26043",
      combinationId: "CB-03",
      size: i < 4 ? "S" : "M",
      stage: (i < 3 ? "Awaiting Bundle" : i < 6 ? "Final QC" : "Ironing") as GarmentStage,
      reworkCount: 0,
      trimsDeducted: i >= 3,
      history: [{ stage: "Awaiting Bundle" as GarmentStage, date: dateAgo(2), user: "Rhea Kapoor" }],
    })),
  ];
  const remnants: Remnant[] = [
    { id: "RM-001", fabricId: "F-01", color: "Cloud white", category: "Plain", originalMeters: 12.5, remainingMeters: 12.5, sourceLotId: "LOT-26041", date: dateAgo(4) },
    { id: "RM-002", fabricId: "F-03", color: "Deep indigo", category: "Powerloom", originalMeters: 8.0, remainingMeters: 8.0, sourceLotId: "LOT-26042", date: dateAgo(2) },
  ];
  const bundles: Bundle[] = workers.map((worker, index) => {
    const lotId = lots[index % 3]?.id ?? lots[0]!.id;
    const lot = lots.find((l) => l.id === lotId)!;
    return {
      id: `BD-${String(index + 1).padStart(3, "0")}`,
      lotId,
      combinationId: lot.lines[0]?.combinationId ?? "CB-01",
      size: lot.lines[0]?.size ?? "M",
      garmentIds: index === 2 ? ["G-0005", "G-0006", "G-0007", "G-0008"] : [],
      assignmentId: `AS-${String(index + 1).padStart(3, "0")}`,
    };
  });
  const assignments: Assignment[] = workers.map((worker, index) => ({
    id: `AS-${String(index + 1).padStart(3, "0")}`,
    lotId: lots[index % 3]?.id ?? lots[0]!.id,
    bundleId: `BD-${String(index + 1).padStart(3, "0")}`,
    workerId: worker.id,
    metersGiven: 22 + (index % 4) * 4,
    quantityAssigned: 14 + (index % 5) * 3,
    assignedAt: dateAgo(index % 7),
    dueDate: dateAgo(-((index % 4) + 1)),
  }));
  const productionEntries: ProductionEntry[] = assignments.slice(0, 6).map((assignment, index) => ({
    id: `PR-${String(index + 1).padStart(3, "0")}`,
    assignmentId: assignment.id,
    workerId: assignment.workerId,
    lotId: assignment.lotId,
    date: dateAgo(index + 1),
    piecesCompleted: 8 + (index % 4) * 2,
    defects: index % 3,
    wastageMeters: money(0.7 + index * 0.13),
    wastageTag: index % 2 === 0 ? "Measured" : "Estimated",
    returnedMeters: money(1.2 + index * 0.15),
    defectReason: (["Stitching error", "Fabric fault", "Size issue", "Cutting error", "Other"] as DefectReason[])[index % 5] ?? "Other",
    notes: index % 2 === 0 ? "Batch checked at end of shift." : "Minor adjustment completed.",
  }));
  const stores: Store[] = [
    { id: "ST-01", name: "Thread & Form", city: "Mumbai", contact: "+91 22 4020 1820" },
    { id: "ST-02", name: "The Garment Room", city: "Pune", contact: "+91 20 4860 2210" },
    { id: "ST-03", name: "Common Ground", city: "Bengaluru", contact: "+91 80 4412 0660" },
    { id: "ST-04", name: "Studio Supply", city: "Delhi", contact: "+91 11 4980 1370" },
  ];
  const pieces: Piece[] = Array.from({ length: 320 }, (_, index) => {
    const serialNumber = String(index + 1).padStart(6, "0");
    const dispatched = index < 120;
    const status: PieceStatus = index < 100 ? "Received" : index < 120 ? "Missing" : "In Stock";
    const design = designs[index % designs.length] ?? designs[0]!;
    const combo = design.combinations[0]!;
    return {
      serial: `SKU-LOT-${serialNumber}`,
      lotId: lots[index % lots.length]?.id ?? lots[0]!.id,
      designId: design.id,
      combinationId: combo.id,
      size: combo.sizes[index % combo.sizes.length] ?? "M",
      status: dispatched ? status : "In Stock",
    };
  });
  const sentSerials = pieces.slice(0, 120).map((piece) => piece.serial);
  const receivedSerials = pieces.slice(0, 100).map((piece) => piece.serial);
  const productionHistory: ProductionDay[] = Array.from({ length: 30 }, (_, dayIndex) => {
    const date = dateAgo(29 - dayIndex);
    return workers.slice(0, 5).map((worker, workerIndex) => ({
      date,
      workerId: worker.id,
      pieces: 14 + ((dayIndex * 3 + workerIndex * 7) % 18),
      wastage: money(0.35 + ((dayIndex + workerIndex * 2) % 7) * 0.12),
    }));
  }).flat();
  const revenueHistory: RevenueDay[] = Array.from({ length: 30 }, (_, index) => ({ date: dateAgo(29 - index), amount: 9200 + ((index * 713) % 6800) }));
  const qcAttempts: QcAttempt[] = [];
  return {
    version: 8,
    session: null,
    suppliers,
    fabrics,
    rolls,
    purchases,
    materialCategories,
    accessories,
    accessoryTransactions,
    designs,
    lots,
    garments,
    bundles,
    qcAttempts,
    remnants,
    workers,
    assignments,
    productionEntries,
    stores,
    pieces,
    challans: [{ id: "CH-26018", storeId: "ST-01", date: dateAgo(4), serials: sentSerials, receivedSerials }],
    productionHistory,
    revenueHistory,
    auditLog: [
      { id: "AU-001", date: `${dateAgo(0)}T09:10:00`, user: "Rhea Kapoor", action: "Receipt reconciled", detail: "CH-26018 · 100 received, 20 missing" },
      { id: "AU-002", date: `${dateAgo(1)}T15:40:00`, user: "Rhea Kapoor", action: "Lot completed", detail: "LOT-26041 · The Everyday Shirt" },
      { id: "AU-003", date: `${dateAgo(2)}T11:25:00`, user: "Rhea Kapoor", action: "Fabric received", detail: "Cotton Poplin · 280 m" },
    ],
    openingStock: [{ id: "OS-001", date: dateAgo(30), fabricId: "F-01", meters: 480 }],
    sequence: 321,
  };
}

function persist(state: DemoStore): void {
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
}

function readStore(): DemoStore {
  if (typeof window === "undefined") return createSeed();
  const stored = window.localStorage.getItem(STORAGE_KEY);
  if (stored) {
    try {
      const parsed = JSON.parse(stored) as DemoStore;
      if (parsed.version === 8 && Array.isArray(parsed.fabrics)) return parsed;
    } catch {
      window.localStorage.removeItem(STORAGE_KEY);
    }
  }
  const state = createSeed();
  persist(state);
  return state;
}

function currentUser(state: DemoStore): DemoUser {
  if (!state.session) throw new Error("Please sign in to continue.");
  return state.session;
}

function requireOwner(state: DemoStore): DemoUser {
  const user = currentUser(state);
  if (user.role !== "owner") throw new Error("This action is available to the owner only.");
  return user;
}

function audit(state: DemoStore, user: DemoUser, action: string, detail: string): void {
  state.auditLog.unshift({
    id: `AU-${String(state.sequence++).padStart(3, "0")}`,
    date: new Date().toISOString(),
    user: user.name,
    action,
    detail,
  });
}

export function isRollUsable(roll: Roll): boolean {
  return roll.colorCheck.result === "Accepted" && roll.fabricCheck.result === "Accepted" && Boolean(roll.confirmedAt);
}

function stockByFabric(state: DemoStore, fabricId: string): number {
  return state.rolls.filter((roll) => roll.fabricId === fabricId && isRollUsable(roll)).reduce((sum, roll) => sum + roll.remainingMeters, 0);
}

function makeSnapshot(state: DemoStore, user: DemoUser): DemoSnapshot {
  const owner = user.role === "owner";
  const workerId = user.workerId;
  const assignments = owner ? state.assignments : state.assignments.filter((assignment) => assignment.workerId === workerId);
  const allowedLotIds = new Set(assignments.map((assignment) => assignment.lotId));
  const lots = owner ? state.lots : state.lots.filter((lot) => allowedLotIds.has(lot.id));
  const workerIds = new Set(owner ? state.workers.map((worker) => worker.id) : workerId ? [workerId] : []);
  const pieces = owner ? state.pieces : state.pieces.filter((piece) => lots.some((lot) => lot.id === piece.lotId));
  return {
    user,
    suppliers: owner ? state.suppliers : [],
    fabrics: state.fabrics.map((fabric) => {
      const stockMeters = stockByFabric(state, fabric.id);
      return owner ? { ...fabric, stockMeters } : {
        id: fabric.id,
        name: fabric.name,
        category: fabric.category,
        pattern: fabric.pattern,
        shade: fabric.shade,
        type: fabric.type,
        color: fabric.color,
        gsm: fabric.gsm,
        supplierId: fabric.supplierId,
        lowStockThreshold: fabric.lowStockThreshold,
        stockMeters,
      };
    }),
    rolls: owner ? state.rolls : state.rolls.filter((roll) => lots.some((lot) => lot.fabricIssues.some((fi) => fi.fabricId === roll.fabricId))),
    purchases: owner ? state.purchases : [],
    materialCategories: state.materialCategories,
    accessories: state.accessories,
    accessoryTransactions: owner ? state.accessoryTransactions : [],
    designs: owner ? state.designs : state.designs.filter((design) => lots.some((lot) => lot.designId === design.id)),
    lots,
    garments: owner
      ? state.garments
      : (() => {
          const ownBundles = state.bundles.filter((b) => assignments.some((a) => a.id === b.assignmentId));
          const ownIds = new Set(ownBundles.flatMap((b) => b.garmentIds));
          return state.garments.filter((g) => ownIds.has(g.id));
        })(),
    bundles: owner ? state.bundles : state.bundles.filter((b) => assignments.some((a) => a.id === b.assignmentId)),
    qcAttempts: owner ? state.qcAttempts : [],
    remnants: owner ? state.remnants : [],
    workers: owner ? state.workers.map((worker) => ({ ...worker })) : state.workers.filter((worker) => workerIds.has(worker.id)).map((worker) => ({ id: worker.id, name: worker.name, phone: worker.phone, skill: worker.skill, joinedAt: worker.joinedAt })),
    assignments,
    productionEntries: owner ? state.productionEntries : state.productionEntries.filter((entry) => entry.workerId === workerId),
    stores: state.stores,
    pieces,
    challans: owner ? state.challans : [],
    productionHistory: owner ? state.productionHistory : state.productionHistory.filter((item) => item.workerId === workerId),
    ...(owner ? { revenueHistory: state.revenueHistory } : {}),
    auditLog: owner ? state.auditLog : [],
    openingStock: owner ? state.openingStock : [],
  };
}

export function getCurrentUser(): DemoUser | null {
  return readStore().session;
}

export function getDemoSnapshot(): DemoSnapshot | null {
  const state = readStore();
  return state.session ? makeSnapshot(state, state.session) : null;
}

export function signIn(username: string, password: string): DemoUser {
  const account = STAFF_ACCOUNTS[username.trim().toLowerCase()];
  if (!account || account.password !== password) throw new Error("Those demo details don't match. Try owner / owner123 or staff / staff123.");
  const state = readStore();
  state.session = account.user;
  persist(state);
  return account.user;
}

export function signOut(): void {
  const state = readStore();
  state.session = null;
  persist(state);
}

export function addPurchase(input: {
  supplierId: string;
  invoiceNo: string;
  date: string;
  lines: { fabricId: string; rolls: number[] }[];
}): void {
  const state = readStore();
  const user = requireOwner(state);
  if (!state.suppliers.some((s) => s.id === input.supplierId)) throw new Error("Choose a valid supplier.");
  if (!input.invoiceNo.trim()) throw new Error("Enter an invoice number.");
  if (!input.lines.length) throw new Error("Add at least one fabric line.");
  const resolvedLines = input.lines.map((line) => {
    const fabric = state.fabrics.find((item) => item.id === line.fabricId);
    if (!fabric) throw new Error("Choose a fabric for every line.");
    if (!line.rolls.length || line.rolls.some((length) => length <= 0 || Number.isNaN(length))) {
      throw new Error(`Add positive thana lengths for ${fabric.name}.`);
    }
    const meters = money(line.rolls.reduce((sum, length) => sum + length, 0));
    return { fabric, rolls: line.rolls, meters };
  });

  for (const { fabric, rolls, meters } of resolvedLines) {
    const id = `P-${String(state.sequence++).padStart(3, "0")}`;
    state.purchases.unshift({
      id,
      fabricId: fabric.id,
      supplierId: input.supplierId,
      invoiceNo: input.invoiceNo.trim(),
      date: input.date,
      meters,
      amount: money(meters * fabric.ratePerMeter),
    });
    for (const length of rolls) {
      state.rolls.unshift({
        id: `R-${String(state.sequence++).padStart(3, "0")}`,
        fabricId: fabric.id,
        supplierId: input.supplierId,
        invoiceNo: input.invoiceNo.trim(),
        purchasedAt: input.date,
        originalMeters: length,
        remainingMeters: length,
        colorCheck: { result: "Pending" },
        fabricCheck: { result: "Pending" },
      });
    }
  }
  const totalMeters = money(resolvedLines.reduce((sum, l) => sum + l.meters, 0));
  audit(state, user, "Purchase recorded", `${input.invoiceNo.trim()} · ${resolvedLines.length} fabric(s) · ${totalMeters} m`);
  persist(state);
}

export function addOpeningStock(input: { date: string; fabricId: string; meters: number }): void {
  const state = readStore();
  const user = requireOwner(state);
  const fabric = state.fabrics.find((item) => item.id === input.fabricId);
  if (!fabric || input.meters <= 0) throw new Error("Choose a fabric and enter a positive meter count.");
  const id = `OS-${String(state.sequence++).padStart(3, "0")}`;
  const now = new Date().toISOString();
  state.openingStock.unshift({ id, date: input.date, fabricId: input.fabricId, meters: input.meters });
  state.rolls.unshift({
    id: `R-${String(state.sequence++).padStart(3, "0")}`,
    fabricId: input.fabricId,
    supplierId: fabric.supplierId,
    invoiceNo: "OPENING",
    purchasedAt: input.date,
    originalMeters: input.meters,
    remainingMeters: input.meters,
    colorCheck: { result: "Accepted", checkedAt: now, checkedBy: user.name },
    fabricCheck: { result: "Accepted", checkedAt: now, checkedBy: user.name },
    confirmedAt: now,
  });
  audit(state, user, "Opening stock counted", `${fabric.name} · ${input.meters} m`);
  persist(state);
}

export function inspectRoll(input: {
  rollId: string;
  check: "color" | "fabric";
  result: "Accepted" | "Rejected";
  reason?: string;
  notes?: string;
}): void {
  const state = readStore();
  const user = requireOwner(state);
  const roll = state.rolls.find((r) => r.id === input.rollId);
  if (!roll) throw new Error("Thana not found.");
  if (roll.confirmedAt) throw new Error("This delivery has already been confirmed.");
  const now = new Date().toISOString();
  if (input.check === "color") {
    roll.colorCheck = {
      result: input.result,
      ...(input.reason?.trim() ? { reason: input.reason.trim() } : {}),
      ...(input.notes?.trim() ? { notes: input.notes.trim() } : {}),
      checkedAt: now,
      checkedBy: user.name,
    };
  } else {
    if (roll.colorCheck.result !== "Accepted") {
      throw new Error("Colour check must be accepted before fabric check.");
    }
    if (input.result === "Rejected" && !input.reason?.trim()) {
      throw new Error("Choose a reason when rejecting a fabric check.");
    }
    roll.fabricCheck = {
      result: input.result,
      ...(input.reason?.trim() ? { reason: input.reason.trim() } : {}),
      ...(input.notes?.trim() ? { notes: input.notes.trim() } : {}),
      checkedAt: now,
      checkedBy: user.name,
    };
  }
  audit(state, user, "Thana inspected", `${roll.id} · ${input.check} check ${input.result}`);
  persist(state);
}

export function confirmInspection(invoiceNo: string, supplierId: string): void {
  const state = readStore();
  const user = requireOwner(state);
  const deliveryRolls = state.rolls.filter((r) => r.invoiceNo === invoiceNo && r.supplierId === supplierId);
  if (!deliveryRolls.length) throw new Error("Delivery not found.");
  const hasPending = deliveryRolls.some(
    (r) =>
      r.colorCheck.result === "Pending" ||
      (r.colorCheck.result === "Accepted" && r.fabricCheck.result === "Pending"),
  );
  if (hasPending) throw new Error("Complete all pending checks in this delivery before confirming.");
  const now = new Date().toISOString();
  let acceptedCount = 0;
  for (const roll of deliveryRolls) {
    if (roll.colorCheck.result === "Accepted" && roll.fabricCheck.result === "Accepted") {
      roll.confirmedAt = now;
      acceptedCount++;
    }
  }
  audit(state, user, "Inspection confirmed", `${invoiceNo} · ${acceptedCount} accepted of ${deliveryRolls.length}`);
  persist(state);
}

function issueFromRolls(state: DemoStore, fabricId: string, meters: number): string[] {
  if (meters <= 0) throw new Error("Meters must be greater than zero.");
  const rolls = state.rolls
    .filter((roll) => roll.fabricId === fabricId && roll.remainingMeters > 0 && isRollUsable(roll))
    .sort((a, b) => a.purchasedAt.localeCompare(b.purchasedAt));
  if (rolls.reduce((sum, roll) => sum + roll.remainingMeters, 0) < meters) throw new Error("There isn't enough usable fabric available for this issue.");
  let remaining = meters;
  const used: string[] = [];
  for (const roll of rolls) {
    if (remaining <= 0) break;
    const take = Math.min(roll.remainingMeters, remaining);
    roll.remainingMeters = money(roll.remainingMeters - take);
    remaining = money(remaining - take);
    used.push(roll.id);
  }
  return used;
}

export function addSupplier(input: { name: string; city: string }): Supplier {
  const state = readStore();
  const user = requireOwner(state);
  const name = input.name.trim();
  const city = input.city.trim();
  if (!name || !city) throw new Error("Enter both supplier name and city.");
  const maxNum = state.suppliers.reduce((max, s) => {
    const match = /^FS(\d+)$/i.exec(s.code);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  const code = `FS${maxNum + 1}`;
  const supplier: Supplier = { id: `S-${String(state.sequence++).padStart(2, "0")}`, code, name, city };
  state.suppliers.push(supplier);
  audit(state, user, "Supplier added", `${code} · ${name} (${city})`);
  persist(state);
  return supplier;
}

export function updateSupplier(input: { id: string; name: string; city: string }): void {
  const state = readStore();
  const user = requireOwner(state);
  const supplier = state.suppliers.find((s) => s.id === input.id);
  if (!supplier) throw new Error("Supplier not found.");
  const name = input.name.trim();
  const city = input.city.trim();
  if (!name || !city) throw new Error("Enter both supplier name and city.");
  supplier.name = name;
  supplier.city = city;
  audit(state, user, "Supplier updated", `${supplier.code} · ${name}`);
  persist(state);
}

function validateFabricInput(state: DemoStore, input: { name: string; category: string; pattern?: string; shade: string; type: string; color: string; gsm: number; supplierId: string; ratePerMeter: number; lowStockThreshold: number }): void {
  if (!input.name.trim()) throw new Error("Enter a fabric name.");
  if (!input.category.trim()) throw new Error("Choose or enter a fabric category.");
  const catLower = input.category.trim().toLowerCase();
  if ((catLower === "handloom" || catLower === "powerloom") && !input.pattern?.trim()) {
    throw new Error(`Pattern is required for ${input.category.trim()} fabrics.`);
  }
  if (!input.shade.trim()) throw new Error("Enter a fabric shade.");
  if (!input.type.trim()) throw new Error("Enter a fabric type.");
  if (!input.color.trim()) throw new Error("Enter a fabric colour.");
  if (input.gsm <= 0) throw new Error("GSM must be greater than zero.");
  if (input.ratePerMeter < 0 || input.lowStockThreshold < 0) throw new Error("Rate and threshold cannot be negative.");
  if (!state.suppliers.some((s) => s.id === input.supplierId)) throw new Error("Choose a valid supplier.");
}

export function addFabric(input: { name: string; category: string; pattern?: string; shade: string; type: string; color: string; gsm: number; supplierId: string; ratePerMeter: number; lowStockThreshold: number }): Fabric {
  const state = readStore();
  const user = requireOwner(state);
  validateFabricInput(state, input);
  const fabric: Fabric = {
    id: `F-${String(state.sequence++).padStart(2, "0")}`,
    name: input.name.trim(),
    category: input.category.trim(),
    pattern: (input.pattern ?? "").trim(),
    shade: input.shade.trim(),
    type: input.type.trim(),
    color: input.color.trim(),
    gsm: input.gsm,
    supplierId: input.supplierId,
    ratePerMeter: input.ratePerMeter,
    lowStockThreshold: input.lowStockThreshold,
  };
  state.fabrics.push(fabric);
  audit(state, user, "Fabric added", `${fabric.name} · ${fabric.category} · ${fabric.color}`);
  persist(state);
  return fabric;
}

export function updateFabric(input: { id: string; name: string; category: string; pattern?: string; shade: string; type: string; color: string; gsm: number; supplierId: string; ratePerMeter: number; lowStockThreshold: number }): void {
  const state = readStore();
  const user = requireOwner(state);
  const fabric = state.fabrics.find((f) => f.id === input.id);
  if (!fabric) throw new Error("Fabric not found.");
  validateFabricInput(state, input);
  fabric.name = input.name.trim();
  fabric.category = input.category.trim();
  fabric.pattern = (input.pattern ?? "").trim();
  fabric.shade = input.shade.trim();
  fabric.type = input.type.trim();
  fabric.color = input.color.trim();
  fabric.gsm = input.gsm;
  fabric.supplierId = input.supplierId;
  fabric.ratePerMeter = input.ratePerMeter;
  fabric.lowStockThreshold = input.lowStockThreshold;
  audit(state, user, "Fabric updated", `${fabric.name} · ${fabric.category}`);
  persist(state);
}

function validateCombinationInput(
  state: DemoStore,
  input: { name: string; fabrics: CombinationFabric[]; sizes: string[] },
  requireUsableStock: boolean,
): void {
  if (!input.name.trim()) throw new Error("Enter a combination name.");
  if (!input.fabrics.length) throw new Error("Add at least one fabric to the combination.");
  if (!input.sizes.length) throw new Error("Select at least one size for the combination.");
  const seenFabrics = new Set<string>();
  for (const item of input.fabrics) {
    if (seenFabrics.has(item.fabricId)) throw new Error("A combination cannot repeat the same fabric.");
    seenFabrics.add(item.fabricId);
    if (item.metersPerPiece <= 0) throw new Error("Meters per piece must be greater than zero.");
    const fabric = state.fabrics.find((f) => f.id === item.fabricId);
    if (!fabric) throw new Error("Choose a valid fabric.");
    if (requireUsableStock && stockByFabric(state, item.fabricId) <= 0) {
      throw new Error(`${fabric.name} has no usable stock.`);
    }
  }
}

export function createDesign(input: {
  name: string;
  code: string;
  category: string;
  consumption?: number;
  combinations?: Array<{ code?: string; name: string; fabrics: CombinationFabric[]; sizes: string[] }>;
  trims?: DesignTrim[];
}): Design {
  const state = readStore();
  const user = requireOwner(state);
  const name = input.name.trim();
  const code = input.code.trim();
  const category = input.category.trim();
  if (!name || !code || !category) throw new Error("Enter design name, code, and category.");
  if (state.designs.some((d) => d.code.toLowerCase() === code.toLowerCase())) {
    throw new Error(`Design code "${code}" is already in use.`);
  }
  const combinations: Combination[] = [];
  for (const [idx, combo] of (input.combinations ?? []).entries()) {
    validateCombinationInput(state, combo, true);
    const comboCode = (combo.code ?? `C${idx + 1}`).trim();
    if (combinations.some((c) => c.code.toLowerCase() === comboCode.toLowerCase())) {
      throw new Error(`Combination code "${comboCode}" is repeated.`);
    }
    combinations.push({
      id: `CB-${String(state.sequence++).padStart(2, "0")}`,
      code: comboCode,
      name: combo.name.trim(),
      fabrics: combo.fabrics.map((f) => ({ ...f })),
      sizes: [...new Set(combo.sizes.map((s) => s.trim()).filter(Boolean))],
    });
  }
  const defaultConsumption =
    input.consumption && input.consumption > 0
      ? input.consumption
      : combinations[0]
        ? money(combinations[0].fabrics.reduce((sum, f) => sum + f.metersPerPiece, 0))
        : 1.5;
  const design: Design = {
    id: `D-${String(state.sequence++).padStart(2, "0")}`,
    name,
    code,
    category,
    consumption: defaultConsumption,
    combinations,
    trims: (input.trims ?? []).filter((t) => t.quantityPerGarment > 0).map((t) => ({ ...t })),
  };
  state.designs.push(design);
  audit(state, user, "Design created", `${design.code} · ${design.name}`);
  persist(state);
  return design;
}

export function updateDesign(input: { id: string; name: string; code: string; category: string; consumption?: number; trims?: DesignTrim[] }): void {
  const state = readStore();
  const user = requireOwner(state);
  const design = state.designs.find((d) => d.id === input.id);
  if (!design) throw new Error("Design not found.");
  const name = input.name.trim();
  const code = input.code.trim();
  const category = input.category.trim();
  if (!name || !code || !category) throw new Error("Enter design name, code, and category.");
  if (state.designs.some((d) => d.id !== design.id && d.code.toLowerCase() === code.toLowerCase())) {
    throw new Error(`Design code "${code}" is already in use.`);
  }
  design.name = name;
  design.code = code;
  design.category = category;
  if (input.consumption && input.consumption > 0) design.consumption = input.consumption;
  if (input.trims) design.trims = input.trims.filter((t) => t.quantityPerGarment > 0).map((t) => ({ ...t }));
  audit(state, user, "Design updated", `${design.code} · ${design.name}`);
  persist(state);
}

export function addCombination(input: { designId: string; code?: string; name: string; fabrics: CombinationFabric[]; sizes: string[] }): Combination {
  const state = readStore();
  const user = requireOwner(state);
  const design = state.designs.find((d) => d.id === input.designId);
  if (!design) throw new Error("Design not found.");
  validateCombinationInput(state, input, true);
  const maxNum = design.combinations.reduce((max, c) => {
    const match = /^C(\d+)$/i.exec(c.code);
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  const code = (input.code?.trim() || `C${maxNum + 1}`);
  if (design.combinations.some((c) => c.code.toLowerCase() === code.toLowerCase())) {
    throw new Error(`Combination code "${code}" already exists on this design.`);
  }
  const combo: Combination = {
    id: `CB-${String(state.sequence++).padStart(2, "0")}`,
    code,
    name: input.name.trim(),
    fabrics: input.fabrics.map((f) => ({ ...f })),
    sizes: [...new Set(input.sizes.map((s) => s.trim()).filter(Boolean))],
  };
  design.combinations.push(combo);
  audit(state, user, "Combination added", `${design.code} · ${combo.code} ${combo.name}`);
  persist(state);
  return combo;
}

export function updateCombination(input: { designId: string; combinationId: string; code?: string; name: string; fabrics: CombinationFabric[]; sizes: string[] }): void {
  const state = readStore();
  const user = requireOwner(state);
  const design = state.designs.find((d) => d.id === input.designId);
  if (!design) throw new Error("Design not found.");
  const combo = design.combinations.find((c) => c.id === input.combinationId);
  if (!combo) throw new Error("Combination not found.");
  const usedByLot = state.lots.some((lot) => lot.lines.some((line) => line.combinationId === combo.id));
  const nextCode = (input.code?.trim() || combo.code);
  if (usedByLot) {
    if (nextCode !== combo.code) throw new Error("Cannot change code of a combination already used by a lot.");
    const sameFabrics =
      input.fabrics.length === combo.fabrics.length &&
      input.fabrics.every((f, idx) => combo.fabrics[idx]?.fabricId === f.fabricId && combo.fabrics[idx]?.metersPerPiece === f.metersPerPiece);
    if (!sameFabrics) throw new Error("Cannot change fabrics of a combination already used by a lot.");
  }
  if (design.combinations.some((c) => c.id !== combo.id && c.code.toLowerCase() === nextCode.toLowerCase())) {
    throw new Error(`Combination code "${nextCode}" already exists on this design.`);
  }
  validateCombinationInput(state, input, false);
  combo.code = nextCode;
  combo.name = input.name.trim();
  combo.fabrics = input.fabrics.map((f) => ({ ...f }));
  combo.sizes = [...new Set(input.sizes.map((s) => s.trim()).filter(Boolean))];
  audit(state, user, "Combination updated", `${design.code} · ${combo.code} ${combo.name}`);
  persist(state);
}

export function createLot(input: {
  designId: string;
  lines: LotLine[];
  dueDate: string;
}): void {
  const state = readStore();
  const user = requireOwner(state);
  const design = state.designs.find((item) => item.id === input.designId);
  if (!design) throw new Error("Choose a design.");
  const validLines = input.lines.filter((l) => l.quantity > 0);
  if (!validLines.length) throw new Error("Enter a quantity for at least one combination and size.");
  for (const line of validLines) {
    const combo = design.combinations.find((c) => c.id === line.combinationId);
    if (!combo) throw new Error("Invalid combination selected.");
    if (!combo.sizes.includes(line.size)) throw new Error(`Size ${line.size} is not enabled for ${combo.code}.`);
  }
  const target = validLines.reduce((sum, l) => sum + l.quantity, 0);
  const id = `LOT-${String(state.sequence++).padStart(5, "0")}`;
  state.lots.unshift({
    id,
    designId: input.designId,
    target,
    lines: validLines.map((l) => ({ ...l })),
    fabricIssues: [],
    issuedMeters: 0,
    dueDate: input.dueDate,
    status: "Planned",
    piecesCompleted: 0,
  });
  audit(state, user, "Lot created", `${id} · ${design.name} · ${target} pieces`);
  persist(state);
}

export function moveGarmentStage(
  garment: Garment,
  nextStage: GarmentStage,
  user: DemoUser,
  note?: string,
  allowRework = false,
): void {
  if (garment.hold) {
    throw new Error(`Garment ${garment.id} is on hold (${garment.hold.reason}) and cannot move stages.`);
  }
  if (!allowRework) {
    const currentIdx = GARMENT_STAGES.indexOf(garment.stage);
    const nextIdx = GARMENT_STAGES.indexOf(nextStage);
    if (nextIdx !== currentIdx + 1) {
      throw new Error(`Cannot move ${garment.id} from ${garment.stage} to ${nextStage} (stages cannot be skipped).`);
    }
  }
  garment.stage = nextStage;
  garment.history.push({
    stage: nextStage,
    date: new Date().toISOString(),
    user: user.name,
    ...(note ? { note } : {}),
  });
}

function lotRequiredFabrics(state: DemoStore, lot: Lot): string[] {
  const design = state.designs.find((d) => d.id === lot.designId);
  if (!design) return [];
  const ids = new Set<string>();
  for (const line of lot.lines) {
    const combo = design.combinations.find((c) => c.id === line.combinationId);
    if (combo) {
      for (const f of combo.fabrics) ids.add(f.fabricId);
    }
  }
  return [...ids];
}

export function startLayering(input: {
  lotId: string;
  cuttingMasterId: string;
  issues: Array<{ source: "roll" | "remnant"; sourceId: string; meters: number }>;
  markingNotes?: string;
}): void {
  const state = readStore();
  const user = requireOwner(state);
  const lot = state.lots.find((l) => l.id === input.lotId);
  if (!lot) throw new Error("Work order not found.");
  if (lot.status !== "Planned") throw new Error("Layering can only start on a Planned work order.");
  const master = state.workers.find((w) => w.id === input.cuttingMasterId);
  if (!master) throw new Error("Choose a cutting master.");
  if (!input.issues.length) throw new Error("Select at least one thana or leftover to issue.");

  // Validate all issues before mutating
  const resolvedIssues: FabricIssue[] = [];
  const rollDeductions = new Map<string, number>();
  const remnantDeductions = new Map<string, number>();

  for (const issue of input.issues) {
    if (issue.meters <= 0) throw new Error("Issued meters must be greater than zero.");
    if (issue.source === "roll") {
      const roll = state.rolls.find((r) => r.id === issue.sourceId);
      if (!roll) throw new Error(`Thana ${issue.sourceId} not found.`);
      if (!isRollUsable(roll)) throw new Error(`Thana ${roll.id} is not usable (must be accepted and confirmed).`);
      const prev = rollDeductions.get(roll.id) ?? 0;
      if (roll.remainingMeters < prev + issue.meters) {
        throw new Error(`Thana ${roll.id} only has ${roll.remainingMeters} m remaining.`);
      }
      rollDeductions.set(roll.id, money(prev + issue.meters));
      resolvedIssues.push({ source: "roll", sourceId: roll.id, fabricId: roll.fabricId, meters: issue.meters });
    } else {
      const rem = state.remnants.find((r) => r.id === issue.sourceId);
      if (!rem) throw new Error(`Leftover ${issue.sourceId} not found.`);
      const prev = remnantDeductions.get(rem.id) ?? 0;
      if (rem.remainingMeters < prev + issue.meters) {
        throw new Error(`Leftover ${rem.id} only has ${rem.remainingMeters} m remaining.`);
      }
      remnantDeductions.set(rem.id, money(prev + issue.meters));
      resolvedIssues.push({ source: "remnant", sourceId: rem.id, fabricId: rem.fabricId, meters: issue.meters });
    }
  }

  const requiredFabrics = lotRequiredFabrics(state, lot);
  const coveredFabrics = new Set(resolvedIssues.map((i) => i.fabricId));
  for (const fId of requiredFabrics) {
    if (!coveredFabrics.has(fId)) {
      const fab = state.fabrics.find((f) => f.id === fId);
      throw new Error(`Every fabric in the lot must be covered. Missing ${fab?.name ?? fId}.`);
    }
  }

  // Apply deductions
  for (const [rollId, amt] of rollDeductions.entries()) {
    const roll = state.rolls.find((r) => r.id === rollId)!;
    roll.remainingMeters = money(roll.remainingMeters - amt);
  }
  for (const [remId, amt] of remnantDeductions.entries()) {
    const rem = state.remnants.find((r) => r.id === remId)!;
    rem.remainingMeters = money(rem.remainingMeters - amt);
  }

  lot.fabricIssues = resolvedIssues;
  lot.issuedMeters = money(resolvedIssues.reduce((sum, i) => sum + i.meters, 0));
  lot.cuttingMasterId = master.id;
  if (input.markingNotes?.trim()) lot.markingNotes = input.markingNotes.trim();
  lot.status = "In Layering";
  audit(state, user, "Layering started", `${lot.id} · ${lot.issuedMeters} m issued · ${master.name}`);
  persist(state);
}

export function startCutting(lotId: string, patternsApplied: boolean): void {
  const state = readStore();
  const user = requireOwner(state);
  const lot = state.lots.find((l) => l.id === lotId);
  if (!lot) throw new Error("Work order not found.");
  if (lot.status !== "In Layering") throw new Error("Cutting can only start from In Layering.");
  if (!patternsApplied) throw new Error("Confirm that patterns and markings are applied.");
  lot.status = "In Cutting";
  audit(state, user, "Cutting started", `${lot.id}`);
  persist(state);
}

function lotAccountedMeters(state: DemoStore, lot: Lot): number {
  const remSum = state.remnants
    .filter((r) => r.sourceLotId === lot.id)
    .reduce((sum, r) => sum + r.originalMeters, 0);
  const prodWastage = state.productionEntries
    .filter((e) => e.lotId === lot.id)
    .reduce((sum, e) => sum + e.wastageMeters, 0);
  return money((lot.cuttingWastageMeters ?? 0) + remSum + prodWastage);
}

export function completeCutting(input: {
  lotId: string;
  cut: Array<{ combinationId: string; size: string; quantity: number }>;
  leftovers: Array<{ fabricId: string; meters: number }>;
  wastageMeters: number;
}): Garment[] {
  const state = readStore();
  const user = requireOwner(state);
  const lot = state.lots.find((l) => l.id === input.lotId);
  if (!lot) throw new Error("Work order not found.");
  if (lot.status !== "In Cutting") throw new Error("Lot must be In Cutting to complete cutting.");
  if (input.wastageMeters < 0) throw new Error("Wastage meters cannot be negative.");

  let totalCut = 0;
  for (const c of input.cut) {
    if (c.quantity < 0) throw new Error("Cut quantity cannot be negative.");
    const planned = lot.lines.find((l) => l.combinationId === c.combinationId && l.size === c.size)?.quantity ?? 0;
    if (c.quantity > planned) {
      throw new Error(`Cut quantity (${c.quantity}) exceeds planned quantity (${planned}) for ${c.size}.`);
    }
    totalCut += c.quantity;
  }
  if (totalCut <= 0) throw new Error("Enter at least one cut piece.");

  const lotFabricIds = new Set(lot.fabricIssues.map((fi) => fi.fabricId));
  const validLeftovers = input.leftovers.filter((l) => l.meters > 0);
  for (const lo of validLeftovers) {
    if (!lotFabricIds.has(lo.fabricId)) {
      throw new Error("Leftover fabric was not issued to this lot.");
    }
  }
  const leftoverSum = validLeftovers.reduce((sum, l) => sum + l.meters, 0);
  if (lotAccountedMeters(state, lot) + input.wastageMeters + leftoverSum > lot.issuedMeters) {
    throw new Error("Wastage plus leftovers cannot exceed issued meters for this lot.");
  }

  const today = dateAgo(0);
  for (const lo of validLeftovers) {
    const fabric = state.fabrics.find((f) => f.id === lo.fabricId);
    if (!fabric) throw new Error("Invalid leftover fabric.");
    state.remnants.unshift({
      id: `RM-${String(state.sequence++).padStart(3, "0")}`,
      fabricId: fabric.id,
      color: fabric.color,
      category: fabric.category,
      originalMeters: money(lo.meters),
      remainingMeters: money(lo.meters),
      sourceLotId: lot.id,
      date: today,
    });
  }

  const created: Garment[] = [];
  const now = new Date().toISOString();
  for (const c of input.cut) {
    for (let i = 0; i < c.quantity; i++) {
      const garment: Garment = {
        id: `G-${String(state.sequence++).padStart(4, "0")}`,
        lotId: lot.id,
        combinationId: c.combinationId,
        size: c.size,
        stage: "Awaiting Bundle",
        reworkCount: 0,
        trimsDeducted: false,
        history: [{ stage: "Awaiting Bundle", date: now, user: user.name }],
      };
      state.garments.push(garment);
      created.push(garment);
    }
  }

  lot.cuttingWastageMeters = money((lot.cuttingWastageMeters ?? 0) + input.wastageMeters);
  lot.status = "In Progress";
  audit(state, user, "Cutting completed", `${lot.id} · ${created.length} garments · ${leftoverSum} m leftover`);
  persist(state);
  return created;
}

export function createBundle(input: {
  lotId: string;
  combinationId: string;
  size: string;
  quantity: number;
}): Bundle {
  const state = readStore();
  const user = requireOwner(state);
  const lot = state.lots.find((l) => l.id === input.lotId);
  if (!lot || lot.status === "Closed") throw new Error("Choose an open work order.");
  if (input.quantity <= 0) throw new Error("Bundle quantity must be greater than zero.");
  const available = state.garments.filter(
    (g) =>
      g.lotId === input.lotId &&
      g.combinationId === input.combinationId &&
      g.size === input.size &&
      g.stage === "Awaiting Bundle" &&
      !g.bundleId,
  );
  if (available.length < input.quantity) {
    throw new Error(`Only ${available.length} unbundled garments available for ${input.size}.`);
  }
  const selected = available.slice(0, input.quantity);
  const id = `BD-${String(state.sequence++).padStart(3, "0")}`;
  const bundle: Bundle = {
    id,
    lotId: input.lotId,
    combinationId: input.combinationId,
    size: input.size,
    garmentIds: selected.map((g) => g.id),
  };
  for (const g of selected) {
    g.bundleId = id;
  }
  state.bundles.unshift(bundle);
  audit(state, user, "Bundle created", `${id} · ${lot.id} · ${input.size} × ${input.quantity}`);
  persist(state);
  return bundle;
}

export function createAssignment(input: {
  bundleId: string;
  workerId: string;
  metersGiven: number;
  dueDate: string;
}): void {
  const state = readStore();
  const user = requireOwner(state);
  const bundle = state.bundles.find((b) => b.id === input.bundleId);
  if (!bundle) throw new Error("Choose a bundle.");
  if (bundle.assignmentId) throw new Error(`Bundle ${bundle.id} is already assigned.`);
  const lot = state.lots.find((item) => item.id === bundle.lotId);
  const worker = state.workers.find((item) => item.id === input.workerId);
  if (!lot || !worker || lot.status === "Closed") throw new Error("Choose an open lot and a worker.");
  if (input.metersGiven <= 0) throw new Error("Meters must be greater than zero.");
  const assignedMeters = state.assignments.filter((item) => item.lotId === lot.id).reduce((sum, item) => sum + item.metersGiven, 0);
  if (assignedMeters + input.metersGiven > lot.issuedMeters) throw new Error("This assignment exceeds the meters issued to the lot.");
  const id = `AS-${String(state.sequence++).padStart(3, "0")}`;
  const quantityAssigned = bundle.garmentIds.length;
  for (const gId of bundle.garmentIds) {
    const garment = state.garments.find((g) => g.id === gId);
    if (garment) {
      moveGarmentStage(garment, "Stitching", user, `Assigned to ${worker.name}`);
    }
  }
  bundle.assignmentId = id;
  state.assignments.unshift({
    id,
    lotId: lot.id,
    bundleId: bundle.id,
    workerId: worker.id,
    metersGiven: input.metersGiven,
    quantityAssigned,
    assignedAt: dateAgo(0),
    dueDate: input.dueDate,
  });
  if (lot.status === "Planned") lot.status = "In Progress";
  audit(state, user, "Work assigned", `${worker.name} · ${bundle.id} (${lot.id}) · ${quantityAssigned} pieces`);
  persist(state);
}

function resolveGarmentFaultFabric(state: DemoStore, garment: Garment, fabricId?: string): string | undefined {
  const lot = state.lots.find((l) => l.id === garment.lotId);
  const design = state.designs.find((d) => d.id === lot?.designId);
  const combo = design?.combinations.find((c) => c.id === garment.combinationId);
  const comboFabrics = combo?.fabrics.map((f) => f.fabricId) ?? [];
  if (fabricId) {
    if (comboFabrics.length > 0 && !comboFabrics.includes(fabricId)) {
      throw new Error("Selected fabric is not part of this garment's combination.");
    }
    return fabricId;
  }
  if (comboFabrics.length === 1) return comboFabrics[0];
  if (comboFabrics.length > 1) {
    throw new Error("Select which fabric has the fault.");
  }
  return lot?.fabricIssues[0]?.fabricId;
}

export function flagDefect(input: {
  garmentId: string;
  fabricId?: string;
  reason: string;
  notes?: string;
}): void {
  const state = readStore();
  const user = currentUser(state);
  const garment = state.garments.find((g) => g.id === input.garmentId);
  if (!garment) throw new Error("Garment not found.");
  if (user.role === "staff") {
    const bundle = state.bundles.find((b) => b.id === garment.bundleId);
    const assignment = state.assignments.find((a) => a.id === bundle?.assignmentId);
    if (!assignment || assignment.workerId !== user.workerId) {
      throw new Error("You can only flag defects on your own assignments.");
    }
  }
  const resolvedFabricId =
    input.reason.toLowerCase().includes("fabric fault") || input.fabricId
      ? resolveGarmentFaultFabric(state, garment, input.fabricId)
      : undefined;
  garment.hold = {
    reason: `On Hold - Defect Found${input.reason.trim() ? `: ${input.reason.trim()}` : ""}`,
    ...(resolvedFabricId ? { fabricId: resolvedFabricId } : {}),
    ...(input.notes?.trim() ? { notes: input.notes.trim() } : {}),
    flaggedAt: new Date().toISOString(),
    flaggedBy: user.name,
  };
  audit(state, user, "Defect flagged", `${garment.id} · ${garment.hold.reason}`);
  persist(state);
}

export function resolveHold(input: {
  garmentId: string;
  source: "roll" | "remnant";
  sourceId: string;
  meters: number;
}): void {
  const state = readStore();
  const user = requireOwner(state);
  const garment = state.garments.find((g) => g.id === input.garmentId);
  if (!garment || !garment.hold) throw new Error("Garment is not on hold.");
  const lot = state.lots.find((l) => l.id === garment.lotId);
  if (!lot) throw new Error("Work order not found.");
  if (input.meters <= 0) throw new Error("Replacement meters must be greater than zero.");

  const requiredFabricId = garment.hold.fabricId;
  let actualFabricId = "";
  if (input.source === "roll") {
    const roll = state.rolls.find((r) => r.id === input.sourceId);
    if (!roll) throw new Error("Thana not found.");
    if (!isRollUsable(roll)) throw new Error("Thana is not usable.");
    if (requiredFabricId && roll.fabricId !== requiredFabricId) throw new Error("Replacement fabric must match the flagged fabric.");
    if (roll.remainingMeters < input.meters) throw new Error("Not enough meters remaining on this thana.");
    roll.remainingMeters = money(roll.remainingMeters - input.meters);
    actualFabricId = roll.fabricId;
  } else {
    const rem = state.remnants.find((r) => r.id === input.sourceId);
    if (!rem) throw new Error("Leftover not found.");
    if (requiredFabricId && rem.fabricId !== requiredFabricId) throw new Error("Replacement fabric must match the flagged fabric.");
    if (rem.remainingMeters < input.meters) throw new Error("Not enough meters remaining on this leftover.");
    rem.remainingMeters = money(rem.remainingMeters - input.meters);
    actualFabricId = rem.fabricId;
  }

  lot.fabricIssues.push({ source: input.source, sourceId: input.sourceId, fabricId: actualFabricId, meters: input.meters });
  lot.issuedMeters = money(lot.issuedMeters + input.meters);
  delete garment.hold;
  audit(state, user, "Hold resolved", `${garment.id} · ${input.meters} m replacement from ${input.sourceId}`);
  persist(state);
}

export function recordProduction(
  input: Omit<ProductionEntry, "id" | "date" | "workerId" | "lotId"> & {
    date?: string;
    returnedFabricId?: string;
    defectFabricId?: string;
    goodGarmentIds?: string[];
    defectiveGarmentIds?: string[];
  },
): void {
  const state = readStore();
  const user = currentUser(state);
  const assignment = state.assignments.find((item) => item.id === input.assignmentId);
  if (!assignment) throw new Error("Choose one of your active assignments.");
  if (user.role === "staff" && assignment.workerId !== user.workerId) throw new Error("You can only enter production for your own assignments.");
  const lot = state.lots.find((item) => item.id === assignment.lotId);
  const worker = state.workers.find((item) => item.id === assignment.workerId);
  if (!lot || !worker || lot.status === "Closed") throw new Error("This lot is locked or unavailable.");
  if (input.piecesCompleted < 0 || input.defects < 0 || input.wastageMeters < 0 || input.returnedMeters < 0) throw new Error("Production values cannot be negative.");
  if (lot.issuedMeters > 0 && lotAccountedMeters(state, lot) + input.wastageMeters + input.returnedMeters > lot.issuedMeters) {
    throw new Error("Wastage plus leftovers and returns cannot exceed issued meters for this lot.");
  }

  if (input.goodGarmentIds) {
    if (input.goodGarmentIds.length !== input.piecesCompleted) {
      throw new Error("Selected good garments must equal the entered good pieces.");
    }
    for (const gId of input.goodGarmentIds) {
      const g = state.garments.find((item) => item.id === gId);
      if (!g) throw new Error(`Garment ${gId} not found.`);
      if (assignment.bundleId && (g.bundleId !== assignment.bundleId || g.stage !== "Stitching")) {
        throw new Error(`Garment ${g.id} is not in this assignment's bundle or not in Stitching.`);
      }
      moveGarmentStage(g, "Hemming", user, "Stitching completed");
    }
  }

  if (input.defectiveGarmentIds) {
    if (input.defectiveGarmentIds.length !== input.defects) {
      throw new Error("Selected defective garments must equal the entered defects.");
    }
    for (const gId of input.defectiveGarmentIds) {
      const g = state.garments.find((item) => item.id === gId);
      if (!g) throw new Error(`Garment ${gId} not found.`);
      if (assignment.bundleId && (g.bundleId !== assignment.bundleId || g.stage !== "Stitching")) {
        throw new Error(`Garment ${g.id} is not in this assignment's bundle or not in Stitching.`);
      }
    }
    if (input.defectReason === "Fabric fault") {
      for (const gId of input.defectiveGarmentIds) {
        const g = state.garments.find((item) => item.id === gId)!;
        const resolvedFabricId = resolveGarmentFaultFabric(state, g, input.defectFabricId);
        g.hold = {
          reason: "On Hold - Defect Found: Fabric fault",
          ...(resolvedFabricId ? { fabricId: resolvedFabricId } : {}),
          ...(input.notes.trim() ? { notes: input.notes.trim() } : {}),
          flaggedAt: new Date().toISOString(),
          flaggedBy: user.name,
        };
      }
    }
  }

  const lotFabricIds = [...new Set(lot.fabricIssues.map((fi) => fi.fabricId))];
  let returnedFabricId = input.returnedFabricId;
  if (input.returnedMeters > 0) {
    if (lotFabricIds.length > 1 && !returnedFabricId) {
      throw new Error("Choose which fabric was returned.");
    }
    returnedFabricId = returnedFabricId ?? lotFabricIds[0];
    if (returnedFabricId && lotFabricIds.length > 0 && !lotFabricIds.includes(returnedFabricId)) {
      throw new Error("Returned fabric was not issued to this lot.");
    }
    if (returnedFabricId) {
      const fab = state.fabrics.find((f) => f.id === returnedFabricId);
      if (!fab) throw new Error("Invalid returned fabric.");
      state.remnants.unshift({
        id: `RM-${String(state.sequence++).padStart(3, "0")}`,
        fabricId: fab.id,
        color: fab.color,
        category: fab.category,
        originalMeters: money(input.returnedMeters),
        remainingMeters: money(input.returnedMeters),
        sourceLotId: lot.id,
        date: input.date ?? dateAgo(0),
      });
    }
  }

  const { returnedFabricId: _ignored, defectFabricId: _ignored2, goodGarmentIds: _g, defectiveGarmentIds: _d, ...entryRest } = input;
  const entry: ProductionEntry = { ...entryRest, id: `PR-${String(state.sequence++).padStart(3, "0")}`, date: input.date ?? dateAgo(0), workerId: worker.id, lotId: lot.id };
  state.productionEntries.unshift(entry);

  const totalIssued = lot.fabricIssues.reduce((sum, fi) => sum + fi.meters, 0);
  const weightedRate = totalIssued > 0
    ? lot.fabricIssues.reduce((sum, fi) => sum + fi.meters * (state.fabrics.find((f) => f.id === fi.fabricId)?.ratePerMeter ?? 0), 0) / totalIssued
    : 0;
  worker.lossValue = money(worker.lossValue + input.wastageMeters * weightedRate);
  audit(state, user, "Production entered", `${worker.name} · ${input.piecesCompleted} pieces · ${input.wastageMeters} m wastage`);
  persist(state);
}

export function issueFabric(input: { fabricId: string; meters: number; note: string }): void {
  const state = readStore();
  const user = currentUser(state);
  const fabric = state.fabrics.find((item) => item.id === input.fabricId);
  if (!fabric) throw new Error("Choose a fabric to issue.");
  const rollIds = issueFromRolls(state, fabric.id, input.meters);
  audit(state, user, "Fabric issued", `${fabric.name} · ${input.meters} m · ${input.note || rollIds.join(", ")}`);
  persist(state);
}

export function createChallan(input: { storeId: string; serials: string[] }): string {
  const state = readStore();
  const user = currentUser(state);
  const serials = [...new Set(input.serials.map((serial) => serial.trim()).filter(Boolean))];
  if (!state.stores.some((store) => store.id === input.storeId)) throw new Error("Choose a store before dispatch.");
  if (serials.length === 0) throw new Error("Scan or enter at least one piece serial.");
  const pieces = serials.map((serial) => state.pieces.find((piece) => piece.serial === serial));
  if (pieces.some((piece) => !piece || piece.status !== "In Stock")) throw new Error("Every serial must exist and be in stock before dispatch.");
  const id = `CH-${String(state.sequence++).padStart(5, "0")}`;
  for (const piece of pieces) if (piece) piece.status = "Dispatched";
  state.challans.unshift({ id, storeId: input.storeId, date: dateAgo(0), serials, receivedSerials: [] });
  audit(state, user, "Dispatch created", `${id} · ${serials.length} pieces`);
  persist(state);
  return id;
}

export function reconcileChallan(challanId: string, scannedSerials: string[]): void {
  const state = readStore();
  const user = requireOwner(state);
  const challan = state.challans.find((item) => item.id === challanId);
  if (!challan) throw new Error("Select a dispatch to reconcile.");
  const scanned = new Set(scannedSerials.map((serial) => serial.trim()).filter((serial) => challan.serials.includes(serial)));
  challan.receivedSerials = [...scanned];
  for (const serial of challan.serials) {
    const piece = state.pieces.find((item) => item.serial === serial);
    if (piece) piece.status = scanned.has(serial) ? "Received" : "Missing";
  }
  audit(state, user, "Receipt reconciled", `${challan.id} · ${scanned.size} received, ${challan.serials.length - scanned.size} missing`);
  persist(state);
}

export function unlockClosedLot(lotId: string): void {
  const state = readStore();
  const user = requireOwner(state);
  const lot = state.lots.find((item) => item.id === lotId);
  if (!lot || lot.status !== "Closed") throw new Error("Only a closed lot can be unlocked.");
  lot.status = "Completed";
  audit(state, user, "Lot unlocked with owner approval", lot.id);
  persist(state);
}

export function addMaterialCategory(input: { name: string; parentId?: string }): MaterialCategory {
  const state = readStore();
  const user = requireOwner(state);
  const name = input.name.trim();
  if (!name) throw new Error("Enter a category name.");
  const cat: MaterialCategory = {
    id: `MC-${String(state.sequence++).padStart(2, "0")}`,
    name,
    ...(input.parentId ? { parentId: input.parentId } : {}),
    active: true,
  };
  state.materialCategories.push(cat);
  audit(state, user, "Material category added", name);
  persist(state);
  return cat;
}

export function updateMaterialCategory(input: { id: string; name: string; parentId?: string }): void {
  const state = readStore();
  const user = requireOwner(state);
  const cat = state.materialCategories.find((c) => c.id === input.id);
  if (!cat) throw new Error("Category not found.");
  const name = input.name.trim();
  if (!name) throw new Error("Enter a category name.");
  cat.name = name;
  if (input.parentId) cat.parentId = input.parentId;
  else delete cat.parentId;
  audit(state, user, "Material category updated", name);
  persist(state);
}

export function retireMaterialCategory(id: string): void {
  const state = readStore();
  const user = requireOwner(state);
  const cat = state.materialCategories.find((c) => c.id === id);
  if (!cat) throw new Error("Category not found.");
  cat.active = false;
  audit(state, user, "Material category retired", cat.name);
  persist(state);
}

function validateAccessoryFields(state: DemoStore, input: { name: string; categoryId: string; unit: string; threshold: number; designCode?: string; supplierId?: string; color?: string; shade?: string }): void {
  if (!input.name.trim()) throw new Error("Enter an accessory name.");
  if (!input.unit.trim()) throw new Error("Enter a unit.");
  if (input.threshold < 0) throw new Error("Threshold cannot be negative.");
  const cat = state.materialCategories.find((c) => c.id === input.categoryId);
  if (!cat) throw new Error("Choose a valid category.");
  const rootCat = cat.parentId ? state.materialCategories.find((c) => c.id === cat.parentId) : cat;
  const rootName = (rootCat?.name ?? cat.name).toLowerCase();
  if (rootName === "buttons" && !input.designCode?.trim()) {
    throw new Error("Buttons require a design code.");
  }
  if (rootName === "lining" && (!input.supplierId || !input.color?.trim())) {
    throw new Error("Lining requires a supplier and colour.");
  }
  if (rootName === "threads" && (!input.color?.trim() || !input.shade?.trim())) {
    throw new Error("Threads require a colour and shade.");
  }
}

export function addAccessory(input: {
  name: string;
  categoryId: string;
  quantity: number;
  unit: string;
  threshold: number;
  designCode?: string;
  supplierId?: string;
  color?: string;
  shade?: string;
}): Accessory {
  const state = readStore();
  const user = requireOwner(state);
  if (input.quantity < 0) throw new Error("Quantity cannot be negative.");
  validateAccessoryFields(state, input);
  const acc: Accessory = {
    id: `A-${String(state.sequence++).padStart(2, "0")}`,
    name: input.name.trim(),
    categoryId: input.categoryId,
    quantity: money(input.quantity),
    unit: input.unit.trim(),
    threshold: input.threshold,
    ...(input.designCode?.trim() ? { designCode: input.designCode.trim() } : {}),
    ...(input.supplierId ? { supplierId: input.supplierId } : {}),
    ...(input.color?.trim() ? { color: input.color.trim() } : {}),
    ...(input.shade?.trim() ? { shade: input.shade.trim() } : {}),
    active: true,
  };
  state.accessories.push(acc);
  audit(state, user, "Accessory added", `${acc.name} (${acc.quantity} ${acc.unit})`);
  persist(state);
  return acc;
}

export function updateAccessory(input: {
  id: string;
  name: string;
  categoryId: string;
  unit: string;
  threshold: number;
  designCode?: string;
  supplierId?: string;
  color?: string;
  shade?: string;
}): void {
  const state = readStore();
  const user = requireOwner(state);
  const acc = state.accessories.find((a) => a.id === input.id);
  if (!acc) throw new Error("Accessory not found.");
  validateAccessoryFields(state, input);
  acc.name = input.name.trim();
  acc.categoryId = input.categoryId;
  acc.unit = input.unit.trim();
  acc.threshold = input.threshold;
  if (input.designCode?.trim()) acc.designCode = input.designCode.trim();
  else delete acc.designCode;
  if (input.supplierId) acc.supplierId = input.supplierId;
  else delete acc.supplierId;
  if (input.color?.trim()) acc.color = input.color.trim();
  else delete acc.color;
  if (input.shade?.trim()) acc.shade = input.shade.trim();
  else delete acc.shade;
  audit(state, user, "Accessory updated", acc.name);
  persist(state);
}

export function retireAccessory(id: string): void {
  const state = readStore();
  const user = requireOwner(state);
  const acc = state.accessories.find((a) => a.id === id);
  if (!acc) throw new Error("Accessory not found.");
  acc.active = false;
  audit(state, user, "Accessory retired", acc.name);
  persist(state);
}

export function receiveAccessory(input: {
  accessoryId: string;
  quantity: number;
  supplierId?: string;
  invoiceNo?: string;
  date: string;
}): void {
  const state = readStore();
  const user = requireOwner(state);
  const acc = state.accessories.find((a) => a.id === input.accessoryId);
  if (!acc) throw new Error("Accessory not found.");
  if (input.quantity <= 0) throw new Error("Received quantity must be greater than zero.");
  acc.quantity = money(acc.quantity + input.quantity);
  state.accessoryTransactions.unshift({
    id: `AT-${String(state.sequence++).padStart(3, "0")}`,
    accessoryId: acc.id,
    type: "receipt",
    quantity: money(input.quantity),
    date: input.date,
    ...(input.supplierId ? { supplierId: input.supplierId } : {}),
    ...(input.invoiceNo?.trim() ? { invoiceNo: input.invoiceNo.trim() } : {}),
  });
  audit(state, user, "Accessory received", `${acc.name} · +${input.quantity} ${acc.unit}`);
  persist(state);
}

export function completeHemming(input: { garmentIds: string[]; workerId: string }): void {
  const state = readStore();
  const user = requireOwner(state);
  if (!input.garmentIds.length) throw new Error("Select at least one garment.");
  const worker = state.workers.find((w) => w.id === input.workerId);
  if (!worker) throw new Error("Choose a worker.");

  const garments = input.garmentIds.map((id) => {
    const g = state.garments.find((item) => item.id === id);
    if (!g) throw new Error(`Garment ${id} not found.`);
    if (g.stage !== "Hemming") throw new Error(`Garment ${g.id} is in ${g.stage}, not Hemming.`);
    if (g.hold) throw new Error(`Garment ${g.id} is on hold.`);
    return g;
  });

  // Calculate total trim deductions per (accessoryId, lotId) only for garments with trimsDeducted === false
  const deductions = new Map<string, { accId: string; qty: number; lotId: string }>();
  const totalByAcc = new Map<string, number>();
  for (const g of garments) {
    if (g.trimsDeducted) continue;
    const lot = state.lots.find((l) => l.id === g.lotId);
    const design = state.designs.find((d) => d.id === lot?.designId);
    for (const trim of design?.trims ?? []) {
      const key = `${trim.accessoryId}::${g.lotId}`;
      const prev = deductions.get(key);
      deductions.set(key, {
        accId: trim.accessoryId,
        qty: money((prev?.qty ?? 0) + trim.quantityPerGarment),
        lotId: g.lotId,
      });
      totalByAcc.set(trim.accessoryId, money((totalByAcc.get(trim.accessoryId) ?? 0) + trim.quantityPerGarment));
    }
  }

  // Validate stock before mutating anything
  for (const [accId, reqQty] of totalByAcc.entries()) {
    const acc = state.accessories.find((a) => a.id === accId);
    if (!acc) throw new Error(`Accessory ${accId} not found.`);
    if (acc.quantity < reqQty) {
      throw new Error(`Insufficient ${acc.name}: need ${reqQty} ${acc.unit}, only ${acc.quantity} ${acc.unit} in stock.`);
    }
  }

  // Apply deductions and move garments
  const today = dateAgo(0);
  for (const req of deductions.values()) {
    const acc = state.accessories.find((a) => a.id === req.accId)!;
    acc.quantity = money(acc.quantity - req.qty);
    state.accessoryTransactions.unshift({
      id: `AT-${String(state.sequence++).padStart(3, "0")}`,
      accessoryId: acc.id,
      type: "deduction",
      quantity: req.qty,
      date: today,
      lotId: req.lotId,
      note: `Hemming by ${worker.name}`,
    });
  }

  for (const g of garments) {
    g.trimsDeducted = true;
    moveGarmentStage(g, "Final QC", user, `Hemming by ${worker.name}`);
  }

  audit(state, user, "Hemming completed", `${garments.length} garment(s) · ${worker.name}`);
  persist(state);
}

export function recordQc(input: {
  garmentId: string;
  inspectorId: string;
  checks: QcChecks;
  result: "Pass" | "Fail";
  reasons?: string;
  notes?: string;
  returnTo?: "Stitching" | "Hemming";
}): QcAttempt {
  const state = readStore();
  const user = requireOwner(state);
  const garment = state.garments.find((g) => g.id === input.garmentId);
  if (!garment) throw new Error("Garment not found.");
  if (garment.stage !== "Final QC") throw new Error(`Garment ${garment.id} is in ${garment.stage}, not Final QC.`);
  if (garment.hold) throw new Error(`Garment ${garment.id} is on hold.`);
  const inspector = state.workers.find((w) => w.id === input.inspectorId);
  if (!inspector) throw new Error("Choose an inspector.");

  if (input.result === "Pass") {
    const allOk =
      input.checks.stitching &&
      input.checks.looseThreads &&
      input.checks.buttonSecurity &&
      input.checks.sizingAccuracy &&
      input.checks.fabricDefects;
    if (!allOk) {
      throw new Error("All five QC checks must be OK to pass.");
    }
    moveGarmentStage(garment, "Ironing", user, `QC passed by ${inspector.name}`);
  } else {
    if (!input.reasons?.trim()) throw new Error("Enter a reason when failing QC.");
    if (input.returnTo !== "Stitching" && input.returnTo !== "Hemming") {
      throw new Error("Choose whether to return the garment to Stitching or Hemming.");
    }
    garment.reworkCount += 1;
    moveGarmentStage(garment, input.returnTo, user, `QC failed (${input.reasons.trim()})`, true);
  }

  const attempt: QcAttempt = {
    id: `QC-${String(state.sequence++).padStart(4, "0")}`,
    garmentId: garment.id,
    lotId: garment.lotId,
    inspectorId: inspector.id,
    date: dateAgo(0),
    checks: { ...input.checks },
    result: input.result,
    ...(input.reasons?.trim() ? { reasons: input.reasons.trim() } : {}),
    ...(input.notes?.trim() ? { notes: input.notes.trim() } : {}),
    ...(input.returnTo ? { returnTo: input.returnTo } : {}),
  };
  state.qcAttempts.unshift(attempt);
  audit(state, user, `QC ${input.result}`, `${garment.id} · ${inspector.name}`);
  persist(state);
  return attempt;
}

export function completeRework(garmentId: string, workerId: string): void {
  const state = readStore();
  const user = requireOwner(state);
  const garment = state.garments.find((g) => g.id === garmentId);
  if (!garment) throw new Error("Garment not found.");
  if (garment.stage !== "Stitching" || garment.reworkCount <= 0) {
    throw new Error(`Garment ${garment.id} is not in Stitching rework.`);
  }
  const worker = state.workers.find((w) => w.id === workerId);
  if (!worker) throw new Error("Choose a worker.");
  moveGarmentStage(garment, "Hemming", user, `Rework completed by ${worker.name}`);
  audit(state, user, "Rework completed", `${garment.id} · ${worker.name}`);
  persist(state);
}

export function completeIroning(input: { garmentIds: string[]; workerId: string; pressedAndFolded: boolean }): void {
  const state = readStore();
  const user = requireOwner(state);
  if (!input.garmentIds.length) throw new Error("Select at least one garment.");
  if (!input.pressedAndFolded) throw new Error("Confirm that garments are pressed and folded.");
  const worker = state.workers.find((w) => w.id === input.workerId);
  if (!worker) throw new Error("Choose a worker.");

  const garments = input.garmentIds.map((id) => {
    const g = state.garments.find((item) => item.id === id);
    if (!g) throw new Error(`Garment ${id} not found.`);
    if (g.stage !== "Ironing") throw new Error(`Garment ${g.id} is in ${g.stage}, not Ironing.`);
    if (g.hold) throw new Error(`Garment ${g.id} is on hold.`);
    return g;
  });

  for (const g of garments) {
    moveGarmentStage(g, "Tagging", user, `Ironed & folded by ${worker.name}`);
  }
  audit(state, user, "Ironing completed", `${garments.length} garment(s) · ${worker.name}`);
  persist(state);
}

export function tagGarments(garmentIds: string[]): Piece[] {
  const state = readStore();
  const user = requireOwner(state);
  if (!garmentIds.length) throw new Error("Select at least one garment to tag.");

  const garments = garmentIds.map((id) => {
    const g = state.garments.find((item) => item.id === id);
    if (!g) throw new Error(`Garment ${id} not found.`);
    if (g.stage !== "Tagging") throw new Error(`Garment ${g.id} is in ${g.stage}, not Tagging.`);
    if (g.hold) throw new Error(`Garment ${g.id} is on hold.`);
    return g;
  });

  const existingSerials = new Set(state.pieces.map((p) => p.serial));
  const created: Piece[] = [];

  for (const g of garments) {
    const lot = state.lots.find((l) => l.id === g.lotId);
    const design = state.designs.find((d) => d.id === lot?.designId);
    const combo = design?.combinations.find((c) => c.id === g.combinationId);
    if (!lot || !design || !combo) throw new Error(`Missing lot/design/combination for ${g.id}.`);

    const cleanDesignCode = design.code.replace(/-/g, "").replace(/[\s,;]+/g, "");
    const cleanComboCode = combo.code.replace(/[\s,;]+/g, "");
    const cleanSize = g.size.replace(/[\s,;]+/g, "");
    const lotNum = lot.id.replace(/\D/g, "").padStart(5, "0").slice(-5);

    let serial = "";
    do {
      const seq = String(state.sequence++).padStart(4, "0");
      serial = `${BRAND_PREFIX}-${cleanDesignCode}-${cleanComboCode}-${cleanSize}-${lotNum}-${seq}`;
    } while (existingSerials.has(serial));
    existingSerials.add(serial);

    const piece: Piece = {
      serial,
      lotId: lot.id,
      designId: design.id,
      combinationId: combo.id,
      size: g.size,
      garmentId: g.id,
      status: "In Stock",
    };
    state.pieces.push(piece);
    created.push(piece);
    g.serial = serial;
    moveGarmentStage(g, "Finished", user, `Tagged ${serial}`);
    lot.piecesCompleted = Math.min(lot.target, lot.piecesCompleted + 1);
  }

  audit(state, user, "Garments tagged", `${created.length} piece(s) tagged`);
  persist(state);
  return created;
}

export function completeLot(lotId: string): number {
  const state = readStore();
  const user = requireOwner(state);
  const lot = state.lots.find((item) => item.id === lotId);
  if (!lot || lot.status !== "In Progress") throw new Error("Only an In Progress lot can be completed.");
  const lotGarments = state.garments.filter((g) => g.lotId === lot.id);
  if (!lotGarments.length) throw new Error("Lot must have at least one cut garment before completing.");
  if (lotGarments.some((g) => g.stage !== "Finished")) {
    throw new Error("All cut garments must be Finished before completing this lot.");
  }
  lot.status = "Completed";
  audit(state, user, "Lot completed", lot.id);
  persist(state);
  return lot.piecesCompleted;
}

export function closeLot(lotId: string): void {
  const state = readStore();
  const user = requireOwner(state);
  const lot = state.lots.find((item) => item.id === lotId);
  if (!lot || lot.status !== "Completed") throw new Error("Only a completed lot can be closed.");
  lot.status = "Closed";
  audit(state, user, "Lot closed and locked", lot.id);
  persist(state);
}

export function resetDemoData(): void {
  const state = readStore();
  requireOwner(state);
  window.localStorage.clear();
  persist(createSeed());
}
