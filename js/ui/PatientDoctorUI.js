export class PatientDoctorUI {
    constructor(context) {
        this.context = context;
    }

    init() {
        this.bindDoctorForm();
        this.bindPatientForm();
        this.bindAssignmentForm();
        this.refresh();
    }

    get hospitalId() {
        return this.context.selectedHospitalId;
    }

    bindDoctorForm() {
        const form = document.getElementById("doctorForm");
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            if (!this.hospitalId) {
                this.context.setMessage("Select a hospital first.", "warning");
                return;
            }

            try {
                const formData = new FormData(form);
                const departmentId = formData.get("departmentId");
                const doctor = this.context.patientDoctorManager.createDoctor({
                    firstName: formData.get("firstName"),
                    lastName: formData.get("lastName"),
                    phone: formData.get("phone"),
                    email: formData.get("email"),
                    dateOfBirth: formData.get("dateOfBirth"),
                    specialization: formData.get("specialization"),
                    licenseNumber: formData.get("licenseNumber"),
                    hospitalId: this.hospitalId,
                    departmentIds: departmentId ? [departmentId] : []
                });

                if (departmentId) {
                    this.context.hospitalManager.assignDoctorToDepartment({
                        doctorId: doctor.id,
                        departmentId
                    });
                }

                form.reset();
                this.context.setMessage("Doctor registered.", "success");
                this.context.refreshAll();
            } catch (error) {
                this.context.setMessage(error.message, "error");
            }
        });
    }

    bindPatientForm() {
        const form = document.getElementById("patientForm");
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            if (!this.hospitalId) {
                this.context.setMessage("Select a hospital first.", "warning");
                return;
            }

            try {
                const formData = new FormData(form);
                const patient = this.context.patientDoctorManager.createPatient({
                    firstName: formData.get("firstName"),
                    lastName: formData.get("lastName"),
                    phone: formData.get("phone"),
                    email: formData.get("email"),
                    dateOfBirth: formData.get("dateOfBirth"),
                    hospitalId: this.hospitalId,
                    departmentId: formData.get("departmentId")
                });

                const assignedDoctorId = formData.get("assignedDoctorId");
                if (assignedDoctorId) {
                    this.context.patientDoctorManager.assignPatientToDoctor({
                        patientId: patient.id,
                        doctorId: assignedDoctorId
                    });
                }

                if (formData.get("provider") && formData.get("policyNumber")) {
                    this.context.patientDoctorManager.createInsurancePolicy({
                        patientId: patient.id,
                        provider: formData.get("provider"),
                        policyNumber: formData.get("policyNumber"),
                        coveragePercent: Number(formData.get("coveragePercent") || 0),
                        copay: Number(formData.get("copay") || 0),
                        active: true
                    });
                }

                form.reset();
                this.context.setMessage("Patient registered.", "success");
                this.context.refreshAll();
            } catch (error) {
                this.context.setMessage(error.message, "error");
            }
        });
    }

    bindAssignmentForm() {
        const form = document.getElementById("assignmentForm");
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            try {
                const formData = new FormData(form);
                this.context.patientDoctorManager.assignPatientToDoctor({
                    patientId: formData.get("patientId"),
                    doctorId: formData.get("doctorId")
                });
                this.context.setMessage("Patient assigned to doctor.", "success");
                this.context.refreshAll();
            } catch (error) {
                this.context.setMessage(error.message, "error");
            }
        });
    }

    refresh() {
        this.renderDepartmentSelects();
        this.renderDoctorSelects();
        this.renderPatientSelects();
        this.renderDoctorsTable();
        this.renderPatientsTable();
    }

    renderDepartmentSelects() {
        const departmentSelectIds = ["doctorDepartmentId", "patientDepartmentId"];
        const departments = this.hospitalId ? this.context.hospitalManager.listDepartments(this.hospitalId) : [];

        for (const selectId of departmentSelectIds) {
            const select = document.getElementById(selectId);
            select.innerHTML = "";
            for (const department of departments) {
                const option = document.createElement("option");
                option.value = department.id;
                option.textContent = department.name;
                select.appendChild(option);
            }
        }
    }

    renderDoctorSelects() {
        const doctorSelectIds = ["patientAssignedDoctorId", "assignmentDoctorId"];
        const doctors = this.hospitalId ? this.context.patientDoctorManager.listDoctors(this.hospitalId) : [];

        for (const selectId of doctorSelectIds) {
            const select = document.getElementById(selectId);
            select.innerHTML = "";

            const optional = document.createElement("option");
            optional.value = "";
            optional.textContent = "Select doctor";
            select.appendChild(optional);

            for (const doctor of doctors) {
                const details = doctor.toJSON();
                const option = document.createElement("option");
                option.value = details.id;
                option.textContent = `Dr. ${details.firstName} ${details.lastName} - ${details.specialization}`;
                select.appendChild(option);
            }
        }
    }

    renderPatientSelects() {
        const selectIds = ["assignmentPatientId"];
        const patients = this.hospitalId ? this.context.patientDoctorManager.listPatients(this.hospitalId) : [];

        for (const selectId of selectIds) {
            const select = document.getElementById(selectId);
            select.innerHTML = "";

            for (const patient of patients) {
                const details = patient.toJSON();
                const option = document.createElement("option");
                option.value = details.id;
                option.textContent = `${details.firstName} ${details.lastName} (${details.medicalRecordNumber})`;
                select.appendChild(option);
            }
        }
    }

    renderDoctorsTable() {
        const tbody = document.getElementById("doctorTableBody");
        tbody.innerHTML = "";

        if (!this.hospitalId) {
            tbody.innerHTML = "<tr><td colspan='5' class='muted'>Select a hospital first.</td></tr>";
            return;
        }

        const doctors = this.context.patientDoctorManager.listDoctors(this.hospitalId);
        const departmentMap = new Map(this.context.hospitalManager.listDepartments(this.hospitalId).map((dept) => [dept.id, dept.name]));

        for (const doctor of doctors) {
            const row = document.createElement("tr");
            const details = doctor.toJSON();
            const departmentNames = (details.departmentIds || []).map((id) => departmentMap.get(id)).filter(Boolean);
            row.innerHTML = `
                <td>${details.id}</td>
                <td>Dr. ${details.firstName} ${details.lastName}</td>
                <td>${details.specialization}</td>
                <td>${departmentNames.join(", ") || "-"}</td>
                <td>${details.phone || "-"}</td>
            `;
            tbody.appendChild(row);
        }

        if (doctors.length === 0) {
            tbody.innerHTML = "<tr><td colspan='5' class='muted'>No doctors registered yet.</td></tr>";
        }
    }

    renderPatientsTable() {
        const tbody = document.getElementById("patientTableBody");
        tbody.innerHTML = "";

        if (!this.hospitalId) {
            tbody.innerHTML = "<tr><td colspan='6' class='muted'>Select a hospital first.</td></tr>";
            return;
        }

        const patients = this.context.patientDoctorManager.listPatients(this.hospitalId);
        const doctors = this.context.patientDoctorManager.listDoctors(this.hospitalId).map((doctor) => doctor.toJSON());
        const doctorMap = new Map(doctors.map((doctor) => [doctor.id, `Dr. ${doctor.firstName} ${doctor.lastName}`]));

        for (const patient of patients) {
            const details = patient.toJSON();
            const assignedDoctor = details.assignedDoctorIds?.[0]
                ? doctorMap.get(details.assignedDoctorIds[0])
                : "-";

            const insurance = this.context.patientDoctorManager.getInsuranceByPatient(details.id);
            const insuranceLabel = insurance ? "Insured" : "Self-pay";

            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${details.id}</td>
                <td>${details.firstName} ${details.lastName}</td>
                <td>${details.medicalRecordNumber}</td>
                <td>${assignedDoctor || "-"}</td>
                <td>${insuranceLabel}</td>
                <td>${details.phone || "-"}</td>
            `;
            tbody.appendChild(row);
        }

        if (patients.length === 0) {
            tbody.innerHTML = "<tr><td colspan='6' class='muted'>No patients registered yet.</td></tr>";
        }
    }
}
