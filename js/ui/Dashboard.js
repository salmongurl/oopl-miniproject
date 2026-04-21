import { DEFAULT_DEPARTMENTS } from "../utils/constants.js";
import { downloadJson } from "../utils/helpers.js";

export class Dashboard {
    constructor(context) {
        this.context = context;
        this.tabButtons = Array.from(document.querySelectorAll("[data-tab-target]"));
        this.tabPanels = Array.from(document.querySelectorAll("[data-tab-panel]"));
    }

    init() {
        this.bindTabs();
        this.bindHospitalControls();
        this.refresh();
    }

    bindTabs() {
        this.tabButtons.forEach((button) => {
            button.addEventListener("click", () => {
                const target = button.dataset.tabTarget;
                this.activateTab(target);
            });
        });

        if (this.tabButtons.length > 0) {
            this.activateTab(this.tabButtons[0].dataset.tabTarget);
        }
    }

    activateTab(targetName) {
        this.tabButtons.forEach((button) => {
            button.classList.toggle("active", button.dataset.tabTarget === targetName);
        });

        this.tabPanels.forEach((panel) => {
            panel.hidden = panel.dataset.tabPanel !== targetName;
        });
    }

    bindHospitalControls() {
        const hospitalForm = document.getElementById("hospitalForm");
        const activeHospitalSelect = document.getElementById("activeHospitalSelect");
        const exportButton = document.getElementById("exportDataBtn");
        const importInput = document.getElementById("importDataInput");
        const resetButton = document.getElementById("resetDataBtn");

        hospitalForm.addEventListener("submit", (event) => {
            event.preventDefault();
            try {
                const formData = new FormData(hospitalForm);
                const hospital = this.context.hospitalManager.createHospital({
                    name: formData.get("name"),
                    address: formData.get("address"),
                    contactNumber: formData.get("contactNumber")
                });

                for (const name of DEFAULT_DEPARTMENTS) {
                    this.context.hospitalManager.createDepartment({ name, hospitalId: hospital.id });
                }

                this.context.selectedHospitalId = hospital.id;
                hospitalForm.reset();
                this.context.setMessage("Hospital created successfully.", "success");
                this.context.refreshAll();
            } catch (error) {
                this.context.setMessage(error.message, "error");
            }
        });

        activeHospitalSelect.addEventListener("change", (event) => {
            this.context.selectedHospitalId = event.target.value || null;
            this.context.refreshAll();
        });

        exportButton.addEventListener("click", () => {
            const snapshot = this.context.persistence.exportData();
            downloadJson("hospital-management-export.json", snapshot);
            this.context.setMessage("Data exported successfully.", "success");
        });

        importInput.addEventListener("change", async (event) => {
            const [file] = event.target.files;
            if (!file) {
                return;
            }
            try {
                const text = await file.text();
                const data = JSON.parse(text);
                this.context.persistence.importData(data);
                this.context.selectedHospitalId = null;
                this.context.setMessage("Data imported successfully.", "success");
                this.context.refreshAll();
            } catch (error) {
                this.context.setMessage(`Import failed: ${error.message}`, "error");
            } finally {
                importInput.value = "";
            }
        });

        resetButton.addEventListener("click", () => {
            const confirmation = window.confirm("This will wipe all data. Continue?");
            if (!confirmation) {
                return;
            }
            this.context.persistence.clearAll();
            this.context.selectedHospitalId = null;
            this.context.setMessage("All data reset.", "warning");
            this.context.refreshAll();
        });
    }

    refresh() {
        this.renderHospitalSelector();
        this.renderStats();
    }

    renderHospitalSelector() {
        const select = document.getElementById("activeHospitalSelect");
        const hospitals = this.context.hospitalManager.listHospitals();

        select.innerHTML = "";
        const defaultOption = document.createElement("option");
        defaultOption.value = "";
        defaultOption.textContent = "Select hospital";
        select.appendChild(defaultOption);

        for (const hospital of hospitals) {
            const option = document.createElement("option");
            option.value = hospital.id;
            option.textContent = hospital.name;
            select.appendChild(option);
        }

        if (!this.context.selectedHospitalId && hospitals.length > 0) {
            this.context.selectedHospitalId = hospitals[0].id;
        }

        select.value = this.context.selectedHospitalId ?? "";
    }

    renderStats() {
        const hospitalId = this.context.selectedHospitalId;
        const statsContainer = document.getElementById("dashboardStats");

        if (!hospitalId) {
            statsContainer.innerHTML = "<p class='muted'>Create or select a hospital to view dashboard analytics.</p>";
            return;
        }

        const patients = this.context.patientDoctorManager.listPatients(hospitalId);
        const doctors = this.context.patientDoctorManager.listDoctors(hospitalId);
        const appointments = this.context.appointmentManager.listAppointments({ hospitalId });
        const emergencies = this.context.emergencyQueueManager.listQueue(hospitalId)
            .filter((item) => item.queueStatus !== "discharged");
        const invoices = this.context.billingManager.listInvoices(hospitalId);
        const lowStock = this.context.inventoryManager.getLowStockAlerts(hospitalId);

        statsContainer.innerHTML = `
            <article class="stat-card">
                <h3>Total Patients</h3>
                <p>${patients.length}</p>
            </article>
            <article class="stat-card">
                <h3>Total Doctors</h3>
                <p>${doctors.length}</p>
            </article>
            <article class="stat-card">
                <h3>Active Appointments</h3>
                <p>${appointments.filter((item) => item.status === "booked").length}</p>
            </article>
            <article class="stat-card alert">
                <h3>Emergency Queue</h3>
                <p>${emergencies.length}</p>
            </article>
            <article class="stat-card">
                <h3>Pending Invoices</h3>
                <p>${invoices.filter((item) => item.status !== "paid").length}</p>
            </article>
            <article class="stat-card warn">
                <h3>Low Stock Alerts</h3>
                <p>${lowStock.length}</p>
            </article>
        `;
    }
}
