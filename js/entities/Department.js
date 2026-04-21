import { assertRequired } from "../utils/validators.js";

export class Department {
    #id;
    #name;
    #hospitalId;
    #doctorIds;

    constructor({ id, name, hospitalId, doctorIds = [] }) {
        assertRequired(id, "Department ID");
        assertRequired(name, "Department name");
        assertRequired(hospitalId, "Hospital ID");
        this.#id = id;
        this.#name = name;
        this.#hospitalId = hospitalId;
        this.#doctorIds = [...doctorIds];
    }

    get id() {
        return this.#id;
    }

    get name() {
        return this.#name;
    }

    get hospitalId() {
        return this.#hospitalId;
    }

    get doctorIds() {
        return [...this.#doctorIds];
    }

    assignDoctor(doctorId) {
        if (!this.#doctorIds.includes(doctorId)) {
            this.#doctorIds.push(doctorId);
        }
    }

    unassignDoctor(doctorId) {
        this.#doctorIds = this.#doctorIds.filter((id) => id !== doctorId);
    }

    toJSON() {
        return {
            id: this.#id,
            name: this.#name,
            hospitalId: this.#hospitalId,
            doctorIds: [...this.#doctorIds]
        };
    }

    static fromJSON(data) {
        return new Department(data);
    }
}
