import { formatCurrency } from "../utils/helpers.js";

export class InventoryUI {
    constructor(context) {
        this.context = context;
    }

    init() {
        this.bindMedicineForm();
        this.bindStockForm();
        this.bindPrescriptionForm();
        this.bindPrescriptionTableActions();
        this.refresh();
    }

    get hospitalId() {
        return this.context.selectedHospitalId;
    }

    bindMedicineForm() {
        const form = document.getElementById("medicineForm");
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            try {
                const formData = new FormData(form);
                this.context.inventoryManager.createMedicine({
                    name: formData.get("name"),
                    genericName: formData.get("genericName"),
                    strength: formData.get("strength"),
                    price: Number(formData.get("price")),
                    batchNumber: formData.get("batchNumber"),
                    expiryDate: formData.get("expiryDate")
                });
                form.reset();
                this.context.setMessage("Medicine added to catalog.", "success");
                this.context.refreshAll();
            } catch (error) {
                this.context.setMessage(error.message, "error");
            }
        });
    }

    bindStockForm() {
        const form = document.getElementById("stockForm");
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            if (!this.hospitalId) {
                this.context.setMessage("Select a hospital first.", "warning");
                return;
            }

            try {
                const formData = new FormData(form);
                this.context.inventoryManager.upsertStock({
                    hospitalId: this.hospitalId,
                    departmentId: formData.get("departmentId"),
                    medicineId: formData.get("medicineId"),
                    quantity: Number(formData.get("quantity")),
                    reorderLevel: Number(formData.get("reorderLevel"))
                });
                form.reset();
                this.context.setMessage("Inventory updated.", "success");
                this.context.refreshAll();
            } catch (error) {
                this.context.setMessage(error.message, "error");
            }
        });
    }

    bindPrescriptionForm() {
        const form = document.getElementById("prescriptionForm");
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            if (!this.hospitalId) {
                this.context.setMessage("Select a hospital first.", "warning");
                return;
            }

            try {
                const formData = new FormData(form);
                const appointmentId = formData.get("appointmentId");
                const appointment = this.context.persistence.findById("appointments", appointmentId);
                if (!appointment) {
                    throw new Error("Appointment not found.");
                }

                this.context.inventoryManager.createPrescription({
                    hospitalId: appointment.hospitalId,
                    departmentId: appointment.departmentId,
                    appointmentId: appointment.id,
                    patientId: appointment.patientId,
                    doctorId: appointment.doctorId,
                    items: [{
                        medicineId: formData.get("medicineId"),
                        quantity: Number(formData.get("quantity")),
                        durationDays: Number(formData.get("durationDays"))
                    }]
                });

                form.reset();
                this.context.setMessage("Prescription created.", "success");
                this.context.refreshAll();
            } catch (error) {
                this.context.setMessage(error.message, "error");
            }
        });
    }

    bindPrescriptionTableActions() {
        const tbody = document.getElementById("prescriptionTableBody");
        tbody.addEventListener("click", (event) => {
            const button = event.target.closest("button[data-dispense-id]");
            if (!button) {
                return;
            }

            try {
                this.context.inventoryManager.dispensePrescription(button.dataset.dispenseId);
                this.context.setMessage("Prescription dispensed and inventory updated.", "success");
                this.context.refreshAll();
            } catch (error) {
                this.context.setMessage(error.message, "error");
            }
        });
    }

    refresh() {
        this.renderSelects();
        this.renderStockTable();
        this.renderPrescriptionTable();
        this.renderLowStockAlerts();
    }

    renderSelects() {
        const departmentSelect = document.getElementById("stockDepartmentId");
        const stockMedicineSelect = document.getElementById("stockMedicineId");
        const prescriptionAppointmentSelect = document.getElementById("prescriptionAppointmentId");
        const prescriptionMedicineSelect = document.getElementById("prescriptionMedicineId");

        const departments = this.hospitalId ? this.context.hospitalManager.listDepartments(this.hospitalId) : [];
        const medicines = this.context.inventoryManager.listMedicines();
        const appointments = this.hospitalId ? this.context.appointmentManager.listAppointments({ hospitalId: this.hospitalId }) : [];

        departmentSelect.innerHTML = "";
        for (const department of departments) {
            const option = document.createElement("option");
            option.value = department.id;
            option.textContent = department.name;
            departmentSelect.appendChild(option);
        }

        stockMedicineSelect.innerHTML = "";
        prescriptionMedicineSelect.innerHTML = "";
        for (const medicine of medicines) {
            const item = medicine.toJSON();
            const optionA = document.createElement("option");
            optionA.value = item.id;
            optionA.textContent = `${item.name} (${item.strength})`;
            stockMedicineSelect.appendChild(optionA);

            const optionB = document.createElement("option");
            optionB.value = item.id;
            optionB.textContent = `${item.name} (${item.strength})`;
            prescriptionMedicineSelect.appendChild(optionB);
        }

        prescriptionAppointmentSelect.innerHTML = "";
        for (const appointment of appointments) {
            const item = appointment.toJSON();
            const option = document.createElement("option");
            option.value = item.id;
            option.textContent = `${item.id} (${item.type})`;
            prescriptionAppointmentSelect.appendChild(option);
        }
    }

    renderStockTable() {
        const tbody = document.getElementById("stockTableBody");
        tbody.innerHTML = "";

        if (!this.hospitalId) {
            tbody.innerHTML = "<tr><td colspan='7' class='muted'>Select a hospital first.</td></tr>";
            return;
        }

        const inventories = this.context.persistence.getCollection("inventories")
            .filter((inventory) => inventory.hospitalId === this.hospitalId);
        const medicines = this.context.inventoryManager.listMedicines().map((medicine) => medicine.toJSON());
        const medicineMap = new Map(medicines.map((medicine) => [medicine.id, medicine]));
        const departmentMap = new Map(this.context.hospitalManager.listDepartments(this.hospitalId).map((department) => [department.id, department.name]));

        let rows = 0;
        for (const inventory of inventories) {
            for (const stock of inventory.stockItems) {
                rows += 1;
                const medicine = medicineMap.get(stock.medicineId);
                const row = document.createElement("tr");
                row.innerHTML = `
                    <td>${inventory.id}</td>
                    <td>${departmentMap.get(inventory.departmentId) || "-"}</td>
                    <td>${medicine?.name || stock.medicineId}</td>
                    <td>${medicine?.strength || "-"}</td>
                    <td>${stock.quantity}</td>
                    <td>${stock.reorderLevel}</td>
                    <td>${medicine ? formatCurrency(medicine.price) : "-"}</td>
                `;
                tbody.appendChild(row);
            }
        }

        if (rows === 0) {
            tbody.innerHTML = "<tr><td colspan='7' class='muted'>No stock entries yet.</td></tr>";
        }
    }

    renderPrescriptionTable() {
        const tbody = document.getElementById("prescriptionTableBody");
        tbody.innerHTML = "";

        if (!this.hospitalId) {
            tbody.innerHTML = "<tr><td colspan='7' class='muted'>Select a hospital first.</td></tr>";
            return;
        }

        const prescriptions = this.context.inventoryManager.listPrescriptions(this.hospitalId);
        const patientMap = new Map(
            this.context.patientDoctorManager
                .listPatients(this.hospitalId)
                .map((patient) => {
                    const item = patient.toJSON();
                    return [item.id, `${item.firstName} ${item.lastName}`];
                })
        );
        const medicines = this.context.inventoryManager.listMedicines().map((medicine) => medicine.toJSON());
        const medicineMap = new Map(medicines.map((medicine) => [medicine.id, medicine.name]));

        for (const prescription of prescriptions) {
            const item = prescription.toJSON();
            const details = (item.items || []).map((entry) => `${medicineMap.get(entry.medicineId) || entry.medicineId} x ${entry.quantity}`);
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${item.id}</td>
                <td>${item.appointmentId || "-"}</td>
                <td>${patientMap.get(item.patientId) || "-"}</td>
                <td>${details.join(", ") || "-"}</td>
                <td>${item.status}</td>
                <td>${item.createdAt.slice(0, 10)}</td>
                <td>
                    <button data-dispense-id="${item.id}" ${item.status !== "prescribed" ? "disabled" : ""}>Dispense</button>
                </td>
            `;
            tbody.appendChild(row);
        }

        if (prescriptions.length === 0) {
            tbody.innerHTML = "<tr><td colspan='7' class='muted'>No prescriptions created.</td></tr>";
        }
    }

    renderLowStockAlerts() {
        const container = document.getElementById("lowStockAlerts");
        container.innerHTML = "";

        if (!this.hospitalId) {
            container.innerHTML = "<p class='muted'>Select a hospital first.</p>";
            return;
        }

        const alerts = this.context.inventoryManager.getLowStockAlerts(this.hospitalId);
        const medicineMap = new Map(
            this.context.inventoryManager
                .listMedicines()
                .map((medicine) => {
                    const item = medicine.toJSON();
                    return [item.id, item.name];
                })
        );
        const departmentMap = new Map(this.context.hospitalManager.listDepartments(this.hospitalId).map((department) => [department.id, department.name]));

        if (alerts.length === 0) {
            container.innerHTML = "<p class='muted'>No low stock alerts.</p>";
            return;
        }

        const list = document.createElement("ul");
        for (const alert of alerts) {
            const item = document.createElement("li");
            item.textContent = `${medicineMap.get(alert.medicineId) || alert.medicineId} in ${departmentMap.get(alert.departmentId) || "Unknown dept"}: ${alert.quantity} left (reorder ${alert.reorderLevel})`;
            list.appendChild(item);
        }
        container.appendChild(list);
    }
}
