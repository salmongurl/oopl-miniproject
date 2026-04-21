import { assertPercentage, assertPositiveNumber, assertRequired } from "../utils/validators.js";

export class Insurance {
    #id;
    #patientId;
    #provider;
    #policyNumber;
    #coveragePercent;
    #copay;
    #active;

    constructor({
        id,
        patientId,
        provider,
        policyNumber,
        coveragePercent = 0,
        copay = 0,
        active = true
    }) {
        assertRequired(id, "Insurance ID");
        assertRequired(patientId, "Patient ID");
        assertRequired(provider, "Insurance provider");
        assertRequired(policyNumber, "Policy number");
        assertPercentage(coveragePercent, "Coverage percent");
        if (Number(copay) < 0) {
            throw new Error("Copay cannot be negative.");
        }

        this.#id = id;
        this.#patientId = patientId;
        this.#provider = provider;
        this.#policyNumber = policyNumber;
        this.#coveragePercent = Number(coveragePercent);
        this.#copay = Number(copay);
        this.#active = Boolean(active);
    }

    get id() {
        return this.#id;
    }

    get patientId() {
        return this.#patientId;
    }

    get active() {
        return this.#active;
    }

    calculateCoverage(totalAmount) {
        assertPositiveNumber(totalAmount, "Total amount");
        if (!this.#active) {
            return { insuranceAmount: 0, patientAmount: totalAmount };
        }
        const insuranceAmount = Number(((totalAmount * this.#coveragePercent) / 100).toFixed(2));
        const patientAmount = Number((Math.max(totalAmount - insuranceAmount, 0) + this.#copay).toFixed(2));
        return { insuranceAmount, patientAmount };
    }

    toJSON() {
        return {
            id: this.#id,
            patientId: this.#patientId,
            provider: this.#provider,
            policyNumber: this.#policyNumber,
            coveragePercent: this.#coveragePercent,
            copay: this.#copay,
            active: this.#active
        };
    }

    static fromJSON(data) {
        return new Insurance(data);
    }
}
