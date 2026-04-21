import { Hospital } from "../entities/Hospital.js";
import { Department } from "../entities/Department.js";
import { generateId } from "../utils/helpers.js";

export class HospitalManager {
    constructor(persistence) {
        this.persistence = persistence;
    }

    createHospital({ name, address, contactNumber }) {
        const hospital = new Hospital({
            id: generateId("hosp"),
            name,
            address,
            contactNumber,
            departmentIds: []
        });
        this.persistence.add("hospitals", hospital.toJSON());
        return hospital;
    }

    listHospitals() {
        return this.persistence.getCollection("hospitals").map((record) => Hospital.fromJSON(record));
    }

    createDepartment({ name, hospitalId }) {
        const department = new Department({
            id: generateId("dept"),
            name,
            hospitalId,
            doctorIds: []
        });
        this.persistence.add("departments", department.toJSON());

        const hospitalRecord = this.persistence.findById("hospitals", hospitalId);
        if (hospitalRecord) {
            const hospital = Hospital.fromJSON(hospitalRecord);
            hospital.addDepartment(department.id);
            this.persistence.upsert("hospitals", hospital.toJSON());
        }

        return department;
    }

    listDepartments(hospitalId = null) {
        const records = this.persistence.getCollection("departments");
        const filtered = hospitalId ? records.filter((item) => item.hospitalId === hospitalId) : records;
        return filtered.map((record) => Department.fromJSON(record));
    }

    assignDoctorToDepartment({ doctorId, departmentId }) {
        const departmentRecord = this.persistence.findById("departments", departmentId);
        const doctorRecord = this.persistence.findById("doctors", doctorId);

        if (!departmentRecord || !doctorRecord) {
            throw new Error("Doctor or department not found.");
        }

        const department = Department.fromJSON(departmentRecord);
        department.assignDoctor(doctorId);
        this.persistence.upsert("departments", department.toJSON());

        const nextDepartmentIds = Array.from(new Set([...(doctorRecord.departmentIds ?? []), departmentId]));
        this.persistence.upsert("doctors", { ...doctorRecord, departmentIds: nextDepartmentIds });

        return { departmentId, doctorId };
    }
}
