import React, { useState } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  useSensor,
  useSensors,
  DragOverlay,
} from "@dnd-kit/core";
import type { DragStartEvent, DragEndEvent } from "@dnd-kit/core";
import {
  SortableContext,
  useSortable,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { restrictToParentElement } from "@dnd-kit/modifiers";
export interface DraggableItem {
  id: string;
  content: React.ReactNode;
}

interface DraggableListProps {
  items: DraggableItem[];
  ondropChange: (newItems: DraggableItem[]) => void;
  selectedItems?: DraggableItem[];
  onSelectedChange?: (newItems: DraggableItem[]) => void;
}

const DraggableRow: React.FC<{ id: string; children: React.ReactNode }> = ({
  id,
  children,
}) => {
  const { setNodeRef, attributes, listeners, transform, transition, isDragging } =
    useSortable({ id });

  const style: React.CSSProperties = {
    transform: CSS.Transform.toString(transform),
    transition,
    cursor: "grab",
    opacity: isDragging ? 0.6 : 1,
  };

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...attributes}
      {...listeners}
      className="p-3 mb-2 border rounded-lg 
                 bg-white dark:bg-gray-700 
                 hover:bg-gray-100 dark:hover:bg-gray-600 
                 text-gray-900 dark:text-gray-100 
                 flex justify-between items-center shadow-sm"
    >
      <div>{children}</div>
    </div>
  );
};

const DraggableList: React.FC<DraggableListProps> = ({
  items,
  ondropChange,
  selectedItems = [],
  onSelectedChange,
}) => {
  const sensors = useSensors(useSensor(PointerSensor));
  const [activeId, setActiveId] = useState<string | null>(null);

  const handleDragStart = (event: DragStartEvent) => {
    setActiveId(event.active.id.toString());
  };

  const handleDragEnd = (event: DragEndEvent) => {
    const { active, over } = event;
    if (!over) return;

    const activeContainer = active.data.current?.sortable?.containerId;
    const overContainer = over.data.current?.sortable?.containerId;



    if (
        (activeContainer === "available-list" && overContainer === "available-list") ||
      (activeContainer === "available-list" && overContainer === "selected-list")
    ) {
      const itemToMove = items.find((item) => item.id === active.id);
      if (itemToMove) {
        onSelectedChange?.([...selectedItems, itemToMove]);
        ondropChange(items.filter((item) => item.id !== active.id));
      }
    } else if (
      (activeContainer === "selected-list" && overContainer === "selected-list") ||
      (activeContainer === "selected-list" && overContainer === "available-list")
    ) {
      const itemToMove = selectedItems.find((item) => item.id === active.id);
      if (itemToMove) {
        ondropChange([...items, itemToMove]);
        onSelectedChange?.(selectedItems.filter((item) => item.id !== active.id));
      }
    }

    setActiveId(null);
  };

  const activeItem = [...items, ...selectedItems].find(
    (item) => item.id === activeId
  );

  return (
    <div className="flex justify-center items-center min-h-screen p-4 
                    dark:bg-[var(--background)] text-gray-900 dark:text-gray-100">
      <div className="flex flex-col md:flex-row gap-8 w-full max-w-4xl">
        <DndContext
          sensors={sensors}
          collisionDetection={closestCenter}
          onDragStart={handleDragStart}
          onDragEnd={handleDragEnd}
            modifiers={[restrictToParentElement]}
        >
          {/* Available list */}
          <div
            id="available-list"
            className="flex-1 border rounded-lg p-4 
                       bg-gray-100 dark:bg-gray-900 
                       shadow-md min-h-[300px]"
          >
            <h3 className="font-bold mb-2 text-lg text-gray-800 dark:text-gray-100">
              Available Parameters
            </h3>
            <SortableContext
              id="available-list"
              items={items.map((i) => i.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-2">
                {items.map((item) => (
                  <DraggableRow key={item.id} id={item.id}>
                    {item.content}
                  </DraggableRow>
                ))}
              </div>
            </SortableContext>
          </div>

          {/* Selected list */}
          <div
            id="selected-list"
            className="flex-1 border rounded-lg p-4 
                       bg-gray-100 dark:bg-gray-900 
                       shadow-md min-h-[300px]"
          >
            <h3 className="font-bold mb-2 text-lg text-gray-800 dark:text-gray-100">
              Selected Parameters
            </h3>
            <SortableContext
              id="selected-list"
              items={selectedItems.map((i) => i.id)}
              strategy={verticalListSortingStrategy}
            >
              <div className="space-y-2">
                {selectedItems.map((item) => (
                  <DraggableRow key={item.id} id={item.id}>
                    {item.content}
                  </DraggableRow>
                ))}
              </div>
            </SortableContext>
          </div>

          {/* Drag Overlay */}
          <DragOverlay>
            {activeItem ? (
              <div className="p-3 border rounded-lg 
                              bg-white dark:bg-gray-700 
                              text-gray-900 dark:text-gray-100 
                              shadow-lg flex justify-between items-center w-64">
                <div>{activeItem.content}</div>
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </div>
    </div>
  );
};

export default DraggableList;