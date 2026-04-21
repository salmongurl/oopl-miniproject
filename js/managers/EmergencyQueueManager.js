import { EmergencyCase } from "../entities/EmergencyCase.js";
import { EMERGENCY_TRIAGE } from "../utils/constants.js";
import { compareTriage, generateId } from "../utils/helpers.js";

export class EmergencyQueueManager {
    constructor(persistence, appointmentManager, scheduleManager = null) {
        this.persistence = persistence;
        this.appointmentManager = appointmentManager;
        this.scheduleManager = scheduleManager;
    }

    createEmergencyCase({ hospitalId, departmentId, patientId, triageLevel = EMERGENCY_TRIAGE.NORMAL, notes = "" }) {
        const now = new Date();
        const startDateTime = now.toISOString();
        const endDateTime = new Date(now.getTime() + 30 * 60000).toISOString();
        const doctorId = this.findDoctorForEmergency({
            hospitalId,
            departmentId,
            startDateTime,
            endDateTime,
            triageLevel
        });

        const emergencyCase = new EmergencyCase({
            id: generateId("emg"),
            hospitalId,
            departmentId,
            patientId,
            doctorId,
            startDateTime,
            endDateTime,
            triageLevel,
            notes,
            queueStatus: "waiting",
            createdAt: now.toISOString()
        });

        this.persistence.add("emergencies", emergencyCase.toJSON());

        this.appointmentManager.createAppointment({
            hospitalId,
            departmentId,
            patientId,
            doctorId,
            startDateTime,
            endDateTime,
            notes: `Emergency case ${emergencyCase.id}`,
            type: "emergency",
            skipConflictCheck: true
        });

        return emergencyCase;
    }

    listQueue(hospitalId = null) {
        const records = this.persistence.getCollection("emergencies");
        const filtered = hospitalId ? records.filter((item) => item.hospitalId === hospitalId) : records;
        return filtered
            .map((record) => EmergencyCase.fromJSON(record))
            .sort(compareTriage);
    }

    dequeueNext(hospitalId) {
        const queue = this.listQueue(hospitalId).filter((item) => item.queueStatus === "waiting");
        const next = queue[0];
        if (!next) {
            return null;
        }

        next.queueStatus = "in-treatment";
        this.persistence.upsert("emergencies", next.toJSON());
        return next;
    }

    dischargeCase(emergencyCaseId) {
        const record = this.persistence.findById("emergencies", emergencyCaseId);
        if (!record) {
            throw new Error("Emergency case not found.");
        }

        const emergencyCase = EmergencyCase.fromJSON(record);
        emergencyCase.queueStatus = "discharged";
        this.persistence.upsert("emergencies", emergencyCase.toJSON());
        return emergencyCase;
    }

    findDoctorForEmergency({ hospitalId, departmentId, startDateTime, endDateTime, triageLevel }) {
        const doctors = this.persistence.getCollection("doctors")
            .filter((doctor) => doctor.hospitalId === hospitalId)
            .filter((doctor) => {
                const deptIds = doctor.departmentIds ?? [];
                return deptIds.includes(departmentId);
            });

        if (doctors.length === 0) {
            throw new Error("No doctors are available for this department.");
        }

        if (this.scheduleManager) {
            const date = startDateTime.slice(0, 10);
            const time = startDateTime.slice(11, 16);
            const onShift = this.scheduleManager.findAvailableDoctors({ hospitalId, departmentId, date, time });
            if (onShift.length > 0) {
                return onShift[0].id;
            }
        }

        if (triageLevel === EMERGENCY_TRIAGE.CRITICAL) {
            return doctors[0].id;
        }

        const activeAppointments = this.persistence.getCollection("appointments");
        const freeDoctor = doctors.find((doctor) => {
            const doctorAppointments = activeAppointments.filter((item) => item.doctorId === doctor.id && item.status !== "cancelled");
            return !doctorAppointments.some((item) => {
                return new Date(startDateTime).getTime() < new Date(item.endDateTime).getTime()
                    && new Date(item.startDateTime).getTime() < new Date(endDateTime).getTime();
            });
        });

        return (freeDoctor ?? doctors[0]).id;
    }
}
