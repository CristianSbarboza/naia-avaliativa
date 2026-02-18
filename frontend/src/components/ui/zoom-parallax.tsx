"use client"

import { useScroll, useTransform, motion, MotionValue } from "framer-motion"
import { useRef } from "react"
import { cn } from "@/lib/utils"

export function ZoomParallax({ children, className }: { children: React.ReactNode[], className?: string }) {
    const containerRef = useRef<HTMLDivElement>(null)
    const { scrollYProgress } = useScroll({
        target: containerRef,
        offset: ["start start", "end end"]
    })

    return (
        <div ref={containerRef} style={{ height: `${children.length * 200}vh` }} className={cn("relative w-full", className)}>
            <div className="sticky top-0 h-screen w-full overflow-hidden flex items-center justify-center">
                {children.map((child, i) => {
                    return (
                        <Section key={i} index={i} total={children.length} progress={scrollYProgress}>
                            {child}
                        </Section>
                    )
                })}
            </div>
        </div>
    )
}

function Section({ index, total, progress, children }: { index: number, total: number, progress: MotionValue<number>, children: React.ReactNode }) {
    const stepSize = 1 / total
    const start = stepSize * index
    const end = stepSize * (index + 1)

    // Scale: Grows from small to massive (fly through)
    const scale = useTransform(progress,
        [start - stepSize, start, end],
        [0.5, 1, 5]
    )

    // Opacity: Fade in -> Hold -> Fade out before getting too pixelated
    const opacity = useTransform(progress,
        [start - stepSize, start, end - (stepSize * 0.2), end],
        [0, 1, 1, 0]
    )

    // Blur for depth
    const blur = useTransform(progress,
        [start - stepSize, start, end - (stepSize * 0.2), end],
        ["blur(10px)", "blur(0px)", "blur(0px)", "blur(40px)"]
    )

    // Pointer events management
    const pointerEvents = useTransform(progress, (pos) => {
        if (pos >= start && pos <= end - (stepSize * 0.2)) return "auto"
        return "none"
    })

    return (
        <motion.div
            style={{
                scale,
                opacity,
                filter: blur,
                pointerEvents,
                zIndex: index
            }}
            className="absolute inset-0 flex items-center justify-center w-full h-full will-change-transform"
        >
            <div className="w-full h-full relative flex items-center justify-center">
                <div className="w-full max-w-screen-2xl px-4 md:px-8 flex items-center justify-center h-full">
                    {children}
                </div>
            </div>
        </motion.div>
    )
}
