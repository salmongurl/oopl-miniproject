import { Person } from "./Person.js";

export class Patient extends Person {
    #medicalRecordNumber;
    #insurancePolicyId;
    #assignedDoctorIds;
    #hospitalId;
    #departmentId;
    #allergies;

    constructor({
        id,
        firstName,
        lastName,
        phone,
        email,
        dateOfBirth,
        medicalRecordNumber,
        insurancePolicyId,
        assignedDoctorIds = [],
        hospitalId,
        departmentId,
        allergies = []
    }) {
        super({ id, firstName, lastName, phone, email, dateOfBirth });
        this.#medicalRecordNumber = medicalRecordNumber;
        this.#insurancePolicyId = insurancePolicyId ?? "";
        this.#assignedDoctorIds = [...assignedDoctorIds];
        this.#hospitalId = hospitalId;
        this.#departmentId = departmentId;
        this.#allergies = Array.isArray(allergies) ? allergies : [];
    }

    getRoleLabel() {
        return "Patient";
    }

    get medicalRecordNumber() {
        return this.#medicalRecordNumber;
    }

    get insurancePolicyId() {
        return this.#insurancePolicyId;
    }

    set insurancePolicyId(value) {
        this.#insurancePolicyId = value ?? "";
    }

    get assignedDoctorIds() {
        return [...this.#assignedDoctorIds];
    }

    assignDoctor(doctorId) {
        if (!this.#assignedDoctorIds.includes(doctorId)) {
            this.#assignedDoctorIds.push(doctorId);
        }
    }

    unassignDoctor(doctorId) {
        this.#assignedDoctorIds = this.#assignedDoctorIds.filter((id) => id !== doctorId);
    }

    get hospitalId() {
        return this.#hospitalId;
    }

    set hospitalId(value) {
        this.#hospitalId = value;
    }

    get departmentId() {
        return this.#departmentId;
    }

    set departmentId(value) {
        this.#departmentId = value;
    }

    get allergies() {
        return [...this.#allergies];
    }

    toJSON() {
        return {
            ...this.getDetails(),
            medicalRecordNumber: this.#medicalRecordNumber,
            insurancePolicyId: this.#insurancePolicyId,
            assignedDoctorIds: [...this.#assignedDoctorIds],
            hospitalId: this.#hospitalId,
            departmentId: this.#departmentId,
            allergies: [...this.#allergies]
        };
    }

    static fromJSON(data) {
        return new Patient(data);
    }
}
