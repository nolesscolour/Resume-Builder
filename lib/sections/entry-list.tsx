"use client";

// Shared list-of-cards editor: drag to reorder, collapse, add, remove, and one
// empty entry added on first open. Projects and Certifications use it.
// (Experience, Education and Skills still carry their own copies of this logic.)

import { useEffect, useRef, useState, type ReactNode } from "react";
import { useFieldArray, type FieldPath, type UseFormReturn } from "react-hook-form";
import { Plus, Trash2, GripVertical, ChevronDown } from "lucide-react";
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import type { CVData } from "@/lib/schema";
import { uid } from "@/lib/uid";
import { FieldTip } from "./field-row";

type Form = UseFormReturn<CVData>;

export const inputClass =
  "w-full bg-transparent border-0 text-[14px] text-ink py-3.5 pr-4 outline-none placeholder:text-ink-faint";

type EntryListProps = {
  form: Form;
  /** e.g. `sections.4.data.items` */
  path: string;
  title: string;
  addLabel: string;
  removeLabel: string;
  intro?: string;
  makeEmpty: () => { id: string } & Record<string, unknown>;
  /** Card header text for the entry at `index`. */
  summary: (index: number) => string;
  /** The fields for the entry at `index`. */
  renderFields: (index: number) => ReactNode;
};

