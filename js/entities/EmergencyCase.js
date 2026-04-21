import { Appointment } from "./Appointment.js";
import { EMERGENCY_TRIAGE } from "../utils/constants.js";

export class EmergencyCase extends Appointment {
    #triageLevel;
    #arrivalTime;
    #queueStatus;
    #createdAt;

    constructor({
        id,
        hospitalId,
        departmentId,
        patientId,
        doctorId,
        startDateTime,
        endDateTime,
        triageLevel = EMERGENCY_TRIAGE.NORMAL,
        arrivalTime,
        queueStatus = "waiting",
        createdAt,
        notes = ""
    }) {
        super({
            id,
            hospitalId,
            departmentId,
            patientId,
            doctorId,
            startDateTime,
            endDateTime,
            status: "booked",
            type: "emergency",
            notes
        });
        this.#triageLevel = triageLevel;
        this.#arrivalTime = arrivalTime ?? startDateTime;
        this.#queueStatus = queueStatus;
        this.#createdAt = createdAt ?? new Date().toISOString();
    }

    get triageLevel() {
        return this.#triageLevel;
    }

    get arrivalTime() {
        return this.#arrivalTime;
    }

    get queueStatus() {
        return this.#queueStatus;
    }

    set queueStatus(value) {
        this.#queueStatus = value;
    }

    get createdAt() {
        return this.#createdAt;
    }

    toJSON() {
        return {
            ...super.toJSON(),
            triageLevel: this.#triageLevel,
            arrivalTime: this.#arrivalTime,
            queueStatus: this.#queueStatus,
            createdAt: this.#createdAt
        };
    }

    static fromJSON(data) {
        return new EmergencyCase(data);
    }
}
