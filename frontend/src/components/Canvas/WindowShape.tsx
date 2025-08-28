import { useState } from "react";
import { Group, Rect, Text, Circle } from "react-konva";
interface WindowShapeProps {
    x: number;
    y: number;
    width: number;
    height: number;
    draggable?: boolean;
    onSelect?: () => void;
    isSelected?: boolean;
    onHandleDown?: (handleId: string) => void;
    onHandleUp?: () => void;
}

export default function WindowShape({ x, y, width, height, draggable, onSelect, isSelected, onHandleDown, onHandleUp }: WindowShapeProps) {
    const [hoveredHandle, setHoveredHandle] = useState<string | null>(null);
    const [activeHandle, setActiveHandle] = useState<string | null>(null);
    const [hovered, setHovered] = useState(false); // NEW: track hover on the shape
    const frameThickness = 6;
    const handles = [
        { id: 'tl', x: 0, y: 0, type: 'corner' },               // top-left
        { id: 'tr', x: width, y: 0, type: 'corner' },           // top-right
        { id: 'bl', x: 0, y: height, type: 'corner' },          // bottom-left
        { id: 'br', x: width, y: height, type: 'corner' },      // bottom-right

        { id: 'tm', x: width / 2, y: 0, type: 'v-edge' },         // top-middle
        { id: 'bm', x: width / 2, y: height, type: 'v-edge' },    // bottom-middle
        { id: 'ml', x: 0, y: height / 2, type: 'h-edge' },        // middle-left
        { id: 'mr', x: width, y: height / 2, type: 'h-edge' },    // middle-right
    ];

    return (
        <Group 
            x={x} 
            y={y} 
            draggable={draggable}
            onClick={onSelect}
            onTap={onSelect} //for mobile
            >
        {/* Frame + glass */}
        <Rect
            width={width}
            height={height}
            stroke={isSelected || hovered ? "blue" : "#888" }              // aluminum gray
            strokeWidth={frameThickness}
            fill="#cce6ff"             // subtle glass tint
            shadowBlur={4}             // a bit of depth
            shadowColor="rgba(0,0,0,0.2)"
            cornerRadius={2}
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
        />

        {/* “//” text in the middle */}
        <Text
            text="//"
            fontSize={20} // scale text to window size
            fill="#444"
            x={width / 2}
            y={height / 2}
            offsetX={10} // centers horizontally
            offsetY={10} // centers vertically
            align="center"
        />

        {/* Resize handles (only visible if selected) */}
        {isSelected &&
            handles.map((h, i) => (
            <Circle
                key={i}
                x={h.x}
                y={h.y}
                radius={7}
                fill={(hoveredHandle == h.id || activeHandle == h.id) ? 'black' : 'white'}
                stroke="black"
                strokeWidth={1}
                scaleX={ h.type === 'v-edge' ? 2 : h.type === 'h-edge' ? 0.8 : 1}
                scaleY={
                h.type === 'v-edge' ? 0.8 : h.type === 'h-edge' ? 2 : 1}
                onMouseEnter={() => setHoveredHandle(h.id)}
                onMouseLeave={() => setHoveredHandle(null)}
                onMouseDown={(e) => {
                    e.cancelBubble = true; // prevent stage deselection
                    if (onHandleDown){
                        onHandleDown(h.id);
                        setActiveHandle(h.id);
                    } 
                        
                }}
                onMouseUp={(e) => {
                    e.cancelBubble = true;
                    if (onHandleUp){
                        onHandleUp();
                        setActiveHandle(null);
                    } 
                        
                }}
            />
            ))}
        </Group>
    );
}
