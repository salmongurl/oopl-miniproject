import { APPOINTMENT_STATUS } from "../utils/constants.js";
import { assertRequired, assertStartBeforeEnd } from "../utils/validators.js";
import { isTimeOverlap } from "../utils/helpers.js";

export class Appointment {
    #id;
    #hospitalId;
    #departmentId;
    #patientId;
    #doctorId;
    #startDateTime;
    #endDateTime;
    #status;
    #type;
    #notes;

    constructor({
        id,
        hospitalId,
        departmentId,
        patientId,
        doctorId,
        startDateTime,
        endDateTime,
        status = APPOINTMENT_STATUS.BOOKED,
        type = "regular",
        notes = ""
    }) {
        assertRequired(id, "Appointment ID");
        assertRequired(hospitalId, "Hospital ID");
        assertRequired(departmentId, "Department ID");
        assertRequired(patientId, "Patient ID");
        assertRequired(doctorId, "Doctor ID");
        assertRequired(startDateTime, "Start date time");
        assertRequired(endDateTime, "End date time");
        assertStartBeforeEnd(startDateTime, endDateTime, "Appointment time range");

        this.#id = id;
        this.#hospitalId = hospitalId;
        this.#departmentId = departmentId;
        this.#patientId = patientId;
        this.#doctorId = doctorId;
        this.#startDateTime = startDateTime;
        this.#endDateTime = endDateTime;
        this.#status = status;
        this.#type = type;
        this.#notes = notes;
    }

    get id() {
        return this.#id;
    }

    get hospitalId() {
        return this.#hospitalId;
    }

    get departmentId() {
        return this.#departmentId;
    }

    get patientId() {
        return this.#patientId;
    }

    get doctorId() {
        return this.#doctorId;
    }

    get startDateTime() {
        return this.#startDateTime;
    }

    get endDateTime() {
        return this.#endDateTime;
    }

    get status() {
        return this.#status;
    }

    get type() {
        return this.#type;
    }

    get notes() {
        return this.#notes;
    }

    overlaps(other) {
        return isTimeOverlap(this.#startDateTime, this.#endDateTime, other.startDateTime, other.endDateTime);
    }

    cancel() {
        this.#status = APPOINTMENT_STATUS.CANCELLED;
    }

    complete() {
        this.#status = APPOINTMENT_STATUS.COMPLETED;
    }

    durationMinutes() {
        const start = new Date(this.#startDateTime).getTime();
        const end = new Date(this.#endDateTime).getTime();
        return Math.max(0, Math.round((end - start) / 60000));
    }

    toJSON() {
        return {
            id: this.#id,
            hospitalId: this.#hospitalId,
            departmentId: this.#departmentId,
            patientId: this.#patientId,
            doctorId: this.#doctorId,
            startDateTime: this.#startDateTime,
            endDateTime: this.#endDateTime,
            status: this.#status,
            type: this.#type,
            notes: this.#notes
        };
    }

    static fromJSON(data) {
        return new Appointment(data);
    }
}
