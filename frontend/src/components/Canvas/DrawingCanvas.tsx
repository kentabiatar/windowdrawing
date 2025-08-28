import { useState } from "react";
import { Stage, Layer } from "react-konva";
import { v4 as uuidv4 } from "uuid";
import type { Shape } from "../../types/shape";
import { resizeShape, updateShapeById } from "../../utils/editShape";
import WindowShape from "./WindowShape";

interface Props {
  drawingMode: "window" | null; // only window now
  onFinishDrawing: () => void;
}

export default function DrawingCanvas({ drawingMode, onFinishDrawing }: Props) {
  const [shapes, setShapes] = useState<Shape[]>([]);
  const [newShape, setNewShape] = useState<Shape | null>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [activeHandle, setActiveHandle] = useState<{ shapeId: string; handleId: string; } | null>(null);



  const startNewShape = (pos: { x: number; y: number }) => {
    setNewShape({
        id: uuidv4(),
        type: drawingMode,
        x: pos.x,
        y: pos.y,
        width: 0,
        height: 0,
    });
    };

    const handleMouseDown = (e: any) => {
        const stage = e.target.getStage();
        const pos = stage.getPointerPosition();
        if (!pos) return;

        if (e.target === stage) {
            setSelectedId(null);
            if (drawingMode === "window") startNewShape(pos);
        }
    };

  const handleMouseMove = (e: any) => {
    const pos = e.target.getStage().getPointerPosition();
    if (!pos) return;

    if (activeHandle) {
        setShapes((prevShapes) =>
            updateShapeById(prevShapes, activeHandle.shapeId, (shape) =>
                resizeShape(shape, activeHandle, pos)
            )
        );
    return;
    }

    // update shape size based on drag
    if(newShape){
        setNewShape({
          ...newShape,
          width: pos.x - newShape.x,
          height: pos.y - newShape.y,
        });
    }
  };

  const handleMouseUp = () => {
    if (activeHandle) {
        setActiveHandle(null);
        return;
    }
    
    if (!newShape) return;

    // finalize shape
    setShapes([...shapes, newShape]);
    setNewShape(null);
    onFinishDrawing(); // exit drawing mode
  };

  return (
    <Stage
      width={window.innerWidth}
      height={window.innerHeight - 120}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onTouchStart={handleMouseDown}
      onTouchMove={handleMouseMove}
      onTouchEnd={handleMouseUp}
    >
      <Layer>
        {/* Finalized windows */}
        {shapes.map((shape) => {
          const x = Math.min(shape.x, shape.x + shape.width);
          const y = Math.min(shape.y, shape.y + shape.height);
          const width = Math.abs(shape.width);
          const height = Math.abs(shape.height);

          return (
            <WindowShape
              key={shape.id}
              x={x}
              y={y}
              width={width}
              height={height}
              draggable
              isSelected={selectedId === shape.id}
              onSelect={() => {setSelectedId(shape.id);}}
              onHandleDown={(handleId) => {
                setActiveHandle({shapeId: shape.id, handleId: handleId})
              }}
              onHandleUp={() => {handleMouseUp()}}
            />
          );
        })}

        {/* Shape currently being drawn */}
        {newShape && (
          <WindowShape
            x={Math.min(newShape.x, newShape.x + newShape.width)}
            y={Math.min(newShape.y, newShape.y + newShape.height)}
            width={Math.abs(newShape.width)}
            height={Math.abs(newShape.height)}
          />
        )}
      </Layer>
    </Stage>
  );
}
