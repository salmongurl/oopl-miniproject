export function assertRequired(value, fieldName) {
    if (value === undefined || value === null || String(value).trim() === "") {
        throw new Error(`${fieldName} is required.`);
    }
}

export function assertPositiveNumber(value, fieldName) {
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || parsed <= 0) {
        throw new Error(`${fieldName} must be a positive number.`);
    }
}

export function assertPercentage(value, fieldName) {
    const parsed = Number(value);
    if (!Number.isFinite(parsed) || parsed < 0 || parsed > 100) {
        throw new Error(`${fieldName} must be between 0 and 100.`);
    }
}

export function assertFutureDate(dateInput, fieldName) {
    const time = new Date(dateInput).getTime();
    if (Number.isNaN(time) || time <= Date.now()) {
        throw new Error(`${fieldName} must be in the future.`);
    }
}

export function assertValidEmail(email, fieldName = "Email") {
    if (!email) {
        return;
    }
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!regex.test(email)) {
        throw new Error(`${fieldName} is invalid.`);
    }
}

export function assertStartBeforeEnd(startDateTime, endDateTime, fieldName = "Time range") {
    const start = new Date(startDateTime).getTime();
    const end = new Date(endDateTime).getTime();
    if (Number.isNaN(start) || Number.isNaN(end) || start >= end) {
        throw new Error(`${fieldName} is invalid. Start time must be before end time.`);
    }
}
