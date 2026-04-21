import { PRESCRIPTION_STATUS } from "../utils/constants.js";
import { assertRequired } from "../utils/validators.js";

export class Prescription {
    #id;
    #hospitalId;
    #departmentId;
    #appointmentId;
    #patientId;
    #doctorId;
    #items;
    #status;
    #createdAt;

    constructor({
        id,
        hospitalId,
        departmentId,
        appointmentId,
        patientId,
        doctorId,
        items = [],
        status = PRESCRIPTION_STATUS.PRESCRIBED,
        createdAt
    }) {
        assertRequired(id, "Prescription ID");
        assertRequired(hospitalId, "Hospital ID");
        assertRequired(patientId, "Patient ID");
        assertRequired(doctorId, "Doctor ID");

        this.#id = id;
        this.#hospitalId = hospitalId;
        this.#departmentId = departmentId;
        this.#appointmentId = appointmentId ?? "";
        this.#patientId = patientId;
        this.#doctorId = doctorId;
        this.#items = [...items];
        this.#status = status;
        this.#createdAt = createdAt ?? new Date().toISOString();
    }

    get id() {
        return this.#id;
    }

    get items() {
        return [...this.#items];
    }

    get status() {
        return this.#status;
    }

    set status(value) {
        this.#status = value;
    }

    toJSON() {
        return {
            id: this.#id,
            hospitalId: this.#hospitalId,
            departmentId: this.#departmentId,
            appointmentId: this.#appointmentId,
            patientId: this.#patientId,
            doctorId: this.#doctorId,
            items: [...this.#items],
            status: this.#status,
            createdAt: this.#createdAt
        };
    }

    static fromJSON(data) {
        return new Prescription(data);
    }
}
