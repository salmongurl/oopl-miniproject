import { Inventory } from "../entities/Inventory.js";
import { Medicine } from "../entities/Medicine.js";
import { Prescription } from "../entities/Prescription.js";
import { PRESCRIPTION_STATUS } from "../utils/constants.js";
import { generateId } from "../utils/helpers.js";

export class InventoryManager {
    constructor(persistence) {
        this.persistence = persistence;
    }

    createMedicine(data) {
        const medicine = new Medicine({
            id: generateId("med"),
            ...data
        });
        this.persistence.add("medicines", medicine.toJSON());
        return medicine;
    }

    listMedicines() {
        return this.persistence.getCollection("medicines").map((record) => Medicine.fromJSON(record));
    }

    getOrCreateInventory(hospitalId, departmentId) {
        const record = this.persistence
            .getCollection("inventories")
            .find((item) => item.hospitalId === hospitalId && item.departmentId === departmentId);

        if (record) {
            return Inventory.fromJSON(record);
        }

        const inventory = new Inventory({
            id: generateId("stk"),
            hospitalId,
            departmentId,
            stockItems: []
        });
        this.persistence.add("inventories", inventory.toJSON());
        return inventory;
    }

    upsertStock({ hospitalId, departmentId, medicineId, quantity, reorderLevel }) {
        const inventory = this.getOrCreateInventory(hospitalId, departmentId);
        inventory.upsertStock(medicineId, quantity, reorderLevel);
        this.persistence.upsert("inventories", inventory.toJSON());
        return inventory;
    }

    createPrescription({ hospitalId, departmentId, appointmentId, patientId, doctorId, items }) {
        const prescription = new Prescription({
            id: generateId("rx"),
            hospitalId,
            departmentId,
            appointmentId,
            patientId,
            doctorId,
            items,
            status: PRESCRIPTION_STATUS.PRESCRIBED
        });
        this.persistence.add("prescriptions", prescription.toJSON());
        return prescription;
    }

    dispensePrescription(prescriptionId) {
        const record = this.persistence.findById("prescriptions", prescriptionId);
        if (!record) {
            throw new Error("Prescription not found.");
        }

        const prescription = Prescription.fromJSON(record);
        const raw = prescription.toJSON();
        const inventory = this.getOrCreateInventory(raw.hospitalId, raw.departmentId);

        for (const item of raw.items) {
            inventory.adjustStock(item.medicineId, -Number(item.quantity));
        }
        this.persistence.upsert("inventories", inventory.toJSON());

        prescription.status = PRESCRIPTION_STATUS.DISPENSED;
        this.persistence.upsert("prescriptions", prescription.toJSON());
        return prescription;
    }

    listPrescriptions(hospitalId = null) {
        const records = this.persistence.getCollection("prescriptions");
        const filtered = hospitalId ? records.filter((item) => item.hospitalId === hospitalId) : records;
        return filtered.map((record) => Prescription.fromJSON(record));
    }

    getLowStockAlerts(hospitalId = null) {
        const inventories = this.persistence.getCollection("inventories");
        const filteredInventories = hospitalId
            ? inventories.filter((inventory) => inventory.hospitalId === hospitalId)
            : inventories;

        const alerts = [];
        for (const inventoryRecord of filteredInventories) {
            const inventory = Inventory.fromJSON(inventoryRecord);
            for (const item of inventory.lowStockItems()) {
                alerts.push({
                    hospitalId: inventoryRecord.hospitalId,
                    departmentId: inventoryRecord.departmentId,
                    medicineId: item.medicineId,
                    quantity: item.quantity,
                    reorderLevel: item.reorderLevel
                });
            }
        }
        return alerts;
    }
}
