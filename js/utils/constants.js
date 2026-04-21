export const STORAGE_KEY = "hms_oop_v1";

export const APPOINTMENT_STATUS = Object.freeze({
    BOOKED: "booked",
    CANCELLED: "cancelled",
    COMPLETED: "completed"
});

export const EMERGENCY_TRIAGE = Object.freeze({
    CRITICAL: "critical",
    URGENT: "urgent",
    NORMAL: "normal"
});

export const INVOICE_STATUS = Object.freeze({
    PENDING: "pending",
    PARTIALLY_PAID: "partially_paid",
    PAID: "paid",
    OVERDUE: "overdue"
});

export const PAYMENT_STATUS = Object.freeze({
    UNPAID: "unpaid",
    PARTIAL: "partial",
    PAID: "paid"
});

export const PRESCRIPTION_STATUS = Object.freeze({
    PRESCRIBED: "prescribed",
    DISPENSED: "dispensed",
    COMPLETED: "completed"
});

export const SHIFT_TYPE = Object.freeze({
    MORNING: "morning",
    EVENING: "evening",
    NIGHT: "night"
});

export const TRIAGE_PRIORITY = Object.freeze({
    critical: 0,
    urgent: 1,
    normal: 2
});

export const DEFAULT_DEPARTMENTS = [
    "Cardiology",
    "Neurology",
    "Orthopedics",
    "Pediatrics",
    "Emergency",
    "Oncology",
    "Radiology",
    "General Medicine"
];

export const SERVICE_CATALOG = Object.freeze({
    CONSULTATION: 1200,
    EMERGENCY: 3000,
    FOLLOW_UP: 700,
    PROCEDURE: 5000
});

export const INITIAL_STATE = Object.freeze({
    hospitals: [],
    departments: [],
    patients: [],
    doctors: [],
    staff: [],
    appointments: [],
    emergencies: [],
    insurancePolicies: [],
    invoices: [],
    medicines: [],
    inventories: [],
    prescriptions: [],
    shifts: []
});
