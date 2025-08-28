import { useState, useRef, useEffect } from "react";
import { Stage, Layer, Transformer } from "react-konva";
import { v4 as uuidv4 } from "uuid";
import type { Shape } from "../../types/shape";
import WindowShape from "./WindowShape";

interface Props {
  drawingMode: "window" | null; // only window now
  onFinishDrawing: () => void;
}

export default function DrawingCanvas({ drawingMode, onFinishDrawing }: Props) {
    const [shapes, setShapes] = useState<Shape[]>([]);
    const [newShape, setNewShape] = useState<Shape | null>(null);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const trRef = useRef<any>(null);
    const selectedNodeRef = useRef<any>(null);

    useEffect(() => {
        const tr = trRef.current;
        const node = selectedNodeRef.current;

        if (!tr) return;

        if (node) {
            tr.nodes([node]);            // attach transformer to the node
        } else {
            tr.nodes([]);                // detach if nothing selected
        }
        tr.getLayer()?.batchDraw();
    }, [selectedId]);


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
        if (!newShape) return;
        const pos = e.target.getStage().getPointerPosition();
        if (!pos) return;

        // update shape size based on drag
        setNewShape({
        ...newShape,
        width: pos.x - newShape.x,
        height: pos.y - newShape.y,
        });
    };

    const handleMouseUp = () => {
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
                    onSelect={() => setSelectedId(shape.id)}
                    bindRef={selectedId === shape.id ? (node: any) => (selectedNodeRef.current = node) : undefined}
                    />
                    );
                })}

                {selectedId && (
                    <Transformer
                        ref={trRef}
                        rotateEnabled={false}                 // keep just resizing for now
                        boundBoxFunc={(oldBox, newBox) => {   // optional min size
                        if (newBox.width < 20 || newBox.height < 20) return oldBox;
                        return newBox;
                        }}
                    />
                )}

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
