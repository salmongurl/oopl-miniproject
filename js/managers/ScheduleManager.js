import { Shift } from "../entities/Shift.js";
import { generateId } from "../utils/helpers.js";

export class ScheduleManager {
    constructor(persistence) {
        this.persistence = persistence;
    }

    assignShift({ staffId, hospitalId, departmentId, date, startTime, endTime, shiftType }) {
        const candidate = new Shift({
            id: generateId("sft"),
            staffId,
            hospitalId,
            departmentId,
            date,
            startTime,
            endTime,
            shiftType
        });

        const existing = this.persistence
            .getCollection("shifts")
            .filter((item) => item.staffId === staffId && item.date === date)
            .map((record) => Shift.fromJSON(record));

        const hasOverlap = existing.some((shift) => candidate.overlaps(shift));
        if (hasOverlap) {
            throw new Error("Shift overlap detected for this staff member.");
        }

        this.persistence.add("shifts", candidate.toJSON());
        return candidate;
    }

    listShifts(filters = {}) {
        const records = this.persistence.getCollection("shifts");
        return records
            .filter((item) => {
                if (filters.hospitalId && item.hospitalId !== filters.hospitalId) {
                    return false;
                }
                if (filters.staffId && item.staffId !== filters.staffId) {
                    return false;
                }
                if (filters.departmentId && item.departmentId !== filters.departmentId) {
                    return false;
                }
                if (filters.date && item.date !== filters.date) {
                    return false;
                }
                return true;
            })
            .map((record) => Shift.fromJSON(record));
    }

    isStaffOnShift(staffId, date, time) {
        const shifts = this.listShifts({ staffId, date });
        return shifts.some((shift) => {
            const start = new Date(`${date}T${shift.startTime}:00`).getTime();
            const end = new Date(`${date}T${shift.endTime}:00`).getTime();
            const target = new Date(`${date}T${time}:00`).getTime();
            return target >= start && target <= end;
        });
    }

    findAvailableDoctors({ hospitalId, departmentId, date, time }) {
        const doctors = this.persistence.getCollection("doctors")
            .filter((doctor) => doctor.hospitalId === hospitalId)
            .filter((doctor) => (doctor.departmentIds ?? []).includes(departmentId));

        return doctors.filter((doctor) => this.isStaffOnShift(doctor.id, date, time));
    }
}
