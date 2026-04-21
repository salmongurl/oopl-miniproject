import { assertRequired } from "../utils/validators.js";

export class Inventory {
    #id;
    #hospitalId;
    #departmentId;
    #stockItems;

    constructor({ id, hospitalId, departmentId, stockItems = [] }) {
        assertRequired(id, "Inventory ID");
        assertRequired(hospitalId, "Hospital ID");
        assertRequired(departmentId, "Department ID");

        this.#id = id;
        this.#hospitalId = hospitalId;
        this.#departmentId = departmentId;
        this.#stockItems = [...stockItems];
    }

    get id() {
        return this.#id;
    }

    get hospitalId() {
        return this.#hospitalId;
    }

    get departmentId() {
        return this.#departmentId;
    }

    get stockItems() {
        return [...this.#stockItems];
    }

    upsertStock(medicineId, quantity, reorderLevel = 10) {
        const existing = this.#stockItems.find((item) => item.medicineId === medicineId);
        if (existing) {
            existing.quantity = Number(quantity);
            existing.reorderLevel = Number(reorderLevel);
            return;
        }

        this.#stockItems.push({
            medicineId,
            quantity: Number(quantity),
            reorderLevel: Number(reorderLevel)
        });
    }

    adjustStock(medicineId, delta) {
        const item = this.#stockItems.find((stock) => stock.medicineId === medicineId);
        if (!item) {
            throw new Error("Medicine not found in inventory.");
        }
        item.quantity = Number(item.quantity) + Number(delta);
        if (item.quantity < 0) {
            throw new Error("Insufficient stock.");
        }
    }

    lowStockItems() {
        return this.#stockItems.filter((item) => Number(item.quantity) <= Number(item.reorderLevel));
    }

    toJSON() {
        return {
            id: this.#id,
            hospitalId: this.#hospitalId,
            departmentId: this.#departmentId,
            stockItems: [...this.#stockItems]
        };
    }

    static fromJSON(data) {
        return new Inventory(data);
    }
}
