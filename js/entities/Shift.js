import { SHIFT_TYPE } from "../utils/constants.js";
import { assertRequired } from "../utils/validators.js";

export class Shift {
    #id;
    #staffId;
    #hospitalId;
    #departmentId;
    #date;
    #startTime;
    #endTime;
    #shiftType;

    constructor({
        id,
        staffId,
        hospitalId,
        departmentId,
        date,
        startTime,
        endTime,
        shiftType = SHIFT_TYPE.MORNING
    }) {
        assertRequired(id, "Shift ID");
        assertRequired(staffId, "Staff ID");
        assertRequired(hospitalId, "Hospital ID");
        assertRequired(departmentId, "Department ID");
        assertRequired(date, "Shift date");
        assertRequired(startTime, "Shift start time");
        assertRequired(endTime, "Shift end time");

        this.#id = id;
        this.#staffId = staffId;
        this.#hospitalId = hospitalId;
        this.#departmentId = departmentId;
        this.#date = date;
        this.#startTime = startTime;
        this.#endTime = endTime;
        this.#shiftType = shiftType;
    }

    get id() {
        return this.#id;
    }

    get staffId() {
        return this.#staffId;
    }

    get hospitalId() {
        return this.#hospitalId;
    }

    get departmentId() {
        return this.#departmentId;
    }

    get date() {
        return this.#date;
    }

    get startTime() {
        return this.#startTime;
    }

    get endTime() {
        return this.#endTime;
    }

    overlaps(otherShift) {
        if (this.#date !== otherShift.date || this.#staffId !== otherShift.staffId) {
            return false;
        }
        const startA = `${this.#date}T${this.#startTime}:00`;
        const endA = `${this.#date}T${this.#endTime}:00`;
        const startB = `${otherShift.date}T${otherShift.startTime}:00`;
        const endB = `${otherShift.date}T${otherShift.endTime}:00`;

        return new Date(startA).getTime() < new Date(endB).getTime()
            && new Date(startB).getTime() < new Date(endA).getTime();
    }

    toJSON() {
        return {
            id: this.#id,
            staffId: this.#staffId,
            hospitalId: this.#hospitalId,
            departmentId: this.#departmentId,
            date: this.#date,
            startTime: this.#startTime,
            endTime: this.#endTime,
            shiftType: this.#shiftType
        };
    }

    static fromJSON(data) {
        return new Shift(data);
    }
}
