import { DEFAULT_DEPARTMENTS } from "./utils/constants.js";
import { DataPersistenceManager } from "./managers/DataPersistenceManager.js";
import { HospitalManager } from "./managers/HospitalManager.js";
import { PatientDoctorManager } from "./managers/PatientDoctorManager.js";
import { AppointmentManager } from "./managers/AppointmentManager.js";
import { EmergencyQueueManager } from "./managers/EmergencyQueueManager.js";
import { BillingManager } from "./managers/BillingManager.js";
import { InventoryManager } from "./managers/InventoryManager.js";
import { ScheduleManager } from "./managers/ScheduleManager.js";
import { Dashboard } from "./ui/Dashboard.js";
import { PatientDoctorUI } from "./ui/PatientDoctorUI.js";
import { AppointmentUI } from "./ui/AppointmentUI.js";
import { EmergencyUI } from "./ui/EmergencyUI.js";
import { BillingUI } from "./ui/BillingUI.js";
import { InventoryUI } from "./ui/InventoryUI.js";
import { ScheduleUI } from "./ui/ScheduleUI.js";

function createContext() {
    const persistence = DataPersistenceManager.getInstance();
    const hospitalManager = new HospitalManager(persistence);
    const patientDoctorManager = new PatientDoctorManager(persistence);
    const appointmentManager = new AppointmentManager(persistence);
    const scheduleManager = new ScheduleManager(persistence);
    const emergencyQueueManager = new EmergencyQueueManager(persistence, appointmentManager, scheduleManager);
    const billingManager = new BillingManager(persistence);
    const inventoryManager = new InventoryManager(persistence);

    return {
        persistence,
        hospitalManager,
        patientDoctorManager,
        appointmentManager,
        emergencyQueueManager,
        billingManager,
        inventoryManager,
        scheduleManager,
        selectedHospitalId: null,
        refreshAll: () => {},
        setMessage(message, level = "info") {
            const banner = document.getElementById("globalMessage");
            banner.textContent = message;
            banner.className = `message-banner ${level}`;
        }
    };
}

function tomorrowDate(offsetDays = 1) {
    const date = new Date();
    date.setDate(date.getDate() + offsetDays);
    return date.toISOString().slice(0, 10);
}

