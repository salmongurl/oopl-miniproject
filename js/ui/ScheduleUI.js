export class ScheduleUI {
    constructor(context) {
        this.context = context;
    }

    init() {
        this.bindShiftForm();
        this.refresh();
    }

    get hospitalId() {
        return this.context.selectedHospitalId;
    }

    bindShiftForm() {
        const form = document.getElementById("shiftForm");
        form.addEventListener("submit", (event) => {
            event.preventDefault();
            if (!this.hospitalId) {
                this.context.setMessage("Select a hospital first.", "warning");
                return;
            }

            try {
                const formData = new FormData(form);
                this.context.scheduleManager.assignShift({
                    staffId: formData.get("doctorId"),
                    hospitalId: this.hospitalId,
                    departmentId: formData.get("departmentId"),
                    date: formData.get("date"),
                    startTime: formData.get("startTime"),
                    endTime: formData.get("endTime"),
                    shiftType: formData.get("shiftType")
                });
                form.reset();
                this.context.setMessage("Shift assigned.", "success");
                this.context.refreshAll();
            } catch (error) {
                this.context.setMessage(error.message, "error");
            }
        });
    }

    refresh() {
        this.renderSelects();
        this.renderShiftTable();
    }

    renderSelects() {
        const doctorSelect = document.getElementById("shiftDoctorId");
        const departmentSelect = document.getElementById("shiftDepartmentId");

        const doctors = this.hospitalId ? this.context.patientDoctorManager.listDoctors(this.hospitalId) : [];
        const departments = this.hospitalId ? this.context.hospitalManager.listDepartments(this.hospitalId) : [];

        doctorSelect.innerHTML = "";
        for (const doctor of doctors) {
            const item = doctor.toJSON();
            const option = document.createElement("option");
            option.value = item.id;
            option.textContent = `Dr. ${item.firstName} ${item.lastName}`;
            doctorSelect.appendChild(option);
        }

        departmentSelect.innerHTML = "";
        for (const department of departments) {
            const option = document.createElement("option");
            option.value = department.id;
            option.textContent = department.name;
            departmentSelect.appendChild(option);
        }
    }

    renderShiftTable() {
        const tbody = document.getElementById("shiftTableBody");
        tbody.innerHTML = "";

        if (!this.hospitalId) {
            tbody.innerHTML = "<tr><td colspan='7' class='muted'>Select a hospital first.</td></tr>";
            return;
        }

        const shifts = this.context.scheduleManager.listShifts({ hospitalId: this.hospitalId });
        const doctors = this.context.patientDoctorManager.listDoctors(this.hospitalId).map((doctor) => doctor.toJSON());
        const departments = this.context.hospitalManager.listDepartments(this.hospitalId);

        const doctorMap = new Map(doctors.map((doctor) => [doctor.id, `Dr. ${doctor.firstName} ${doctor.lastName}`]));
        const departmentMap = new Map(departments.map((department) => [department.id, department.name]));

        for (const shift of shifts) {
            const item = shift.toJSON();
            const row = document.createElement("tr");
            row.innerHTML = `
                <td>${item.id}</td>
                <td>${doctorMap.get(item.staffId) || item.staffId}</td>
                <td>${departmentMap.get(item.departmentId) || item.departmentId}</td>
                <td>${item.date}</td>
                <td>${item.startTime}</td>
                <td>${item.endTime}</td>
                <td>${item.shiftType}</td>
            `;
            tbody.appendChild(row);
        }

        if (shifts.length === 0) {
            tbody.innerHTML = "<tr><td colspan='7' class='muted'>No shifts assigned.</td></tr>";
        }
    }
}