export function EntryList({
  form,
  path,
  title,
  addLabel,
  removeLabel,
  intro,
  makeEmpty,
  summary,
  renderFields,
}: EntryListProps) {
  const { fields, append, remove, move } = useFieldArray({
    control: form.control,
    name: path as never,
  });

  const [expandedId, setExpandedId] = useState<string | null>(null);
  const hasAutoAdded = useRef(false);

  useEffect(() => {
    if (fields.length === 0 && !hasAutoAdded.current) {
      hasAutoAdded.current = true;
      append(makeEmpty() as never);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const explicitIndex = expandedId ? fields.findIndex((f) => f.id === expandedId) : -1;
  const expandedIndex =
    explicitIndex >= 0 ? explicitIndex : fields.length > 0 ? fields.length - 1 : -1;

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;
    const oldIndex = fields.findIndex((f) => f.id === active.id);
    const newIndex = fields.findIndex((f) => f.id === over.id);
    if (oldIndex >= 0 && newIndex >= 0) move(oldIndex, newIndex);
  }

  function handleAdd() {
    const entry = makeEmpty();
    append(entry as never);
    setExpandedId(entry.id);
  }

  function handleRemove(index: number) {
    if (fields.length === 1) {
      form.setValue(`${path}.${index}` as FieldPath<CVData>, makeEmpty() as never, {
        shouldDirty: true,
      });
      setExpandedId(null);
    } else {
      if (fields[index]?.id === expandedId) setExpandedId(null);
      remove(index);
    }
  }

  const collapsible = fields.length > 1;

  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center sticky top-0 bg-panel py-2 z-10 -mx-1 px-1">
        <h2 className="font-mono text-[11px] tracking-[0.08em] text-ink-mid uppercase">
          / {title}
        </h2>
        <button
          type="button"
          onClick={handleAdd}
          className="inline-flex items-center gap-1.5 border border-dashed border-hairline-strong text-ink-soft text-[12px] px-2.5 py-1.5 rounded-sm hover:border-ink-mid hover:text-ink transition-colors"
        >
          <Plus className="w-3 h-3" /> {addLabel}
        </button>
      </div>

      {intro && <p className="text-[12.5px] leading-snug text-ink-mid -mt-2">{intro}</p>}

      <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
        <SortableContext items={fields.map((f) => f.id)} strategy={verticalListSortingStrategy}>
          <div className="space-y-3">
            {fields.map((field, index) => (
              <SortableCard
                key={field.id}
                id={field.id}
                title={summary(index)}
                removeLabel={removeLabel}
                isExpanded={expandedIndex === index}
                collapsible={collapsible}
                onToggle={() =>
                  setExpandedId(fields[index].id === expandedId ? null : fields[index].id)
                }
                onRemove={() => handleRemove(index)}
              >
                {renderFields(index)}
              </SortableCard>
            ))}
          </div>
        </SortableContext>
      </DndContext>
    </div>
  );
}

function SortableCard({
  id,
  title,
  removeLabel,
  isExpanded,
  collapsible,
  onToggle,
  onRemove,
  children,
}: {
  id: string;
  title: string;
  removeLabel: string;
  isExpanded: boolean;
  collapsible: boolean;
  onToggle: () => void;
  onRemove: () => void;
  children: ReactNode;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({
    id,
  });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    opacity: isDragging ? 0.5 : 1,
    zIndex: isDragging ? 10 : "auto",
  };

  return (
    <div ref={setNodeRef} style={style}>
      <div className="border border-hairline rounded-md bg-paper overflow-hidden">
        <div
          className={`flex justify-between items-center px-2 py-2 border-b border-hairline bg-ivory-warm/30 ${
            collapsible ? "cursor-pointer" : ""
          }`}
          onClick={(e) => {
            const target = e.target as HTMLElement;
            if (target.closest("button[data-no-toggle]")) return;
            if (collapsible) onToggle();
          }}
        >
          <div className="flex items-center gap-1 min-w-0 flex-1">
            <button
              type="button"
              aria-label="Drag to reorder"
              data-no-toggle
              className="cursor-grab active:cursor-grabbing text-ink-faint hover:text-ink-mid p-1.5 transition-colors touch-none shrink-0"
              {...attributes}
              {...listeners}
            >
              <GripVertical className="w-3.5 h-3.5" />
            </button>
            <span className="text-[12px] font-medium text-ink-soft truncate">{title}</span>
          </div>
          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={onRemove}
              data-no-toggle
              aria-label={removeLabel}
              className="text-ink-mid hover:text-red-700 transition-colors p-1.5"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
            {collapsible && (
              <ChevronDown
                className={`w-3.5 h-3.5 text-ink-mid transition-transform mr-1 ${
                  isExpanded ? "rotate-180" : ""
                }`}
              />
            )}
          </div>
        </div>
        {isExpanded && children}
      </div>
    </div>
  );
}

export function BulletsEditor({
  form,
  path,
  tip,
  placeholder,
}: {
  form: Form;
  /** e.g. `sections.4.data.items.0.bullets` */
  path: string;
  tip: string;
  placeholder: string;
}) {
  const { fields, append, remove } = useFieldArray({ control: form.control, name: path as never });
  return (
    <div className="p-4">
      <div className="flex justify-between items-center mb-2">
        <div className="flex items-center gap-1.5">
          <span className="font-mono text-[10.5px] tracking-wider uppercase text-ink-mid">
            Bullet points
          </span>
          <FieldTip text={tip} />
        </div>
        <button
          type="button"
          onClick={() => append({ id: uid(), text: "" } as never)}
          className="text-[11.5px] text-ink-soft hover:text-ink"
        >
          + Add bullet
        </button>
      </div>
      {fields.length === 0 && <p className="text-[11.5px] text-ink-faint italic">No bullets yet.</p>}
      <div className="space-y-1.5">
        {fields.map((b, i) => (
          <div key={b.id} className="flex gap-1.5 items-start">
            <input
              {...form.register(`${path}.${i}.text` as FieldPath<CVData>)}
              placeholder={placeholder}
              className="flex-1 bg-paper border border-hairline rounded-sm text-[13px] px-2.5 py-2 outline-none focus:border-ink-mid placeholder:text-ink-faint"
            />
            <button
              type="button"
              onClick={() => remove(i)}
              aria-label="Remove bullet"
              className="text-ink-mid hover:text-red-700 px-1.5 py-2 transition-colors"
            >
              <Trash2 className="w-3 h-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
