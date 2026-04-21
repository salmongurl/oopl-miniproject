import { assertPositiveNumber, assertRequired } from "../utils/validators.js";

export class Medicine {
    #id;
    #name;
    #genericName;
    #strength;
    #price;
    #batchNumber;
    #expiryDate;

    constructor({ id, name, genericName, strength, price, batchNumber, expiryDate }) {
        assertRequired(id, "Medicine ID");
        assertRequired(name, "Medicine name");
        assertRequired(strength, "Medicine strength");
        assertRequired(batchNumber, "Batch number");
        assertRequired(expiryDate, "Expiry date");
        assertPositiveNumber(price, "Medicine price");

        this.#id = id;
        this.#name = name;
        this.#genericName = genericName ?? "";
        this.#strength = strength;
        this.#price = Number(price);
        this.#batchNumber = batchNumber;
        this.#expiryDate = expiryDate;
    }

    get id() {
        return this.#id;
    }

    get name() {
        return this.#name;
    }

    get price() {
        return this.#price;
    }

    get expiryDate() {
        return this.#expiryDate;
    }

    toJSON() {
        return {
            id: this.#id,
            name: this.#name,
            genericName: this.#genericName,
            strength: this.#strength,
            price: this.#price,
            batchNumber: this.#batchNumber,
            expiryDate: this.#expiryDate
        };
    }

    static fromJSON(data) {
        return new Medicine(data);
    }
}
