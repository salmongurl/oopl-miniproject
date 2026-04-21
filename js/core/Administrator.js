import { Staff } from "./Staff.js";

export class Administrator extends Staff {
    #accessLevel;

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
        accessLevel = "full"
    }) {
        super({
            id,
            firstName,
            lastName,
            phone,
            email,
            dateOfBirth,
            employeeCode,
            hospitalId,
            departmentIds,
            staffRole: "Administrator"
        });
        this.#accessLevel = accessLevel;
    }

    get accessLevel() {
        return this.#accessLevel;
    }

    toJSON() {
        return {
            ...super.toJSON(),
            accessLevel: this.#accessLevel
        };
    }

    static fromJSON(data) {
        return new Administrator(data);
    }
}
