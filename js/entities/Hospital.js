import { assertRequired } from "../utils/validators.js";

export class Hospital {
    #id;
    #name;
    #address;
    #contactNumber;
    #departmentIds;

    constructor({ id, name, address, contactNumber, departmentIds = [] }) {
        assertRequired(id, "Hospital ID");
        assertRequired(name, "Hospital name");
        this.#id = id;
        this.#name = name;
        this.#address = address ?? "";
        this.#contactNumber = contactNumber ?? "";
        this.#departmentIds = [...departmentIds];
    }

    get id() {
        return this.#id;
    }

    get name() {
        return this.#name;
    }

    set name(value) {
        assertRequired(value, "Hospital name");
        this.#name = value;
    }

    get departmentIds() {
        return [...this.#departmentIds];
    }

    addDepartment(departmentId) {
        if (!this.#departmentIds.includes(departmentId)) {
            this.#departmentIds.push(departmentId);
        }
    }

    toJSON() {
        return {
            id: this.#id,
            name: this.#name,
            address: this.#address,
            contactNumber: this.#contactNumber,
            departmentIds: [...this.#departmentIds]
        };
    }

    static fromJSON(data) {
        return new Hospital(data);
    }
}
