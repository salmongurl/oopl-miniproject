import { APPOINTMENT_STATUS } from "../utils/constants.js";
import { formatDateTime } from "../utils/helpers.js";

export class AppointmentUI {
    constructor(context) {
        this.context = context;
    }

    init() {
        this.bindAppointmentForm();
        this.bindTableActions();
        this.refresh();
    }

    get hospitalId() {
        return this.context.selectedHospitalId;
    }

    bindAppointmentForm() {
        const form = document.getElementById("appointmentForm");
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            if (!this.hospitalId) {
                this.context.setMessage("Select a hospital first.", "warning");
                return;
            }

            try {
                const formData = new FormData(form);
                this.context.appointmentManager.scheduleAppointment({
                    hospitalId: this.hospitalId,
                    departmentId: formData.get("departmentId"),
                    patientId: formData.get("patientId"),
                    doctorId: formData.get("doctorId"),
                    date: formData.get("date"),
                    startTime: formData.get("startTime"),
                    endTime: formData.get("endTime"),
                    notes: formData.get("notes")
                });

                form.reset();
                this.context.setMessage("Appointment booked successfully.", "success");
                this.context.refreshAll();
            } catch (error) {
                this.context.setMessage(error.message, "error");
            }
        });
    }

    bindTableActions() {
        const tableBody = document.getElementById("appointmentTableBody");
        tableBody.addEventListener("click", (event) => {
            const button = event.target.closest("button[data-action]");
            if (!button) {
                return;
            }

            const { id: appointmentId, action } = button.dataset;
            try {
                if (action === "cancel") {
                    this.context.appointmentManager.cancelAppointment(appointmentId);
                    this.context.setMessage("Appointment cancelled.", "warning");
                }
                if (action === "complete") {
                    const appointment = this.context.appointmentManager.completeAppointment(appointmentId);
                    this.context.billingManager.generateInvoiceForAppointment({ appointmentId: appointment.id });
                    this.context.setMessage("Appointment completed and invoice generated.", "success");
                }
                this.context.refreshAll();
            } catch (error) {
                this.context.setMessage(error.message, "error");
            }
        });
    }

    refresh() {
        this.renderSelects();
        this.renderAppointmentsTable();
    }

    renderSelects() {
        const departmentSelect = document.getElementById("appointmentDepartmentId");
        const patientSelect = document.getElementById("appointmentPatientId");
        const doctorSelect = document.getElementById("appointmentDoctorId");

        const departments = this.hospitalId ? this.context.hospitalManager.listDepartments(this.hospitalId) : [];
        const patients = this.hospitalId ? this.context.patientDoctorManager.listPatients(this.hospitalId) : [];
        const doctors = this.hospitalId ? this.context.patientDoctorManager.listDoctors(this.hospitalId) : [];

        departmentSelect.innerHTML = "";
        for (const department of departments) {
            const option = document.createElement("option");
            option.value = department.id;
            option.textContent = department.name;
            departmentSelect.appendChild(option);
        }

        patientSelect.innerHTML = "";
        for (const patient of patients) {
            const item = patient.toJSON();
            const option = document.createElement("option");
            option.value = item.id;
            option.textContent = `${item.firstName} ${item.lastName}`;
            patientSelect.appendChild(option);
        }

        doctorSelect.innerHTML = "";
        for (const doctor of doctors) {
            const item = doctor.toJSON();
            const option = document.createElement("option");
            option.value = item.id;
            option.textContent = `Dr. ${item.firstName} ${item.lastName}`;
            doctorSelect.appendChild(option);
        }
    }

    renderAppointmentsTable() {
        const tbody = document.getElementById("appointmentTableBody");
        tbody.innerHTML = "";

        if (!this.hospitalId) {
            tbody.innerHTML = "<tr><td colspan='8' class='muted'>Select a hospital first.</td></tr>";
            return;
        }

        const appointments = this.context.appointmentManager.listAppointments({ hospitalId: this.hospitalId });
        const patients = this.context.patientDoctorManager.listPatients(this.hospitalId).map((patient) => patient.toJSON());
        const doctors = this.context.patientDoctorManager.listDoctors(this.hospitalId).map((doctor) => doctor.toJSON());
        const departments = this.context.hospitalManager.listDepartments(this.hospitalId);

        const patientMap = new Map(patients.map((patient) => [patient.id, `${patient.firstName} ${patient.lastName}`]));
        const doctorMap = new Map(doctors.map((doctor) => [doctor.id, `Dr. ${doctor.firstName} ${doctor.lastName}`]));
        const departmentMap = new Map(departments.map((department) => [department.id, department.name]));

        for (const appointment of appointments) {
            const item = appointment.toJSON();
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${item.id}</td>
                <td>${patientMap.get(item.patientId) || "-"}</td>
                <td>${doctorMap.get(item.doctorId) || "-"}</td>
                <td>${departmentMap.get(item.departmentId) || "-"}</td>
                <td>${formatDateTime(item.startDateTime)}</td>
                <td><span class="status ${item.status}">${item.status}</span></td>
                <td>${item.type}</td>
                <td>
                    <button data-action="complete" data-id="${item.id}" ${item.status !== APPOINTMENT_STATUS.BOOKED ? "disabled" : ""}>Complete</button>
                    <button data-action="cancel" data-id="${item.id}" ${item.status !== APPOINTMENT_STATUS.BOOKED ? "disabled" : ""}>Cancel</button>
                </td>
            `;
            tbody.appendChild(row);
        }

        if (appointments.length === 0) {
            tbody.innerHTML = "<tr><td colspan='8' class='muted'>No appointments booked.</td></tr>";
        }
    }
}
