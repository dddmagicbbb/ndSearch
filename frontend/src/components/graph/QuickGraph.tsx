"use client";

import { motion } from "framer-motion";

export function QuickGraph() {
    // 간단한 더미 노드 데이터
    const nodes = [
        { id: 1, x: 100, y: 100, label: "Part", color: "#22D3EE" },
        { id: 2, x: 180, y: 70, label: "Project", color: "#0F172A" },
        { id: 3, x: 150, y: 160, label: "Drawing", color: "#64748B" },
    ];

    const links = [
        { source: 1, target: 2 },
        { source: 1, target: 3 },
    ];

    return (
        <div className="relative w-full h-full min-h-[150px] overflow-hidden bg-slate-50 dark:bg-slate-900/50 rounded-lg">
            <svg width="100%" height="100%" viewBox="0 0 250 250">
                {links.map((link, i) => {
                    const s = nodes.find(n => n.id === link.source)!;
                    const t = nodes.find(n => n.id === link.target)!;
                    return (
                        <motion.line
                            key={i}
                            x1={s.x} y1={s.y} x2={t.x} y2={t.y}
                            stroke="#cbd5e1"
                            strokeWidth="2"
                            initial={{ pathLength: 0 }}
                            animate={{ pathLength: 1 }}
                            transition={{ duration: 1 }}
                        />
                    );
                })}
                {nodes.map(node => (
                    <motion.g
                        key={node.id}
                        whileHover={{ scale: 1.2 }}
                        className="cursor-pointer"
                    >
                        <circle cx={node.x} cy={node.y} r="12" fill={node.color} />
                        <text x={node.x} y={node.y + 25} textAnchor="middle" fontSize="10" className="fill-slate-500 font-bold">
                            {node.label}
                        </text>
                    </motion.g>
                ))}
            </svg>
            <div className="absolute inset-0 bg-gradient-to-t from-white/30 to-transparent pointer-events-none" />
        </div>
    );
}
