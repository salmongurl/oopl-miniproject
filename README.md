# Hospital Management System (OOP Project)

A complete multi-hospital website built with Vanilla HTML, CSS, and JavaScript using object-oriented design.

## Highlights

- Multi-hospital architecture with hospital switching
- Strong OOP modeling across Patients, Doctors, Departments, Appointments, Emergency Cases, Billing, Inventory, and Staff Scheduling
- localStorage persistence for all modules
- End-to-end workflows with conflict detection and priority handling

## OOP Concepts Demonstrated

- Inheritance:
  - Person -> Patient, Staff -> Doctor, Administrator
  - Appointment -> EmergencyCase
- Encapsulation:
  - Class-private fields and controlled getters/setters
- Polymorphism:
  - Shared behavior via overridden methods and specialized entity logic
- Abstraction:
  - Manager classes encapsulate domain operations and persistence behavior
- Relationships:
  - Associations: Patients <-> Doctors <-> Departments <-> Appointments
  - Aggregation: Hospital -> Departments
  - Composition: Patient -> Insurance, Invoice -> Line Items
  - Dependencies: Emergency and Billing depend on Appointment flow

## Modules Included

1. Patient and Doctor Management
- Registration and profile records
- Department allocation
- Patient-doctor assignment

2. Appointment System
- Scheduling with doctor and patient conflict detection
- Status transitions: booked, cancelled, completed

3. Emergency Handling
- Triage priority queue: critical, urgent, normal
- Emergency case flow with treatment and discharge states
- Override of regular appointment constraints for emergencies

4. Insurance and Billing
- Invoice generation from appointments
- Insurance coverage and copay calculation
- Payment tracking with partial and full settlement

5. Medicine Inventory
- Medicine catalog and stock tracking per department
- Low-stock alerts
- Prescription creation and dispensing linked to appointments

6. Staff Scheduling
- Doctor shift assignment
- Overlap conflict detection
- Availability lookup for emergency routing support

## Project Structure

- index.html
- css/
  - styles.css
  - dashboard.css
  - forms.css
  - responsive.css
- js/
  - app.js
  - core/
  - entities/
  - managers/
  - ui/
  - utils/

## Run Locally

1. Download or clone the project folder.
2. Open the folder in VS Code.
3. Run with a local static server (recommended):
   - VS Code Live Server extension, or
   - Python: `python -m http.server 5500`
4. Open:
   - http://localhost:5500

You can also open index.html directly, but a local server is recommended for reliable module loading across browsers.

## Demo Notes

- The app seeds demo hospitals, departments, doctors, patients, shifts, medicines, and appointments on first launch.
- Use Export Data and Import Data in the UI to backup and restore all persisted data.
- Use Reset All Data to clear localStorage and restart with a clean state.
