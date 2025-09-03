import { useState } from "react";
import { Stage, Layer } from "react-konva";
import { v4 as uuidv4 } from "uuid";
import type { Shape } from "../../types/shape";
import { resizeShape, updateShapeById, splitShape } from "../../utils/editShape";
import WindowShape from "./WindowShape";

interface Props {
  drawingMode: "window" | "pen" | null; // only window now
  onFinishDrawing: () => void;
}

export default function DrawingCanvas({ drawingMode, onFinishDrawing }: Props) {
    const [shapes, setShapes] = useState<Shape[]>([]);
    const [newShape, setNewShape] = useState<Shape | null>(null);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [splitTargetId, setSplitTargetId] = useState<string | null>(null);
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
        
        if (drawingMode == 'pen'){
            const target = shapes.find((s) => {
                const x1 = Math.min(s.x, s.x + s.width);
                const y1 = Math.min(s.y, s.y + s.height);
                const x2 = Math.max(s.x, s.x + s.width);
                const y2 = Math.max(s.y, s.y + s.height);

                return pos.x >= x1 && pos.x <= x2 && pos.y >= y1 && pos.y <= y2;
            });

            if (target) {
                setSplitTargetId(target.id);
            } else {
                setSplitTargetId(null);
            }

            console.log(splitTargetId);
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

    const handleMouseUp = (e?: any) => {
    // ---- PEN MODE ----
    if (drawingMode === "pen" && splitTargetId) {
        const stage = e?.target?.getStage?.();
        const pos = stage?.getPointerPosition();
        if (!pos) return;

        const targetShape = shapes.find((s) => s.id === splitTargetId);
        if (!targetShape) return;

        const dx = Math.abs(pos.x - targetShape.x);
        const dy = Math.abs(pos.y - targetShape.y);
        const direction = dy > dx ? "horizontal" : "vertical"; // fix order if needed

        const ratio =
        direction === "horizontal"
            ? (pos.x - targetShape.x) / targetShape.width
            : (pos.y - targetShape.y) / targetShape.height;

        const newShape = splitShape(targetShape, direction, ratio);
        const [s1, s2] = newShape.children!;

        setShapes((prev) =>
        prev.flatMap((s) => (s.id === targetShape.id ? [s1, s2] : [s]))
        );

        setSplitTargetId(null);
        return; // stop here after splitting
    }

    // ---- RESIZE MODE ----
    if (activeHandle) {
        setActiveHandle(null);
        return;
    }

    // ---- DRAW NEW WINDOW ----
    if (newShape) {
        setShapes([...shapes, newShape]);
        setNewShape(null);
        onFinishDrawing();
    }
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
                    draggable={drawingMode !== 'pen'}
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
