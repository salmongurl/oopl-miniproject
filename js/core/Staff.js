import { Person } from "./Person.js";

export class Staff extends Person {
    #employeeCode;
    #hospitalId;
    #departmentIds;
    #staffRole;

    constructor({
        id,
        firstName,
        lastName,
        phone,
        email,
        dateOfBirth,
        employeeCode,
        hospitalId,
        departmentIds = [],
        staffRole = "Staff"
    }) {
        super({ id, firstName, lastName, phone, email, dateOfBirth });
        this.#employeeCode = employeeCode;
        this.#hospitalId = hospitalId;
        this.#departmentIds = [...departmentIds];
        this.#staffRole = staffRole;
    }

    getRoleLabel() {
        return this.#staffRole;
    }

    get employeeCode() {
        return this.#employeeCode;
    }

    get hospitalId() {
        return this.#hospitalId;
    }

    set hospitalId(value) {
        this.#hospitalId = value;
    }

    get departmentIds() {
        return [...this.#departmentIds];
    }

    assignDepartment(departmentId) {
        if (!this.#departmentIds.includes(departmentId)) {
            this.#departmentIds.push(departmentId);
        }
    }

    toJSON() {
        return {
            ...this.getDetails(),
            employeeCode: this.#employeeCode,
            hospitalId: this.#hospitalId,
            departmentIds: [...this.#departmentIds],
            staffRole: this.#staffRole
        };
    }
}
