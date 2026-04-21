import { Patient } from "../core/Patient.js";
import { Doctor } from "../core/Doctor.js";
import { Insurance } from "../entities/Insurance.js";
import { generateId } from "../utils/helpers.js";

export class PatientDoctorManager {
    constructor(persistence) {
        this.persistence = persistence;
    }

    createDoctor(data) {
        const doctor = new Doctor({
            id: generateId("doc"),
            employeeCode: data.employeeCode || generateId("emp"),
            ...data
        });
        this.persistence.add("doctors", doctor.toJSON());
        return doctor;
    }

    listDoctors(hospitalId = null) {
        const records = this.persistence.getCollection("doctors");
        const filtered = hospitalId ? records.filter((item) => item.hospitalId === hospitalId) : records;
        return filtered.map((record) => Doctor.fromJSON(record));
    }

    createPatient(data) {
        const patient = new Patient({
            id: generateId("pat"),
            medicalRecordNumber: data.medicalRecordNumber || generateId("mrn"),
            ...data
        });
        this.persistence.add("patients", patient.toJSON());
        return patient;
    }

    listPatients(hospitalId = null) {
        const records = this.persistence.getCollection("patients");
        const filtered = hospitalId ? records.filter((item) => item.hospitalId === hospitalId) : records;
        return filtered.map((record) => Patient.fromJSON(record));
    }

    assignPatientToDoctor({ patientId, doctorId }) {
        const patientRecord = this.persistence.findById("patients", patientId);
        const doctorRecord = this.persistence.findById("doctors", doctorId);
        if (!patientRecord || !doctorRecord) {
            throw new Error("Patient or doctor not found.");
        }

        const patient = Patient.fromJSON(patientRecord);
        patient.assignDoctor(doctorId);
        this.persistence.upsert("patients", patient.toJSON());

        return patient;
    }

    createInsurancePolicy({ patientId, provider, policyNumber, coveragePercent, copay, active }) {
        const patientRecord = this.persistence.findById("patients", patientId);
        if (!patientRecord) {
            throw new Error("Patient not found.");
        }

        const policy = new Insurance({
            id: generateId("ins"),
            patientId,
            provider,
            policyNumber,
            coveragePercent,
            copay,
            active
        });
        this.persistence.add("insurancePolicies", policy.toJSON());

        const patient = Patient.fromJSON(patientRecord);
        patient.insurancePolicyId = policy.id;
        this.persistence.upsert("patients", patient.toJSON());

        return policy;
    }

    getInsuranceByPatient(patientId) {
        const policies = this.persistence.getCollection("insurancePolicies");
        const policy = policies.find((item) => item.patientId === patientId && item.active);
        return policy ? Insurance.fromJSON(policy) : null;
    }
}
