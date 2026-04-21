import { Insurance } from "../entities/Insurance.js";
import { Invoice } from "../entities/Invoice.js";
import { INVOICE_STATUS, SERVICE_CATALOG } from "../utils/constants.js";
import { generateId } from "../utils/helpers.js";

export class BillingManager {
    constructor(persistence) {
        this.persistence = persistence;
    }

    generateInvoiceForAppointment({ appointmentId, additionalLineItems = [] }) {
        const existingInvoice = this.persistence.getCollection("invoices")
            .find((invoice) => invoice.appointmentId === appointmentId);
        if (existingInvoice) {
            return Invoice.fromJSON(existingInvoice);
        }

        const appointment = this.persistence.findById("appointments", appointmentId);
        if (!appointment) {
            throw new Error("Appointment not found.");
        }

        const lineItems = [
            {
                description: appointment.type === "emergency" ? "Emergency care" : "Consultation",
                amount: appointment.type === "emergency" ? SERVICE_CATALOG.EMERGENCY : SERVICE_CATALOG.CONSULTATION
            }
        ];

        for (const item of additionalLineItems) {
            lineItems.push({ description: item.description, amount: Number(item.amount) || 0 });
        }

        const appointmentPrescriptions = this.persistence
            .getCollection("prescriptions")
            .filter((prescription) => prescription.appointmentId === appointmentId);

        const medicines = this.persistence.getCollection("medicines");
        for (const prescription of appointmentPrescriptions) {
            for (const item of prescription.items ?? []) {
                const medicine = medicines.find((med) => med.id === item.medicineId);
                if (!medicine) {
                    continue;
                }
                lineItems.push({
                    description: `Medicine: ${medicine.name} x ${item.quantity}`,
                    amount: Number(medicine.price) * Number(item.quantity)
                });
            }
        }

        const totalAmount = lineItems.reduce((sum, item) => sum + Number(item.amount || 0), 0);

        const insuranceRecord = this.persistence
            .getCollection("insurancePolicies")
            .find((policy) => policy.patientId === appointment.patientId && policy.active);

        let insuranceAmount = 0;
        let patientAmount = totalAmount;

        if (insuranceRecord) {
            const insurance = Insurance.fromJSON(insuranceRecord);
            const split = insurance.calculateCoverage(totalAmount);
            insuranceAmount = split.insuranceAmount;
            patientAmount = split.patientAmount;
        }

        const invoice = new Invoice({
            id: generateId("inv"),
            hospitalId: appointment.hospitalId,
            patientId: appointment.patientId,
            appointmentId,
            lineItems,
            insuranceAmount,
            patientAmount,
            status: INVOICE_STATUS.PENDING,
            payments: []
        });

        this.persistence.add("invoices", invoice.toJSON());
        return invoice;
    }

    recordPayment({ invoiceId, amount, method }) {
        const record = this.persistence.findById("invoices", invoiceId);
        if (!record) {
            throw new Error("Invoice not found.");
        }
        const invoice = Invoice.fromJSON(record);
        invoice.addPayment({ amount, method });
        this.persistence.upsert("invoices", invoice.toJSON());
        return invoice;
    }

    markOverdue(invoiceId) {
        const record = this.persistence.findById("invoices", invoiceId);
        if (!record) {
            throw new Error("Invoice not found.");
        }
        const invoice = Invoice.fromJSON(record);
        const next = invoice.toJSON();
        next.status = INVOICE_STATUS.OVERDUE;
        this.persistence.upsert("invoices", next);
        return Invoice.fromJSON(next);
    }

    listInvoices(hospitalId = null) {
        const invoices = this.persistence.getCollection("invoices");
        const filtered = hospitalId ? invoices.filter((item) => item.hospitalId === hospitalId) : invoices;
        return filtered.map((record) => Invoice.fromJSON(record));
    }
}
