"use client";

import { useId, useState } from "react";
import { Plus } from "lucide-react";

export type AccordionItem = { title: string; body: React.ReactNode };

export default function Accordion({
  items,
  openFirst = false
}: {
  items: AccordionItem[];
  openFirst?: boolean;
}) {
  const [open, setOpen] = useState<number | null>(openFirst ? 0 : null);
  const id = useId();

  return (
    <div className="acc-wrap">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div className="acc" key={item.title}>
            <button
              className="acc__head"
              aria-expanded={isOpen}
              aria-controls={`${id}-${i}`}
              onClick={() => setOpen(isOpen ? null : i)}
            >
              {item.title}
              <Plus size={15} />
            </button>
            <div className="acc__body" id={`${id}-${i}`} data-open={isOpen} role="region">
              <div><div className="acc__inner">{item.body}</div></div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
