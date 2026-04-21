import { INITIAL_STATE, STORAGE_KEY } from "../utils/constants.js";

export class DataPersistenceManager {
    static #instance;

    static getInstance() {
        if (!DataPersistenceManager.#instance) {
            DataPersistenceManager.#instance = new DataPersistenceManager();
        }
        return DataPersistenceManager.#instance;
    }

    #storageKey;
    #state;

    constructor(storageKey = STORAGE_KEY) {
        this.#storageKey = storageKey;
        this.#state = this.#load();
    }

    #clone(value) {
        if (typeof structuredClone === "function") {
            return structuredClone(value);
        }
        return JSON.parse(JSON.stringify(value));
    }

    #ensureShape(candidate) {
        const state = this.#clone(INITIAL_STATE);
        for (const key of Object.keys(state)) {
            if (Array.isArray(candidate?.[key])) {
                state[key] = this.#clone(candidate[key]);
            }
        }
        return state;
    }

    #load() {
        const raw = localStorage.getItem(this.#storageKey);
        if (!raw) {
            const initial = this.#clone(INITIAL_STATE);
            localStorage.setItem(this.#storageKey, JSON.stringify(initial));
            return initial;
        }

        try {
            const parsed = JSON.parse(raw);
            const shaped = this.#ensureShape(parsed);
            localStorage.setItem(this.#storageKey, JSON.stringify(shaped));
            return shaped;
        } catch (error) {
            console.error("Failed to parse persisted data. Resetting storage.", error);
            const initial = this.#clone(INITIAL_STATE);
            localStorage.setItem(this.#storageKey, JSON.stringify(initial));
            return initial;
        }
    }

    save() {
        localStorage.setItem(this.#storageKey, JSON.stringify(this.#state));
    }

    getState() {
        return this.#clone(this.#state);
    }

    setState(newState) {
        this.#state = this.#ensureShape(newState);
        this.save();
    }

    getCollection(collectionName) {
        return this.#clone(this.#state[collectionName] ?? []);
    }

    setCollection(collectionName, records) {
        this.#state[collectionName] = this.#clone(records);
        this.save();
    }

    add(collectionName, record) {
        const collection = this.#state[collectionName] ?? [];
        collection.push(this.#clone(record));
        this.#state[collectionName] = collection;
        this.save();
        return this.#clone(record);
    }

    upsert(collectionName, record) {
        const collection = this.#state[collectionName] ?? [];
        const index = collection.findIndex((item) => item.id === record.id);
        if (index === -1) {
            collection.push(this.#clone(record));
        } else {
            collection[index] = this.#clone(record);
        }
        this.#state[collectionName] = collection;
        this.save();
        return this.#clone(record);
    }

    findById(collectionName, id) {
        const collection = this.#state[collectionName] ?? [];
        const record = collection.find((item) => item.id === id);
        return record ? this.#clone(record) : null;
    }

    remove(collectionName, id) {
        const collection = this.#state[collectionName] ?? [];
        const next = collection.filter((item) => item.id !== id);
        this.#state[collectionName] = next;
        this.save();
    }

    clearAll() {
        this.#state = this.#clone(INITIAL_STATE);
        this.save();
    }

    exportData() {
        return this.getState();
    }

    importData(data) {
        this.setState(data);
    }
}
