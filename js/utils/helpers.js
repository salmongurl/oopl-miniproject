import { TRIAGE_PRIORITY } from "./constants.js";

export function generateId(prefix = "id") {
    const id = typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID().slice(0, 8)
        : Math.random().toString(36).slice(2, 10);
    return `${prefix}_${id}`;
}

export function formatCurrency(amount) {
    const value = Number(amount) || 0;
    return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2
    }).format(value);
}

export function formatDateTime(dateInput) {
    if (!dateInput) {
        return "-";
    }
    const date = new Date(dateInput);
    if (Number.isNaN(date.getTime())) {
        return "-";
    }
    return date.toLocaleString();
}

export function isTimeOverlap(startA, endA, startB, endB) {
    const aStart = new Date(startA).getTime();
    const aEnd = new Date(endA).getTime();
    const bStart = new Date(startB).getTime();
    const bEnd = new Date(endB).getTime();

    return aStart < bEnd && bStart < aEnd;
}

export function compareTriage(a, b) {
    const aPriority = TRIAGE_PRIORITY[a.triageLevel] ?? 3;
    const bPriority = TRIAGE_PRIORITY[b.triageLevel] ?? 3;
    if (aPriority !== bPriority) {
        return aPriority - bPriority;
    }
    return new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
}

export function toDateTime(date, time) {
    return new Date(`${date}T${time}:00`).toISOString();
}

export function downloadJson(filename, data) {
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    link.click();
    URL.revokeObjectURL(url);
}
