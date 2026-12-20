export type UserRole = "owner" | "staff";
export type LotStatus = "Planned" | "In Progress" | "Completed" | "Closed";
export type PieceStatus = "In Stock" | "Dispatched" | "Received" | "Sold" | "Returned" | "Missing";
export type DefectReason = "Stitching error" | "Fabric fault" | "Size issue" | "Cutting error" | "Other";

export interface DemoUser {
  id: string;
  name: string;
  role: UserRole;
  workerId?: string;
}

export interface Supplier { id: string; name: string; city: string; }
export interface Fabric { id: string; name: string; type: string; color: string; gsm: number; supplierId: string; ratePerMeter: number; lowStockThreshold: number; }
export interface Roll { id: string; fabricId: string; supplierId: string; invoiceNo: string; purchasedAt: string; originalMeters: number; remainingMeters: number; }
export interface Purchase { id: string; fabricId: string; supplierId: string; invoiceNo: string; date: string; meters: number; amount: number; }
export interface Accessory { id: string; name: string; quantity: number; unit: string; threshold: number; }
export interface Design { id: string; name: string; code: string; category: string; consumption: number; }
export interface Lot { id: string; designId: string; target: number; fabricId: string; rollIds: string[]; issuedMeters: number; dueDate: string; status: LotStatus; piecesCompleted: number; }
export interface Worker { id: string; name: string; phone: string; skill: string; joinedAt: string; lossValue: number; }
export interface Assignment { id: string; lotId: string; workerId: string; metersGiven: number; quantityAssigned: number; assignedAt: string; dueDate: string; }
export interface ProductionEntry { id: string; assignmentId: string; workerId: string; lotId: string; date: string; piecesCompleted: number; defects: number; wastageMeters: number; wastageTag: "Measured" | "Estimated"; returnedMeters: number; defectReason: DefectReason; notes: string; }
export interface Store { id: string; name: string; city: string; contact: string; }
export interface Piece { serial: string; lotId: string; designId: string; size: string; status: PieceStatus; }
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
  accessories: Accessory[];
  designs: Design[];
  lots: Lot[];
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
  version: 1;
  session: DemoUser | null;
  suppliers: Supplier[];
  fabrics: Fabric[];
  rolls: Roll[];
  purchases: Purchase[];
  accessories: Accessory[];
  designs: Design[];
  lots: Lot[];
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

