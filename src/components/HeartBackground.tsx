"use client";

import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { useState, useEffect } from "react";

export function HeartBackground() {
    const [mounted, setMounted] = useState(false);
    const [hearts, setHearts] = useState<any[]>([]);

    useEffect(() => {
        setMounted(true);
        const generatedHearts = Array.from({ length: 40 }).map((_, i) => ({
            id: i,
            size: Math.random() * 25 + 15,
            delay: Math.random() * 5,
            duration: Math.random() * 15 + 15,
            initialX: `${Math.random() * 100}vw`,
            initialY: `${Math.random() * 100}vh`,
            pathX: Array.from({ length: 5 }).map(() => `${Math.random() * 100}vw`),
            pathY: Array.from({ length: 5 }).map(() => `${Math.random() * 100}vh`),
        }));
        setHearts(generatedHearts);
    }, []);

    if (!mounted) return null;

    return (
        <div className="fixed inset-0 pointer-events-none overflow-hidden z-[5]">
            {hearts.map((heart) => (
                <motion.div
                    key={heart.id}
                    className="absolute text-accent-pink/50"
                    initial={{
                        x: heart.initialX,
                        y: heart.initialY,
                        opacity: 0,
                        scale: 0
                    }}
                    animate={{
                        x: heart.pathX,
                        y: heart.pathY,
                        opacity: [0.15, 0.4, 0.15],
                        rotate: [0, 90, 180, 270, 360],
                        scale: [0.8, 1.2, 0.8],
                    }}
                    transition={{
                        duration: heart.duration,
                        repeat: Infinity,
                        delay: heart.delay,
                        ease: "linear",
                    }}
                >
                    <Heart size={heart.size} fill="currentColor" className="opacity-60 blur-[1px]" />
                </motion.div>
            ))}
        </div>
    );
}
