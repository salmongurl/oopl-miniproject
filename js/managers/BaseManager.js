export class BaseManager {
    constructor(persistence, collectionName, EntityClass) {
        this.persistence = persistence;
        this.collectionName = collectionName;
        this.EntityClass = EntityClass;
    }

    hydrate(record) {
        if (!record) {
            return null;
        }
        return this.EntityClass?.fromJSON ? this.EntityClass.fromJSON(record) : record;
    }

    serialize(entity) {
        return entity?.toJSON ? entity.toJSON() : entity;
    }

    getAll(filterFn = null) {
        const records = this.persistence.getCollection(this.collectionName);
        const filtered = typeof filterFn === "function" ? records.filter(filterFn) : records;
        return filtered.map((record) => this.hydrate(record));
    }

    getById(id) {
        const record = this.persistence.findById(this.collectionName, id);
        return this.hydrate(record);
    }

    create(entity) {
        const record = this.serialize(entity);
        this.persistence.add(this.collectionName, record);
        return this.hydrate(record);
    }

    upsert(entity) {
        const record = this.serialize(entity);
        this.persistence.upsert(this.collectionName, record);
        return this.hydrate(record);
    }

    remove(id) {
        this.persistence.remove(this.collectionName, id);
    }
}