const STORAGE_KEY = "stitchtrack.demo.v1";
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
    { id: "S-01", name: "Meridian Textiles", city: "Surat" },
    { id: "S-02", name: "Indigo Loom House", city: "Ahmedabad" },
    { id: "S-03", name: "Cotton & Co.", city: "Mumbai" },
  ];
  const fabrics: Fabric[] = [
    { id: "F-01", name: "Cotton Poplin", type: "Cotton", color: "Cloud white", gsm: 120, supplierId: "S-03", ratePerMeter: 245, lowStockThreshold: 180 },
    { id: "F-02", name: "Linen Blend", type: "Linen", color: "Oat", gsm: 165, supplierId: "S-01", ratePerMeter: 390, lowStockThreshold: 140 },
    { id: "F-03", name: "Indigo Denim", type: "Denim", color: "Deep indigo", gsm: 280, supplierId: "S-02", ratePerMeter: 520, lowStockThreshold: 120 },
    { id: "F-04", name: "Modal Jersey", type: "Knit", color: "Sage", gsm: 180, supplierId: "S-03", ratePerMeter: 315, lowStockThreshold: 160 },
    { id: "F-05", name: "Cotton Twill", type: "Twill", color: "Warm khaki", gsm: 240, supplierId: "S-01", ratePerMeter: 355, lowStockThreshold: 160 },
    { id: "F-06", name: "Satin Charcoal", type: "Satin", color: "Charcoal", gsm: 150, supplierId: "S-02", ratePerMeter: 440, lowStockThreshold: 100 },
  ];
  const rolls: Roll[] = fabrics.flatMap((fabric, index) => [
    { id: `R-${String(index * 2 + 1).padStart(3, "0")}`, fabricId: fabric.id, supplierId: fabric.supplierId, invoiceNo: `INV-26-${String(210 + index)}`, purchasedAt: dateAgo(18 + index), originalMeters: 280 + index * 12, remainingMeters: 198 + index * 10 },
    { id: `R-${String(index * 2 + 2).padStart(3, "0")}`, fabricId: fabric.id, supplierId: suppliers[(index + 1) % suppliers.length]?.id ?? "S-01", invoiceNo: `INV-26-${String(216 + index)}`, purchasedAt: dateAgo(9 + index), originalMeters: 240 + index * 9, remainingMeters: 156 + index * 8 },
  ]);
  const purchases: Purchase[] = rolls.slice(0, 6).map((roll, index) => {
    const fabric = fabrics.find((item) => item.id === roll.fabricId) ?? fabrics[0]!;
    return { id: `P-${String(index + 1).padStart(3, "0")}`, fabricId: roll.fabricId, supplierId: roll.supplierId, invoiceNo: roll.invoiceNo, date: roll.purchasedAt, meters: roll.originalMeters, amount: money(roll.originalMeters * fabric.ratePerMeter) };
  });
  const accessories: Accessory[] = [
    { id: "A-01", name: "Matte buttons", quantity: 1640, unit: "pcs", threshold: 500 },
    { id: "A-02", name: "Metal zips", quantity: 280, unit: "pcs", threshold: 100 },
    { id: "A-03", name: "Core-spun thread", quantity: 42, unit: "cones", threshold: 12 },
    { id: "A-04", name: "Woven labels", quantity: 720, unit: "pcs", threshold: 240 },
  ];
  const designs: Design[] = [
    { id: "D-01", name: "The Everyday Shirt", code: "SH-101", category: "Shirts", consumption: 1.65 },
    { id: "D-02", name: "Harbor Trousers", code: "TR-208", category: "Trousers", consumption: 1.9 },
    { id: "D-03", name: "Softform Tee", code: "KN-042", category: "Knitwear", consumption: 1.25 },
    { id: "D-04", name: "Linen Day Dress", code: "DR-315", category: "Dresses", consumption: 2.45 },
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
    { id: "LOT-26041", designId: "D-01", target: 120, fabricId: "F-01", rollIds: ["R-001", "R-002"], issuedMeters: 205, dueDate: dateAgo(-3), status: "Completed", piecesCompleted: 116 },
    { id: "LOT-26042", designId: "D-02", target: 96, fabricId: "F-03", rollIds: ["R-005", "R-006"], issuedMeters: 190, dueDate: dateAgo(-2), status: "In Progress", piecesCompleted: 62 },
    { id: "LOT-26043", designId: "D-03", target: 144, fabricId: "F-04", rollIds: ["R-007", "R-008"], issuedMeters: 184, dueDate: dateAgo(-5), status: "In Progress", piecesCompleted: 91 },
    { id: "LOT-26044", designId: "D-04", target: 72, fabricId: "F-02", rollIds: ["R-003", "R-004"], issuedMeters: 176, dueDate: dateAgo(-8), status: "Planned", piecesCompleted: 0 },
    { id: "LOT-26045", designId: "D-01", target: 60, fabricId: "F-05", rollIds: ["R-009", "R-010"], issuedMeters: 114, dueDate: dateAgo(2), status: "Closed", piecesCompleted: 58 },
  ];
  const assignments: Assignment[] = workers.map((worker, index) => ({
    id: `AS-${String(index + 1).padStart(3, "0")}`,
    lotId: lots[index % 3]?.id ?? lots[0]!.id,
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
    return {
      serial: `SKU-LOT-${serialNumber}`,
      lotId: lots[index % lots.length]?.id ?? lots[0]!.id,
      designId: designs[index % designs.length]?.id ?? designs[0]!.id,
      size: (["XS", "S", "M", "L", "XL"] as const)[index % 5] ?? "M",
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
  return {
    version: 1,
    session: null,
    suppliers,
    fabrics,
    rolls,
    purchases,
    accessories,
    designs,
    lots,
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
      if (parsed.version === 1 && Array.isArray(parsed.fabrics)) return parsed;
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

function stockByFabric(state: DemoStore, fabricId: string): number {
  return state.rolls.filter((roll) => roll.fabricId === fabricId).reduce((sum, roll) => sum + roll.remainingMeters, 0);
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
        type: fabric.type,
        color: fabric.color,
        gsm: fabric.gsm,
        supplierId: fabric.supplierId,
        lowStockThreshold: fabric.lowStockThreshold,
        stockMeters,
      };
    }),
    rolls: owner ? state.rolls : state.rolls.filter((roll) => lots.some((lot) => lot.fabricId === roll.fabricId)),
    purchases: owner ? state.purchases : [],
    accessories: state.accessories,
    designs: owner ? state.designs : state.designs.filter((design) => lots.some((lot) => lot.designId === design.id)),
    lots,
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

export function addPurchase(input: { fabricId: string; supplierId: string; invoiceNo: string; date: string; rolls: number[] }): void {
  const state = readStore();
  const user = requireOwner(state);
  const fabric = state.fabrics.find((item) => item.id === input.fabricId);
  if (!fabric) throw new Error("Choose a fabric before saving this purchase.");
  const meters = input.rolls.reduce((sum, length) => sum + Math.max(0, length), 0);
  if (meters <= 0 || input.rolls.some((length) => length <= 0)) throw new Error("Add a positive length for every roll.");
  const id = `P-${String(state.sequence++).padStart(3, "0")}`;
  state.purchases.unshift({ id, fabricId: fabric.id, supplierId: input.supplierId, invoiceNo: input.invoiceNo, date: input.date, meters, amount: money(meters * fabric.ratePerMeter) });
  input.rolls.forEach((length, index) => {
    state.rolls.unshift({ id: `R-${String(state.sequence++).padStart(3, "0")}`, fabricId: fabric.id, supplierId: input.supplierId, invoiceNo: input.invoiceNo, purchasedAt: input.date, originalMeters: length, remainingMeters: length });
    if (index === 0) audit(state, user, "Purchase recorded", `${fabric.name} · ${meters} m · ${input.invoiceNo}`);
  });
  persist(state);
}

export function addOpeningStock(input: { date: string; fabricId: string; meters: number }): void {
  const state = readStore();
  const user = requireOwner(state);
  const fabric = state.fabrics.find((item) => item.id === input.fabricId);
  if (!fabric || input.meters <= 0) throw new Error("Choose a fabric and enter a positive meter count.");
  const id = `OS-${String(state.sequence++).padStart(3, "0")}`;
  state.openingStock.unshift({ id, date: input.date, fabricId: input.fabricId, meters: input.meters });
  state.rolls.unshift({ id: `R-${String(state.sequence++).padStart(3, "0")}`, fabricId: input.fabricId, supplierId: fabric.supplierId, invoiceNo: "OPENING", purchasedAt: input.date, originalMeters: input.meters, remainingMeters: input.meters });
  audit(state, user, "Opening stock counted", `${fabric.name} · ${input.meters} m`);
  persist(state);
}

function issueFromRolls(state: DemoStore, fabricId: string, meters: number): string[] {
  if (meters <= 0) throw new Error("Meters must be greater than zero.");
  const rolls = state.rolls.filter((roll) => roll.fabricId === fabricId && roll.remainingMeters > 0);
  if (rolls.reduce((sum, roll) => sum + roll.remainingMeters, 0) < meters) throw new Error("There isn't enough fabric available for this issue.");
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

export function createLot(input: { designId: string; target: number; fabricId: string; meters: number; dueDate: string }): void {
  const state = readStore();
  const user = requireOwner(state);
  const design = state.designs.find((item) => item.id === input.designId);
  if (!design || input.target <= 0) throw new Error("Choose a design and enter a target quantity.");
  const rollIds = issueFromRolls(state, input.fabricId, input.meters);
  const id = `LOT-${String(state.sequence++).padStart(5, "0")}`;
  state.lots.unshift({ id, designId: input.designId, target: input.target, fabricId: input.fabricId, rollIds, issuedMeters: input.meters, dueDate: input.dueDate, status: "Planned", piecesCompleted: 0 });
  audit(state, user, "Lot created", `${id} · ${design.name} · ${input.target} pieces`);
  persist(state);
}

export function createAssignment(input: { lotId: string; workerId: string; metersGiven: number; quantityAssigned: number; dueDate: string }): void {
  const state = readStore();
  const user = requireOwner(state);
  const lot = state.lots.find((item) => item.id === input.lotId);
  const worker = state.workers.find((item) => item.id === input.workerId);
  if (!lot || !worker || lot.status === "Closed") throw new Error("Choose an open lot and a worker.");
  if (input.metersGiven <= 0 || input.quantityAssigned <= 0) throw new Error("Meters and quantity must be greater than zero.");
  const assignedMeters = state.assignments.filter((item) => item.lotId === lot.id).reduce((sum, item) => sum + item.metersGiven, 0);
  if (assignedMeters + input.metersGiven > lot.issuedMeters) throw new Error("This assignment exceeds the meters issued to the lot.");
  const id = `AS-${String(state.sequence++).padStart(3, "0")}`;
  state.assignments.unshift({ id, lotId: lot.id, workerId: worker.id, metersGiven: input.metersGiven, quantityAssigned: input.quantityAssigned, assignedAt: dateAgo(0), dueDate: input.dueDate });
  if (lot.status === "Planned") lot.status = "In Progress";
  audit(state, user, "Work assigned", `${worker.name} · ${lot.id} · ${input.quantityAssigned} pieces`);
  persist(state);
}

export function recordProduction(input: Omit<ProductionEntry, "id" | "date" | "workerId" | "lotId"> & { date?: string }): void {
  const state = readStore();
  const user = currentUser(state);
  const assignment = state.assignments.find((item) => item.id === input.assignmentId);
  if (!assignment) throw new Error("Choose one of your active assignments.");
  if (user.role === "staff" && assignment.workerId !== user.workerId) throw new Error("You can only enter production for your own assignments.");
  const lot = state.lots.find((item) => item.id === assignment.lotId);
  const worker = state.workers.find((item) => item.id === assignment.workerId);
  if (!lot || !worker || lot.status === "Closed") throw new Error("This lot is locked or unavailable.");
  if (input.piecesCompleted < 0 || input.defects < 0 || input.wastageMeters < 0 || input.returnedMeters < 0) throw new Error("Production values cannot be negative.");
  const entry: ProductionEntry = { ...input, id: `PR-${String(state.sequence++).padStart(3, "0")}`, date: input.date ?? dateAgo(0), workerId: worker.id, lotId: lot.id };
  state.productionEntries.unshift(entry);
  lot.piecesCompleted = Math.min(lot.target, lot.piecesCompleted + input.piecesCompleted);
  worker.lossValue = money(worker.lossValue + input.wastageMeters * (state.fabrics.find((fabric) => fabric.id === lot.fabricId)?.ratePerMeter ?? 0));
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
  lot.status = "Planned";
  audit(state, user, "Lot unlocked with owner approval", lot.id);
  persist(state);
}

export function completeLot(lotId: string): number {
  const state = readStore();
  const user = requireOwner(state);
  const lot = state.lots.find((item) => item.id === lotId);
  if (!lot || lot.status === "Closed") throw new Error("This lot cannot be completed.");
  if (lot.piecesCompleted <= 0) throw new Error("Record completed pieces before completing this lot.");
  const existing = new Set(state.pieces.map((piece) => piece.serial));
  let created = 0;
  for (let index = 1; index <= lot.piecesCompleted; index += 1) {
    const serial = `SKU-${lot.id}-${String(index).padStart(6, "0")}`;
    if (existing.has(serial)) continue;
    state.pieces.push({ serial, lotId: lot.id, designId: lot.designId, size: (["XS", "S", "M", "L", "XL"] as const)[(index - 1) % 5] ?? "M", status: "In Stock" });
    created += 1;
  }
  lot.status = "Completed";
  audit(state, user, "Lot completed and barcoded", `${lot.id} · ${created} new serial labels`);
  persist(state);
  return created;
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
