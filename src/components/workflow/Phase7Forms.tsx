import { Printer, Tag } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { tagGarments, type DemoSnapshot } from "@/services/data";

type TransactFn = (action: () => unknown, message: string) => void;

export function TaggingTab({
  snapshot,
  transact,
  onGoToLabels,
}: {
  snapshot: DemoSnapshot;
  transact: TransactFn;
  onGoToLabels: (lotId?: string) => void;
}) {
  const isOwner = snapshot.user.role === "owner";
  const waiting = snapshot.garments.filter((g) => g.stage === "Tagging" && !g.hold);
  const [selected, setSelected] = useState<string[]>([]);
  const [lastTaggedCount, setLastTaggedCount] = useState(0);
  const [lastTaggedLotId, setLastTaggedLotId] = useState<string | undefined>(undefined);

  const toggle = (id: string) => {
    setSelected((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));
  };

  return (
    <div className="panel fabric-table-panel">
      <div className="table-heading">
        <div>
          <span className="eyebrow">FINISHED GOODS · TAGGING</span>
          <h3>Garments ready for tagging <span className="count-pill">{waiting.length} waiting</span></h3>
        </div>
        <div className="table-tools" style={{ gap: "0.5rem" }}>
          {lastTaggedCount > 0 && (
            <Button variant="outline" className="button-muted" onClick={() => onGoToLabels(lastTaggedLotId)}>
              <Printer size={15} /> Print {lastTaggedCount} label{lastTaggedCount === 1 ? "" : "s"}
            </Button>
          )}
          {isOwner && (
            <Button
              className="button-primary"
              disabled={!selected.length}
              onClick={() =>
                transact(() => {
                  const pieces = tagGarments(selected);
                  setLastTaggedCount(pieces.length);
                  setLastTaggedLotId(pieces[0]?.lotId);
                  setSelected([]);
                }, `${selected.length} garment(s) tagged`)
              }
            >
              <Tag size={15} /> Tag selected ({selected.length})
            </Button>
          )}
        </div>
      </div>

      <div className="table-scroll">
        <table className="data-table">
          <thead>
            <tr>
              <th>SELECT</th>
              <th>GARMENT</th>
              <th>WORK ORDER</th>
              <th>COMBINATION</th>
              <th>SIZE</th>
            </tr>
          </thead>
          <tbody>
            {waiting.map((g) => {
              const lot = snapshot.lots.find((l) => l.id === g.lotId);
              const design = snapshot.designs.find((d) => d.id === lot?.designId);
              const combo = design?.combinations.find((c) => c.id === g.combinationId);
              return (
                <tr key={g.id}>
                  <td>
                    <input type="checkbox" checked={selected.includes(g.id)} onChange={() => toggle(g.id)} />
                  </td>
                  <td><strong>{g.id}</strong></td>
                  <td>{g.lotId}</td>
                  <td>{combo ? `${combo.code} · ${combo.name}` : g.combinationId}</td>
                  <td>{g.size}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </div>
  );
}
