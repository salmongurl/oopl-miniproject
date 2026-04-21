import { EMERGENCY_TRIAGE } from "../utils/constants.js";
import { formatDateTime } from "../utils/helpers.js";

export class EmergencyUI {
    constructor(context) {
        this.context = context;
    }

    init() {
        this.bindEmergencyForm();
        this.bindQueueControls();
        this.refresh();
    }

    get hospitalId() {
        return this.context.selectedHospitalId;
    }

    bindEmergencyForm() {
        const form = document.getElementById("emergencyForm");
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            if (!this.hospitalId) {
                this.context.setMessage("Select a hospital first.", "warning");
                return;
            }

            try {
                const formData = new FormData(form);
                const emergencyCase = this.context.emergencyQueueManager.createEmergencyCase({
                    hospitalId: this.hospitalId,
                    departmentId: formData.get("departmentId"),
                    patientId: formData.get("patientId"),
                    triageLevel: formData.get("triageLevel"),
                    notes: formData.get("notes")
                });
                form.reset();
                this.context.setMessage(`Emergency case ${emergencyCase.id} added to queue.`, "success");
                this.context.refreshAll();
            } catch (error) {
                this.context.setMessage(error.message, "error");
            }
        });
    }

    bindQueueControls() {
        const dequeueButton = document.getElementById("dequeueEmergencyBtn");
        dequeueButton.addEventListener("click", () => {
            if (!this.hospitalId) {
                return;
            }
            const nextCase = this.context.emergencyQueueManager.dequeueNext(this.hospitalId);
            if (nextCase) {
                this.context.setMessage(`Emergency case ${nextCase.id} moved to in-treatment.`, "warning");
                this.context.refreshAll();
                return;
            }
            this.context.setMessage("No waiting emergency cases in queue.", "warning");
        });

        const tableBody = document.getElementById("emergencyQueueBody");
        tableBody.addEventListener("click", (event) => {
            const button = event.target.closest("button[data-discharge-id]");
            if (!button) {
                return;
            }
            try {
                this.context.emergencyQueueManager.dischargeCase(button.dataset.dischargeId);
                this.context.setMessage("Emergency case discharged.", "success");
                this.context.refreshAll();
            } catch (error) {
                this.context.setMessage(error.message, "error");
            }
        });
    }

    refresh() {
        this.renderSelects();
        this.renderQueueTable();
    }

    renderSelects() {
        const patientSelect = document.getElementById("emergencyPatientId");
        const departmentSelect = document.getElementById("emergencyDepartmentId");
        const triageSelect = document.getElementById("emergencyTriageLevel");

        const patients = this.hospitalId ? this.context.patientDoctorManager.listPatients(this.hospitalId) : [];
        const departments = this.hospitalId ? this.context.hospitalManager.listDepartments(this.hospitalId) : [];

        patientSelect.innerHTML = "";
        for (const patient of patients) {
            const item = patient.toJSON();
            const option = document.createElement("option");
            option.value = item.id;
            option.textContent = `${item.firstName} ${item.lastName}`;
            patientSelect.appendChild(option);
        }

        departmentSelect.innerHTML = "";
        for (const department of departments) {
            const option = document.createElement("option");
            option.value = department.id;
            option.textContent = department.name;
            departmentSelect.appendChild(option);
        }

        triageSelect.innerHTML = "";
        for (const triage of Object.values(EMERGENCY_TRIAGE)) {
            const option = document.createElement("option");
            option.value = triage;
            option.textContent = triage.toUpperCase();
            triageSelect.appendChild(option);
        }
    }

    renderQueueTable() {
        const tbody = document.getElementById("emergencyQueueBody");
        tbody.innerHTML = "";

        if (!this.hospitalId) {
            tbody.innerHTML = "<tr><td colspan='8' class='muted'>Select a hospital first.</td></tr>";
            return;
        }

        const queue = this.context.emergencyQueueManager.listQueue(this.hospitalId);
        const patientMap = new Map(
            this.context.patientDoctorManager
                .listPatients(this.hospitalId)
                .map((patient) => {
                    const item = patient.toJSON();
                    return [item.id, `${item.firstName} ${item.lastName}`];
                })
        );
        const doctorMap = new Map(
            this.context.patientDoctorManager
                .listDoctors(this.hospitalId)
                .map((doctor) => {
                    const item = doctor.toJSON();
                    return [item.id, `Dr. ${item.firstName} ${item.lastName}`];
                })
        );

        for (const emergencyCase of queue) {
            const item = emergencyCase.toJSON();
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${item.id}</td>
                <td>${patientMap.get(item.patientId) || "-"}</td>
                <td>${doctorMap.get(item.doctorId) || "-"}</td>
                <td><span class="triage ${item.triageLevel}">${item.triageLevel.toUpperCase()}</span></td>
                <td>${item.queueStatus}</td>
                <td>${formatDateTime(item.arrivalTime)}</td>
                <td>${item.notes || "-"}</td>
                <td>
                    <button data-discharge-id="${item.id}" ${item.queueStatus === "discharged" ? "disabled" : ""}>Discharge</button>
                </td>
            `;
            tbody.appendChild(row);
        }

        if (queue.length === 0) {
            tbody.innerHTML = "<tr><td colspan='8' class='muted'>Emergency queue is empty.</td></tr>";
        }
    }
}
