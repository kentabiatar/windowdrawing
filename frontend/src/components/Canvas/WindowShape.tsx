import { useState, useEffect, useRef } from "react";
import { Group, Rect, Text, Circle } from "react-konva";
interface WindowShapeProps {
    x: number;
    y: number;
    width: number;
    height: number;
    draggable?: boolean;
    onSelect?: () => void;
    isSelected?: boolean;
    bindRef?: (node: any) => void;
}

export default function WindowShape({ x, y, width, height, draggable, onSelect, isSelected, bindRef }: WindowShapeProps) {
    const groupRef = useRef<any>(null);
    const [hoveredHandle, setHoveredHandle] = useState<string | null>(null);
    const [hovered, setHovered] = useState(false); // NEW: track hover on the shape

    useEffect(() => {
        if (bindRef && groupRef.current) {
        bindRef(groupRef.current);
        }
    }, [bindRef]);

    const frameThickness = 6;
    const handles = [
        { id: 'tl', x: 0, y: 0 }, // top-left
        { id: 'tr', x: width, y: 0 }, // top-right
        { id: 'bl', x: 0, y: height }, // bottom-left
        { id: 'br', x: width, y: height }, // bottom-right
    ];

    return (
        <Group 
            ref={groupRef}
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
                fill={hoveredHandle == h.id ? 'black' : 'white'}
                stroke="black"
                strokeWidth={1}
                onMouseEnter={() => setHoveredHandle(h.id)}
                onMouseLeave={() => setHoveredHandle(null)}
            />
            ))}
        </Group>
    );
}
