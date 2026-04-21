import { Staff } from "./Staff.js";

export class Doctor extends Staff {
    #specialization;
    #licenseNumber;
    #maxDailyAppointments;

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
        specialization,
        licenseNumber,
        maxDailyAppointments = 20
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
            staffRole: "Doctor"
        });
        this.#specialization = specialization;
        this.#licenseNumber = licenseNumber;
        this.#maxDailyAppointments = Number(maxDailyAppointments) || 20;
    }

    get specialization() {
        return this.#specialization;
    }

    set specialization(value) {
        this.#specialization = value;
    }

    get licenseNumber() {
        return this.#licenseNumber;
    }

    canAcceptAppointment(currentCount) {
        return Number(currentCount) < this.#maxDailyAppointments;
    }

    toJSON() {
        return {
            ...super.toJSON(),
            specialization: this.#specialization,
            licenseNumber: this.#licenseNumber,
            maxDailyAppointments: this.#maxDailyAppointments
        };
    }

    static fromJSON(data) {
        return new Doctor(data);
    }
}