function seedDemoData(context) {
    if (context.hospitalManager.listHospitals().length > 0) {
        return;
    }

    const hospitalDefinitions = [
        { name: "CityCare Medical Center", address: "Pune", contactNumber: "020-41001100" },
        { name: "Sunrise Specialty Hospital", address: "Mumbai", contactNumber: "022-41001101" },
        { name: "North Valley General Hospital", address: "Nashik", contactNumber: "0253-41001102" }
    ];

    const doctorsByHospital = new Map();

    for (const definition of hospitalDefinitions) {
        const hospital = context.hospitalManager.createHospital(definition);
        const departments = DEFAULT_DEPARTMENTS.slice(0, 5).map((name) => context.hospitalManager.createDepartment({
            name,
            hospitalId: hospital.id
        }));

        const doctors = [
            context.patientDoctorManager.createDoctor({
                firstName: "Aarav",
                lastName: "Sharma",
                phone: "9001001001",
                email: `aarav.${hospital.id}@hospital.com`,
                dateOfBirth: "1980-03-12",
                specialization: "Cardiology",
                licenseNumber: `LIC-${hospital.id}-01`,
                hospitalId: hospital.id,
                departmentIds: [departments[0].id]
            }),
            context.patientDoctorManager.createDoctor({
                firstName: "Isha",
                lastName: "Kulkarni",
                phone: "9001001002",
                email: `isha.${hospital.id}@hospital.com`,
                dateOfBirth: "1986-11-04",
                specialization: "Emergency Medicine",
                licenseNumber: `LIC-${hospital.id}-02`,
                hospitalId: hospital.id,
                departmentIds: [departments[4].id]
            })
        ];

        context.hospitalManager.assignDoctorToDepartment({ doctorId: doctors[0].id, departmentId: departments[0].id });
        context.hospitalManager.assignDoctorToDepartment({ doctorId: doctors[1].id, departmentId: departments[4].id });

        doctorsByHospital.set(hospital.id, { doctors, departments });

        const medicineOne = context.inventoryManager.createMedicine({
            name: "Atorvastatin",
            genericName: "Atorvastatin",
            strength: "10mg",
            price: 85,
            batchNumber: `AT-${hospital.id.slice(-4)}`,
            expiryDate: "2027-12-31"
        });
        const medicineTwo = context.inventoryManager.createMedicine({
            name: "Paracetamol",
            genericName: "Acetaminophen",
            strength: "500mg",
            price: 12,
            batchNumber: `PA-${hospital.id.slice(-4)}`,
            expiryDate: "2028-03-31"
        });

        context.inventoryManager.upsertStock({
            hospitalId: hospital.id,
            departmentId: departments[0].id,
            medicineId: medicineOne.id,
            quantity: 40,
            reorderLevel: 15
        });

        context.inventoryManager.upsertStock({
            hospitalId: hospital.id,
            departmentId: departments[4].id,
            medicineId: medicineTwo.id,
            quantity: 120,
            reorderLevel: 50
        });

        context.scheduleManager.assignShift({
            staffId: doctors[0].id,
            hospitalId: hospital.id,
            departmentId: departments[0].id,
            date: tomorrowDate(0),
            startTime: "09:00",
            endTime: "15:00",
            shiftType: "morning"
        });

        context.scheduleManager.assignShift({
            staffId: doctors[1].id,
            hospitalId: hospital.id,
            departmentId: departments[4].id,
            date: tomorrowDate(0),
            startTime: "15:00",
            endTime: "22:00",
            shiftType: "evening"
        });
    }

    for (const [hospitalId, data] of doctorsByHospital.entries()) {
        const firstPatient = context.patientDoctorManager.createPatient({
            firstName: "Neha",
            lastName: "Patil",
            phone: "9012003001",
            email: `neha.${hospitalId}@mail.com`,
            dateOfBirth: "1992-09-08",
            hospitalId,
            departmentId: data.departments[0].id
        });

        const secondPatient = context.patientDoctorManager.createPatient({
            firstName: "Rahul",
            lastName: "Joshi",
            phone: "9012003002",
            email: `rahul.${hospitalId}@mail.com`,
            dateOfBirth: "1989-01-21",
            hospitalId,
            departmentId: data.departments[4].id
        });

        context.patientDoctorManager.assignPatientToDoctor({ patientId: firstPatient.id, doctorId: data.doctors[0].id });
        context.patientDoctorManager.assignPatientToDoctor({ patientId: secondPatient.id, doctorId: data.doctors[1].id });

        context.patientDoctorManager.createInsurancePolicy({
            patientId: firstPatient.id,
            provider: "HealthSecure",
            policyNumber: `HS-${hospitalId.slice(-4)}-01`,
            coveragePercent: 80,
            copay: 200,
            active: true
        });

        context.appointmentManager.scheduleAppointment({
            hospitalId,
            departmentId: data.departments[0].id,
            patientId: firstPatient.id,
            doctorId: data.doctors[0].id,
            date: tomorrowDate(1),
            startTime: "10:00",
            endTime: "10:30",
            notes: "Follow-up visit"
        });

        context.appointmentManager.scheduleAppointment({
            hospitalId,
            departmentId: data.departments[4].id,
            patientId: secondPatient.id,
            doctorId: data.doctors[1].id,
            date: tomorrowDate(1),
            startTime: "11:00",
            endTime: "11:30",
            notes: "Emergency review"
        });

        const followUpAppointment = context.appointmentManager.scheduleAppointment({
            hospitalId,
            departmentId: data.departments[0].id,
            patientId: firstPatient.id,
            doctorId: data.doctors[0].id,
            date: tomorrowDate(2),
            startTime: "09:30",
            endTime: "10:00",
            notes: "Cholesterol progress check"
        });

        const emergencyAppointment = context.emergencyQueueManager.createEmergencyCase({
            hospitalId,
            departmentId: data.departments[4].id,
            patientId: secondPatient.id,
            triageLevel: "urgent",
            notes: "Breathing discomfort"
        });

        const medicineForCardiology = context.inventoryManager
            .listMedicines()
            .find((medicine) => medicine.name === "Atorvastatin");

        if (medicineForCardiology) {
            const prescription = context.inventoryManager.createPrescription({
                hospitalId,
                departmentId: data.departments[0].id,
                appointmentId: followUpAppointment.id,
                patientId: firstPatient.id,
                doctorId: data.doctors[0].id,
                items: [
                    {
                        medicineId: medicineForCardiology.id,
                        quantity: 3
                    }
                ]
            });

            context.inventoryManager.dispensePrescription(prescription.id);
        }

        const regularInvoice = context.billingManager.generateInvoiceForAppointment({
            appointmentId: followUpAppointment.id,
            additionalLineItems: [
                { description: "Blood test panel", amount: 450 }
            ]
        });

        context.billingManager.recordPayment({
            invoiceId: regularInvoice.id,
            amount: 900,
            method: "UPI"
        });

        const emergencyInvoice = context.billingManager.generateInvoiceForAppointment({
            appointmentId: emergencyAppointment.id,
            additionalLineItems: [
                { description: "Nebulization", amount: 600 }
            ]
        });

        context.billingManager.markOverdue(emergencyInvoice.id);

        context.scheduleManager.assignShift({
            staffId: data.doctors[0].id,
            hospitalId,
            departmentId: data.departments[0].id,
            date: tomorrowDate(1),
            startTime: "08:00",
            endTime: "14:00",
            shiftType: "morning"
        });

        context.scheduleManager.assignShift({
            staffId: data.doctors[1].id,
            hospitalId,
            departmentId: data.departments[4].id,
            date: tomorrowDate(1),
            startTime: "14:00",
            endTime: "21:00",
            shiftType: "evening"
        });
    }
}

function bootstrap() {
    const context = createContext();
    seedDemoData(context);

    const dashboard = new Dashboard(context);
    const patientDoctorUI = new PatientDoctorUI(context);
    const appointmentUI = new AppointmentUI(context);
    const emergencyUI = new EmergencyUI(context);
    const billingUI = new BillingUI(context);
    const inventoryUI = new InventoryUI(context);
    const scheduleUI = new ScheduleUI(context);

    const modules = [patientDoctorUI, appointmentUI, emergencyUI, billingUI, inventoryUI, scheduleUI];

    context.refreshAll = () => {
        dashboard.refresh();
        for (const module of modules) {
            module.refresh();
        }
    };

    dashboard.init();
    for (const module of modules) {
        module.init();
    }
    context.refreshAll();

    context.setMessage("Hospital Management System initialized.", "success");
    window.hmsApp = context;
}

document.addEventListener("DOMContentLoaded", bootstrap);
