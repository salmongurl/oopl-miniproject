import { INVOICE_STATUS } from "../utils/constants.js";
import { assertRequired } from "../utils/validators.js";

export class Invoice {
    #id;
    #hospitalId;
    #patientId;
    #appointmentId;
    #lineItems;
    #insuranceAmount;
    #patientAmount;
    #status;
    #payments;
    #createdAt;

    constructor({
        id,
        hospitalId,
        patientId,
        appointmentId,
        lineItems = [],
        insuranceAmount = 0,
        patientAmount = 0,
        status = INVOICE_STATUS.PENDING,
        payments = [],
        createdAt
    }) {
        assertRequired(id, "Invoice ID");
        assertRequired(hospitalId, "Hospital ID");
        assertRequired(patientId, "Patient ID");

        this.#id = id;
        this.#hospitalId = hospitalId;
        this.#patientId = patientId;
        this.#appointmentId = appointmentId ?? "";
        this.#lineItems = [...lineItems];
        this.#insuranceAmount = Number(insuranceAmount) || 0;
        this.#patientAmount = Number(patientAmount) || 0;
        this.#status = status;
        this.#payments = [...payments];
        this.#createdAt = createdAt ?? new Date().toISOString();
    }

    get id() {
        return this.#id;
    }

    get patientId() {
        return this.#patientId;
    }

    get status() {
        return this.#status;
    }

    get lineItems() {
        return [...this.#lineItems];
    }

    totalAmount() {
        return Number(this.#lineItems.reduce((sum, item) => sum + Number(item.amount || 0), 0).toFixed(2));
    }

    paidAmount() {
        return Number(this.#payments.reduce((sum, payment) => sum + Number(payment.amount || 0), 0).toFixed(2));
    }

    balanceDue() {
        return Number((this.#patientAmount - this.paidAmount()).toFixed(2));
    }

    addPayment({ amount, method = "cash", paidAt }) {
        const paymentAmount = Number(amount) || 0;
        if (paymentAmount <= 0) {
            throw new Error("Payment amount must be greater than zero.");
        }
        this.#payments.push({
            amount: paymentAmount,
            method,
            paidAt: paidAt ?? new Date().toISOString()
        });

        const due = this.balanceDue();
        if (due <= 0) {
            this.#status = INVOICE_STATUS.PAID;
        } else {
            this.#status = INVOICE_STATUS.PARTIALLY_PAID;
        }
    }

    toJSON() {
        return {
            id: this.#id,
            hospitalId: this.#hospitalId,
            patientId: this.#patientId,
            appointmentId: this.#appointmentId,
            lineItems: [...this.#lineItems],
            insuranceAmount: this.#insuranceAmount,
            patientAmount: this.#patientAmount,
            status: this.#status,
            payments: [...this.#payments],
            createdAt: this.#createdAt
        };
    }

    static fromJSON(data) {
        return new Invoice(data);
    }
}
