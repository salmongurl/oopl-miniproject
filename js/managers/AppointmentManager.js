import { Appointment } from "../entities/Appointment.js";
import { APPOINTMENT_STATUS } from "../utils/constants.js";
import { generateId, isTimeOverlap, toDateTime } from "../utils/helpers.js";
import { assertFutureDate } from "../utils/validators.js";

export class AppointmentManager {
    constructor(persistence) {
        this.persistence = persistence;
    }

    createAppointment({
        hospitalId,
        departmentId,
        patientId,
        doctorId,
        startDateTime,
        endDateTime,
        notes = "",
        type = "regular",
        skipConflictCheck = false
    }) {
        if (!skipConflictCheck) {
            const conflict = this.findConflict({
                hospitalId,
                patientId,
                doctorId,
                startDateTime,
                endDateTime
            });
            if (conflict) {
                throw new Error(conflict.message);
            }
            assertFutureDate(startDateTime, "Appointment start time");
        }

        const appointment = new Appointment({
            id: generateId("apt"),
            hospitalId,
            departmentId,
            patientId,
            doctorId,
            startDateTime,
            endDateTime,
            status: APPOINTMENT_STATUS.BOOKED,
            notes,
            type
        });

        this.persistence.add("appointments", appointment.toJSON());
        return appointment;
    }

    scheduleAppointment({
        hospitalId,
        departmentId,
        patientId,
        doctorId,
        date,
        startTime,
        endTime,
        notes = ""
    }) {
        return this.createAppointment({
            hospitalId,
            departmentId,
            patientId,
            doctorId,
            startDateTime: toDateTime(date, startTime),
            endDateTime: toDateTime(date, endTime),
            notes,
            type: "regular",
            skipConflictCheck: false
        });
    }

    findConflict({ hospitalId, patientId, doctorId, startDateTime, endDateTime, excludeAppointmentId = null }) {
        const appointments = this.persistence.getCollection("appointments");
        const activeAppointments = appointments.filter((item) => {
            if (item.hospitalId !== hospitalId) {
                return false;
            }
            if (item.status === APPOINTMENT_STATUS.CANCELLED) {
                return false;
            }
            if (excludeAppointmentId && item.id === excludeAppointmentId) {
                return false;
            }
            return true;
        });

        const doctorConflict = activeAppointments.find((item) => {
            if (item.doctorId !== doctorId) {
                return false;
            }
            return isTimeOverlap(startDateTime, endDateTime, item.startDateTime, item.endDateTime);
        });

        if (doctorConflict) {
            return {
                type: "doctor",
                message: "Doctor is already booked for this time slot."
            };
        }

        const patientConflict = activeAppointments.find((item) => {
            if (item.patientId !== patientId) {
                return false;
            }
            return isTimeOverlap(startDateTime, endDateTime, item.startDateTime, item.endDateTime);
        });

        if (patientConflict) {
            return {
                type: "patient",
                message: "Patient already has an appointment in this time slot."
            };
        }

        return null;
    }

    listAppointments(filters = {}) {
        const appointments = this.persistence.getCollection("appointments");
        return appointments
            .filter((item) => {
                if (filters.hospitalId && item.hospitalId !== filters.hospitalId) {
                    return false;
                }
                if (filters.doctorId && item.doctorId !== filters.doctorId) {
                    return false;
                }
                if (filters.patientId && item.patientId !== filters.patientId) {
                    return false;
                }
                if (filters.status && item.status !== filters.status) {
                    return false;
                }
                return true;
            })
            .map((record) => Appointment.fromJSON(record));
    }

    updateStatus(appointmentId, status) {
        const record = this.persistence.findById("appointments", appointmentId);
        if (!record) {
            throw new Error("Appointment not found.");
        }

        const appointment = Appointment.fromJSON(record);
        if (status === APPOINTMENT_STATUS.CANCELLED) {
            appointment.cancel();
        } else if (status === APPOINTMENT_STATUS.COMPLETED) {
            appointment.complete();
        }

        this.persistence.upsert("appointments", appointment.toJSON());
        return appointment;
    }

    cancelAppointment(appointmentId) {
        return this.updateStatus(appointmentId, APPOINTMENT_STATUS.CANCELLED);
    }

    completeAppointment(appointmentId) {
        return this.updateStatus(appointmentId, APPOINTMENT_STATUS.COMPLETED);
    }
}
