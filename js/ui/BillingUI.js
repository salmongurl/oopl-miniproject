import { formatCurrency, formatDateTime } from "../utils/helpers.js";

export class BillingUI {
    constructor(context) {
        this.context = context;
    }

    init() {
        this.bindGenerateInvoiceForm();
        this.bindPaymentForm();
        this.refresh();
    }

    get hospitalId() {
        return this.context.selectedHospitalId;
    }

    bindGenerateInvoiceForm() {
        const form = document.getElementById("invoiceGenerateForm");
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            try {
                const formData = new FormData(form);
                const description = formData.get("description");
                const amount = Number(formData.get("amount") || 0);

                const additionalLineItems = description
                    ? [{ description, amount }]
                    : [];

                const invoice = this.context.billingManager.generateInvoiceForAppointment({
                    appointmentId: formData.get("appointmentId"),
                    additionalLineItems
                });

                form.reset();
                this.context.setMessage(`Invoice ${invoice.id} generated successfully.`, "success");
                this.context.refreshAll();
            } catch (error) {
                this.context.setMessage(error.message, "error");
            }
        });
    }

    bindPaymentForm() {
        const form = document.getElementById("paymentForm");
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            try {
                const formData = new FormData(form);
                this.context.billingManager.recordPayment({
                    invoiceId: formData.get("invoiceId"),
                    amount: Number(formData.get("amount")),
                    method: formData.get("method")
                });
                form.reset();
                this.context.setMessage("Payment recorded successfully.", "success");
                this.context.refreshAll();
            } catch (error) {
                this.context.setMessage(error.message, "error");
            }
        });
    }

    refresh() {
        this.renderInvoiceFormSelects();
        this.renderInvoiceTable();
    }

    renderInvoiceFormSelects() {
        const appointmentSelect = document.getElementById("billingAppointmentId");
        const invoiceSelect = document.getElementById("paymentInvoiceId");

        if (!this.hospitalId) {
            appointmentSelect.innerHTML = "";
            invoiceSelect.innerHTML = "";
            return;
        }

        const appointments = this.context.appointmentManager.listAppointments({ hospitalId: this.hospitalId });
        const invoices = this.context.billingManager.listInvoices(this.hospitalId);
        const patients = this.context.patientDoctorManager.listPatients(this.hospitalId).map((patient) => patient.toJSON());
        const patientMap = new Map(patients.map((patient) => [patient.id, `${patient.firstName} ${patient.lastName}`]));

        appointmentSelect.innerHTML = "";
        for (const appointment of appointments) {
            const item = appointment.toJSON();
            const option = document.createElement("option");
            option.value = item.id;
            option.textContent = `${item.id} - ${patientMap.get(item.patientId) || "Unknown patient"}`;
            appointmentSelect.appendChild(option);
        }

        invoiceSelect.innerHTML = "";
        for (const invoice of invoices) {
            const item = invoice.toJSON();
            const option = document.createElement("option");
            option.value = item.id;
            option.textContent = `${item.id} - Due ${formatCurrency(invoice.balanceDue())}`;
            invoiceSelect.appendChild(option);
        }
    }

    renderInvoiceTable() {
        const tbody = document.getElementById("invoiceTableBody");
        tbody.innerHTML = "";

        if (!this.hospitalId) {
            tbody.innerHTML = "<tr><td colspan='9' class='muted'>Select a hospital first.</td></tr>";
            return;
        }

        const invoices = this.context.billingManager.listInvoices(this.hospitalId);
        const patients = this.context.patientDoctorManager.listPatients(this.hospitalId).map((patient) => patient.toJSON());
        const patientMap = new Map(patients.map((patient) => [patient.id, `${patient.firstName} ${patient.lastName}`]));

        for (const invoice of invoices) {
            const item = invoice.toJSON();
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${item.id}</td>
                <td>${patientMap.get(item.patientId) || "-"}</td>
                <td>${formatDateTime(item.createdAt)}</td>
                <td>${formatCurrency(invoice.totalAmount())}</td>
                <td>${formatCurrency(item.insuranceAmount)}</td>
                <td>${formatCurrency(item.patientAmount)}</td>
                <td>${formatCurrency(invoice.paidAmount())}</td>
                <td>${formatCurrency(invoice.balanceDue())}</td>
                <td><span class="status ${item.status}">${item.status}</span></td>
            `;
            tbody.appendChild(row);
        }

        if (invoices.length === 0) {
            tbody.innerHTML = "<tr><td colspan='9' class='muted'>No invoices yet.</td></tr>";
        }
    }
}
