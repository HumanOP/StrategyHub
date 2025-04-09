import React, { useState, useRef, useEffect, useContext } from "react";
import { ThemeContext } from "../../context/ThemeContext";

const ThemedTooltip = ({ children, tooltip }) => {
    const [visible, setVisible] = useState(false);
    const [position, setPosition] = useState({ top: 0, left: 0 });
    const wrapperRef = useRef(null);
    const tooltipRef = useRef(null);
    const { theme } = useContext(ThemeContext);

    useEffect(() => {
        if (visible && wrapperRef.current && tooltipRef.current) {
            requestAnimationFrame(() => {
                const wrapperRect = wrapperRef.current.getBoundingClientRect();
                const tooltipRect = tooltipRef.current.getBoundingClientRect();

                let top = wrapperRect.bottom + 6;
                let left = wrapperRect.left + wrapperRect.width / 2 - tooltipRect.width / 2;

                // Keep within screen bounds
                const margin = 10;
                if (left < margin) left = margin;
                if (left + tooltipRect.width > window.innerWidth - margin) {
                    left = window.innerWidth - tooltipRect.width - margin;
                }
                if (top + tooltipRect.height > window.innerHeight - margin) {
                    top = wrapperRect.top - tooltipRect.height - 6; // place above
                }

                setPosition({ top, left });
            });
        }
    }, [visible]);

    const tooltipStyle = {
        position: "fixed",
        top: `${position.top}px`,
        left: `${position.left}px`,
        backgroundColor: theme === "dark" ? "#1e1e1e" : "#fff",
        color: theme === "dark" ? "#fff" : "#000",
        padding: "10px",
        borderRadius: "6px",
        fontSize: "18px",
        whiteSpace: "pre-line",
        zIndex: 1000,
        boxShadow: "0 0 10px rgba(0, 0, 0, 0.25)",
        maxWidth: "300px",
        opacity: visible ? 1 : 0,
        pointerEvents: "none",
        transition: "opacity 0.2s ease-in-out",
    };

    return (
        <span
            ref={wrapperRef}
            onMouseEnter={() => setVisible(true)}
            onMouseLeave={() => setVisible(false)}
            style={{ cursor: "help", position: "relative", display: "inline-block" }}
        >
            {children}
            <div ref={tooltipRef} style={tooltipStyle}>
                {tooltip}
            </div>
        </span>
    );
};

export default ThemedTooltip;
