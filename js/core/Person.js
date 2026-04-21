import { assertRequired, assertValidEmail } from "../utils/validators.js";

export class Person {
    #id;
    #firstName;
    #lastName;
    #phone;
    #email;
    #dateOfBirth;

    constructor({ id, firstName, lastName, phone, email, dateOfBirth }) {
        if (new.target === Person) {
            throw new Error("Person is abstract and cannot be instantiated directly.");
        }
        assertRequired(id, "Person ID");
        assertRequired(firstName, "First name");
        assertRequired(lastName, "Last name");
        assertValidEmail(email, "Email");

        this.#id = id;
        this.#firstName = firstName.trim();
        this.#lastName = lastName.trim();
        this.#phone = phone?.trim() ?? "";
        this.#email = email?.trim() ?? "";
        this.#dateOfBirth = dateOfBirth ?? "";
    }

    get id() {
        return this.#id;
    }

    get firstName() {
        return this.#firstName;
    }

    set firstName(value) {
        assertRequired(value, "First name");
        this.#firstName = value.trim();
    }

    get lastName() {
        return this.#lastName;
    }

    set lastName(value) {
        assertRequired(value, "Last name");
        this.#lastName = value.trim();
    }

    get fullName() {
        return `${this.#firstName} ${this.#lastName}`;
    }

    get phone() {
        return this.#phone;
    }

    set phone(value) {
        this.#phone = value?.trim() ?? "";
    }

    get email() {
        return this.#email;
    }

    set email(value) {
        assertValidEmail(value, "Email");
        this.#email = value?.trim() ?? "";
    }

    get dateOfBirth() {
        return this.#dateOfBirth;
    }

    set dateOfBirth(value) {
        this.#dateOfBirth = value ?? "";
    }

    getRoleLabel() {
        throw new Error("Subclass must implement getRoleLabel().");
    }

    getDetails() {
        return {
            id: this.#id,
            firstName: this.#firstName,
            lastName: this.#lastName,
            fullName: this.fullName,
            phone: this.#phone,
            email: this.#email,
            dateOfBirth: this.#dateOfBirth,
            role: this.getRoleLabel()
        };
    }
}
