
// Patient Login System

const loginForm = document.getElementById("loginForm");

if (loginForm) {

    loginForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const message = document.getElementById("loginMessage");

        // Fictional Patient Credentials

        const correctEmail = "patient@example.com";
        const correctPassword = "Patient123!";

        // Validate Login

        if (email.toLowerCase() === correctEmail && password === correctPassword) {

            message.style.color = "#168b83";
            message.textContent = "Login successful! Redirecting...";

            setTimeout(function () {

                window.location.href = "dashboard.html";

            }, 1500);

        } else {

            message.style.color = "#dc2626";
            message.textContent = "Incorrect email or password.";

        }

    });

}

// Display Current Date on Dashboard

const currentDate = document.getElementById("currentDate");

if (currentDate) {

    const today = new Date();

    const options = {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric"
    };

    currentDate.textContent = today.toLocaleDateString("en-US", options);

}


// =====================================
// APPOINTMENT SCHEDULING SYSTEM
// =====================================

const appointmentForm = document.getElementById("appointmentForm");
const appointmentsList = document.getElementById("appointmentsList");

if (appointmentForm && appointmentsList) {

    const appointmentMessage = document.getElementById("appointmentMessage");
    const dateInput = document.getElementById("appointmentDate");

    // Prevent Past Dates

    const now = new Date();

    const minimumDate =
        now.getFullYear() + "-" +
        String(now.getMonth() + 1).padStart(2, "0") + "-" +
        String(now.getDate()).padStart(2, "0");

    dateInput.min = minimumDate;

    // Default Patient Appointment

    const defaultAppointments = [
        {
            id: 1,
            provider: "Dr. Emily Carter",
            visitType: "Annual Wellness Visit",
            date: "2026-12-18",
            time: "10:30 AM"
        }
    ];

    // Load Saved Appointments

    let appointments = defaultAppointments;

    try {
        const savedAppointments =
            localStorage.getItem("clearpointAppointments");

        if (savedAppointments !== null) {
            appointments = JSON.parse(savedAppointments);
        }
    } catch (error) {
        console.warn("Local storage is unavailable.");
    }

    // Save Appointments

    function saveAppointments() {

        try {
            localStorage.setItem(
                "clearpointAppointments",
                JSON.stringify(appointments)
            );

            return true;

        } catch (error) {
            return false;
        }

    }

    // Display Appointments

    function displayAppointments() {

        appointmentsList.innerHTML = "";

        if (appointments.length === 0) {

            appointmentsList.innerHTML = `
                <div class="empty-appointments">
                    <h3>No upcoming appointments</h3>
                    <p>Schedule a new appointment below.</p>
                </div>
            `;

            return;

        }

        appointments.sort((a, b) =>
            a.date.localeCompare(b.date)
        );

        appointments.forEach(function (appointment) {

            const date = new Date(
                appointment.date + "T00:00:00"
            );

            const month = date.toLocaleDateString("en-US", {
                month: "short"
            }).toUpperCase();

            const day = date.getDate();

            const formattedDate = date.toLocaleDateString("en-US", {
                month: "long",
                day: "numeric",
                year: "numeric"
            });

            const card = document.createElement("div");

            card.className = "appointment-card";

            card.innerHTML = `
                <div class="appointment-date">
                    <span></span>
                    <strong></strong>
                </div>

                <div class="appointment-info">
                    <h3></h3>
                    <p class="provider-name"></p>
                    <p class="visit-date"></p>
                    <p>ClearPoint Health</p>
                </div>

                <div class="appointment-status">

                    <span class="status-confirmed">
                        Confirmed
                    </span>

                    <button type="button" class="cancel-btn">
                        Cancel Appointment
                    </button>

                </div>
            `;

            card.querySelector(".appointment-date span").textContent = month;

            card.querySelector(".appointment-date strong").textContent = day;

            card.querySelector("h3").textContent = appointment.visitType;

            card.querySelector(".provider-name").textContent = appointment.provider;

            card.querySelector(".visit-date").textContent =
                formattedDate + " | " + appointment.time;

            // Cancel Appointment

            card.querySelector(".cancel-btn").addEventListener(
                "click",
                function () {

                    const confirmed = confirm(
                        "Are you sure you want to cancel this appointment?"
                    );

                    if (confirmed) {

                        appointments = appointments.filter(
                            item => item.id !== appointment.id
                        );

                        const saved = saveAppointments();

                        displayAppointments();

                        appointmentMessage.style.color = "#168b83";

                        appointmentMessage.textContent = saved
                            ? "Appointment cancelled successfully."
                            : "Appointment cancelled, but changes could not be saved.";

                    }

                }
            );

            appointmentsList.appendChild(card);

        });

    }

    // Schedule New Appointment

    appointmentForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const provider = document.getElementById("provider").value;
        const visitType = document.getElementById("visitType").value;
        const date = dateInput.value;
        const time = document.getElementById("appointmentTime").value;

        // Validate Appointment Date

        if (date < minimumDate) {

            appointmentMessage.style.color = "#dc2626";
            appointmentMessage.textContent =
                "Please select a current or future date.";

            return;

        }

        // Check for Duplicate Bookings

        const duplicate = appointments.some(function (appointment) {

            return appointment.date === date &&
                   appointment.time === time;

        });

        if (duplicate) {

            appointmentMessage.style.color = "#dc2626";
            appointmentMessage.textContent =
                "You already have an appointment at this time.";

            return;

        }

        // Create New Appointment

        const newAppointment = {
            id: Date.now(),
            provider: provider,
            visitType: visitType,
            date: date,
            time: time
        };

        appointments.push(newAppointment);

        const saved = saveAppointments();

        displayAppointments();

        appointmentForm.reset();

        appointmentMessage.style.color = "#168b83";

        appointmentMessage.textContent = saved
            ? "Appointment scheduled successfully!"
            : "Appointment scheduled, but changes could not be saved.";

    });

    // Display Appointments When Page Loads

    displayAppointments();

}


// =====================================
// DASHBOARD APPOINTMENT SYNCHRONIZATION
// =====================================

const appointmentCount = document.getElementById("appointmentCount");
const nextAppointment = document.getElementById("nextAppointment");

if (appointmentCount && nextAppointment) {

    let dashboardAppointments = [
        {
            id: 1,
            provider: "Dr. Emily Carter",
            visitType: "Annual Wellness Visit",
            date: "2026-12-18",
            time: "10:30 AM"
        }
    ];

    // Retrieve Saved Appointments

    try {

        const savedAppointments =
            localStorage.getItem("clearpointAppointments");

        if (savedAppointments !== null) {

            dashboardAppointments = JSON.parse(savedAppointments);

        }

    } catch (error) {

        console.warn("Unable to load saved appointments.");

    }

    // Remove Past Appointments and Sort by Date and Time

    function getAppointmentDate(appointment) {

        return new Date(
            appointment.date + "T00:00:00"
        ).setHours(
            Number(appointment.time.split(":")[0]) % 12 +
            (appointment.time.includes("PM") ? 12 : 0),
            Number(appointment.time.split(":")[1].split(" ")[0])
        );

    }

    dashboardAppointments = dashboardAppointments
        .filter(item => getAppointmentDate(item) >= Date.now())
        .sort((a, b) => getAppointmentDate(a) - getAppointmentDate(b));

    // Update Appointment Count

    appointmentCount.textContent = dashboardAppointments.length;

    // Display Empty State

    if (dashboardAppointments.length === 0) {

        nextAppointment.innerHTML = `
            <div class="dashboard-empty">
                <h3>No upcoming appointments</h3>
                <p>Schedule your next visit with your healthcare provider.</p>
                <a href="appointments.html">Schedule an appointment</a>
            </div>
        `;

    } else {

        // Display Next Appointment

        const upcoming = dashboardAppointments[0];

        const date = new Date(upcoming.date + "T00:00:00");

        const month = date.toLocaleDateString("en-US", {
            month: "short"
        }).toUpperCase();

        nextAppointment.innerHTML = `
            <div class="appointment-date">
                <span></span>
                <strong></strong>
            </div>

            <div class="appointment-info">
                <h3></h3>
                <p class="provider-name"></p>
                <p class="visit-time"></p>
            </div>
        `;

        nextAppointment.querySelector("span").textContent = month;

        nextAppointment.querySelector("strong").textContent = date.getDate();

        nextAppointment.querySelector("h3").textContent = upcoming.visitType;

        nextAppointment.querySelector(".provider-name").textContent =
            upcoming.provider;

        nextAppointment.querySelector(".visit-time").textContent =
            upcoming.time + " | ClearPoint Health";

    }

}


// =====================================
// MEDICAL RECORDS SEARCH AND FILTER
// =====================================

const recordSearch = document.getElementById("recordSearch");
const recordFilter = document.getElementById("recordFilter");
const recordsTableBody = document.getElementById("recordsTableBody");

if (recordSearch && recordFilter && recordsTableBody) {

    const recordRows = Array.from(
        recordsTableBody.querySelectorAll("tr")
    );

    // Create Empty Search Result Message

    const noResultsRow = document.createElement("tr");

    noResultsRow.innerHTML = `
        <td colspan="5" class="no-records">
            <h3>No matching records found</h3>
            <p>Try another search or change your filter.</p>
        </td>
    `;

    noResultsRow.hidden = true;

    recordsTableBody.appendChild(noResultsRow);

    // Filter Medical Records

    function filterRecords() {

        const searchValue = recordSearch.value
            .toLowerCase()
            .trim();

        const filterValue = recordFilter.value;

        let visibleRecords = 0;

        recordRows.forEach(function (row) {

            const recordText = row.textContent.toLowerCase();

            const recordType = row
                .querySelector(".record-type")
                .textContent
                .trim();

            const matchesSearch =
                recordText.includes(searchValue);

            const matchesFilter =
                filterValue === "all" ||
                recordType === filterValue;

            if (matchesSearch && matchesFilter) {

                row.style.display = "";
                visibleRecords++;

            } else {

                row.style.display = "none";

            }

        });

        noResultsRow.hidden = visibleRecords !== 0;

    }

    // Search as the Patient Types

    recordSearch.addEventListener("input", filterRecords);

    // Filter by Record Type

    recordFilter.addEventListener("change", filterRecords);

    filterRecords();

}

// =====================================
// MEDICAL RECORD MODAL SYSTEM
// =====================================

const recordModal = document.getElementById("recordModal");

if (recordModal) {

    const medicalRecords = {

        1: {
            id: "CPH-0001",
            title: "Annual Physical",
            provider: "Dr. Emily Carter",
            date: "November 12, 2026",
            summary: "Patient attended a routine annual wellness examination. Medical history and routine screening information were reviewed.",
            notes: "Routine follow-up recommended."
        },

        2: {
            id: "CPH-0002",
            title: "Follow-up Visit",
            provider: "Dr. Michael Reed",
            date: "October 24, 2026",
            summary: "Patient attended a scheduled follow-up appointment to discuss previous examination findings.",
            notes: "Previous visit documentation reviewed with the patient."
        },

        3: {
            id: "CPH-0003",
            title: "Blood Test Report",
            provider: "Dr. Olivia Bennett",
            date: "September 16, 2026",
            summary: "Routine laboratory testing was completed and the report was added to the patient's medical records.",
            notes: "Laboratory report reviewed and documented."
        },

        4: {
            id: "CPH-0004",
            title: "Physical Examination",
            provider: "Dr. Emily Carter",
            date: "August 5, 2026",
            summary: "Patient completed a general physical examination and medical history review.",
            notes: "Examination findings documented in the patient record."
        }

    };

    let selectedRecord = null;

    // Open Medical Record

    document.querySelectorAll(".view-record-btn")
        .forEach(function (button) {

            button.addEventListener("click", function () {

                const recordId = button.dataset.record;

                selectedRecord = medicalRecords[recordId];

                if (!selectedRecord) return;

                document.getElementById("modalTitle")
                    .textContent = selectedRecord.title;

                document.getElementById("modalRecordId")
                    .textContent = selectedRecord.id;

                document.getElementById("modalProvider")
                    .textContent = selectedRecord.provider;

                document.getElementById("modalDate")
                    .textContent = selectedRecord.date;

                document.getElementById("modalSummary")
                    .textContent = selectedRecord.summary;

                document.getElementById("modalNotes")
                    .textContent = selectedRecord.notes;

                recordModal.showModal();

            });

        });

    // Close Medical Record

    document.getElementById("closeModal")
        .addEventListener("click", function () {

            recordModal.close();

        });

    // Download Medical Record

    document.getElementById("downloadRecord")
        .addEventListener("click", function () {

            if (!selectedRecord) return;

            const documentContent = `
CLEARPOINT HEALTH
PATIENT MEDICAL RECORD

Patient: ${patientProfile.firstName} ${patientProfile.lastName}
Record ID: ${selectedRecord.id}
Record: ${selectedRecord.title}
Provider: ${selectedRecord.provider}
Date: ${selectedRecord.date}

VISIT SUMMARY

${selectedRecord.summary}

PROVIDER NOTES

${selectedRecord.notes}

DISCLAIMER:
This document contains fictional medical information
for demonstration purposes only.
            `;

            const file = new Blob(
                [documentContent],
                { type: "text/plain;charset=utf-8" }
            );

            const fileURL = URL.createObjectURL(file);

            const downloadLink = document.createElement("a");

            downloadLink.href = fileURL;

            downloadLink.download =
                selectedRecord.id + "-Medical-Record.txt";

            document.body.appendChild(downloadLink);

            downloadLink.click();

            downloadLink.remove();

            setTimeout(function () {
                URL.revokeObjectURL(fileURL);
            }, 1000);

        });

}


// =====================================
// LAB RESULTS SYSTEM
// =====================================

const labFilter = document.getElementById("labFilter");
const labCards = document.querySelectorAll(".lab-card");

if (labFilter && labCards.length > 0) {

    // Calculate Reference Range Positions

    document.querySelectorAll(".range-bar")
        .forEach(function (bar) {

            const value = Number(bar.dataset.value);
            const low = Number(bar.dataset.low);
            const high = Number(bar.dataset.high);

            const marker = bar.querySelector(".range-marker");

            const result = bar.closest(".lab-result");

            const status = result.querySelector(".result-normal");

            // Calculate Marker Position

            const range = high - low;

            const position = 20 + ((value - low) / range) * 60;

            const safePosition = Math.max(
                0, Math.min(100, position)
            );

            // Determine Result Status

            if (value < low) {

                status.textContent = "Low";
                status.classList.add("result-abnormal");
                marker.classList.add("marker-abnormal");

            } else if (value > high) {

                status.textContent = "High";
                status.classList.add("result-abnormal");
                marker.classList.add("marker-abnormal");

            } else {

                status.textContent = "Within range";

            }

            // Animate Marker Position

            setTimeout(function () {

                marker.style.left = safePosition + "%";

            }, 200);

        });

    // Filter Laboratory Reports

    labFilter.addEventListener("change", function () {

        const selectedType = labFilter.value;

        labCards.forEach(function (card) {

            if (
                selectedType === "all" ||
                card.dataset.type === selectedType
            ) {

                card.style.display = "";

            } else {

                card.style.display = "none";

            }

        });

    });

    // Download Laboratory Reports

    document.querySelectorAll(".lab-download-btn")
        .forEach(function (button) {

            button.addEventListener("click", function () {

                const card = button.closest(".lab-card");

                const title = card.querySelector(
                    ".lab-card-header h2"
                ).textContent;

                const details = card.querySelector(
                    ".lab-card-header p"
                ).textContent;

              
let reportContent = `
CLEARPOINT HEALTH
LABORATORY REPORT

Patient: ${patientProfile.firstName} ${patientProfile.lastName}
Report: ${title}
${details}

=====================================

`;

                card.querySelectorAll(".lab-result")
                    .forEach(function (result) {

                        const testName = result.querySelector(
                            "h3"
                        ).textContent;

                        const value = result.querySelector(
                            ".lab-value"
                        ).textContent.trim();

                        const reference = result.querySelector(
                            ".reference-range"
                        ).textContent.trim();

                        const status = result.querySelector(
                            ".result-normal"
                        ).textContent;

                        reportContent += `
Test: ${testName}
Result: ${value}
${reference}
Status: ${status}

-------------------------------------

`;

                    });

                reportContent += `
DISCLAIMER:

All laboratory results are fictional.
Reference ranges are illustrative.
This report is for demonstration purposes only.
`;

                const file = new Blob(
                    [reportContent],
                    { type: "text/plain;charset=utf-8" }
                );

                const fileURL = URL.createObjectURL(file);

                const downloadLink = document.createElement("a");

                downloadLink.href = fileURL;

                downloadLink.download =
                    button.dataset.report.toUpperCase() +
                    "-Lab-Report.txt";

                document.body.appendChild(downloadLink);

                downloadLink.click();

                downloadLink.remove();

                setTimeout(function () {

                    URL.revokeObjectURL(fileURL);

                }, 1000);

            });

        });

}

// =====================================
// PRESCRIPTION MANAGEMENT SYSTEM
// =====================================

const prescriptionSearch =
    document.getElementById("prescriptionSearch");

const prescriptionFilter =
    document.getElementById("prescriptionFilter");

const prescriptionCards =
    document.querySelectorAll(".prescription-card");

const pendingRefillCount =
    document.getElementById("pendingRefillCount");

if (prescriptionSearch && prescriptionFilter && pendingRefillCount) {

    let refillRequests = [];

    // Load Saved Refill Requests

    try {

        const savedRefills =
            localStorage.getItem("clearpointRefills");

        if (savedRefills !== null) {

            refillRequests = JSON.parse(savedRefills);

        }

    } catch (error) {

        console.warn("Unable to load refill requests.");

    }

    // Save Refill Requests

    function saveRefillRequests() {

        try {

            localStorage.setItem(
                "clearpointRefills",
                JSON.stringify(refillRequests)
            );

            return true;

        } catch (error) {

            return false;

        }

    }

    // Update Prescription Status

    function updateRefillStatus() {

        pendingRefillCount.textContent =
            refillRequests.length;

        prescriptionCards.forEach(function (card) {

            const prescriptionId = card.dataset.id;

            const request = refillRequests.find(
                item => item.id === prescriptionId
            );

            if (request && card.dataset.status === "active") {

                const button = card.querySelector(".refill-btn");

                const status = card.querySelector(
                    ".prescription-active"
                );

                const message = card.querySelector(
                    ".refill-message"
                );

                button.disabled = true;

                button.textContent = "Refill Request Pending";

                status.textContent = "Refill Pending";

                status.classList.add("prescription-pending");

                message.style.color = "#a16207";

                message.textContent =
                    "Your simulated refill request is awaiting provider review.";

            }

        });

    }

    // Search and Filter Prescriptions

    function filterPrescriptions() {

        const searchValue =
            prescriptionSearch.value.toLowerCase().trim();

        const filterValue = prescriptionFilter.value;

        let visiblePrescriptions = 0;

        prescriptionCards.forEach(function (card) {

            const cardText = card.textContent.toLowerCase();

            const matchesSearch =
                cardText.includes(searchValue);

            const matchesFilter =
                filterValue === "all" ||
                card.dataset.status === filterValue;

            if (matchesSearch && matchesFilter) {

                card.style.display = "";

                visiblePrescriptions++;

            } else {

                card.style.display = "none";

            }

        });

        document.getElementById("noPrescriptions").hidden =
            visiblePrescriptions !== 0;

    }

    prescriptionSearch.addEventListener(
        "input",
        filterPrescriptions
    );

    prescriptionFilter.addEventListener(
        "change",
        filterPrescriptions
    );

    // Request Prescription Refill

    document.querySelectorAll(".refill-btn[data-prescription]")
        .forEach(function (button) {

            button.addEventListener("click", function () {

                const prescriptionId =
                    button.dataset.prescription;

                const card = button.closest(
                    ".prescription-card"
                );

                const medicationName = card.querySelector(
                    ".medication-title h2"
                ).textContent;

                // Prevent Duplicate Requests

                const existingRequest = refillRequests.some(
                    item => item.id === prescriptionId
                );

                if (existingRequest) return;

                // Confirm Refill Request

                const confirmed = confirm(
                    "Would you like to request a refill for " +
                    medicationName + "?"
                );

                if (!confirmed) return;

                // Create Refill Request

                const newRequest = {

                    id: prescriptionId,

                    medication: medicationName,

                    date: new Date().toISOString(),

                    status: "Pending"

                };

                refillRequests.push(newRequest);

                const saved = saveRefillRequests();

                updateRefillStatus();

                if (saved) {

                    alert(
                        "Simulated refill request submitted successfully!"
                    );

                } else {

                    alert(
                        "Refill requested, but changes could not be saved."
                    );

                }

            });

        });

    // Initialize Prescription Page

    updateRefillStatus();

    filterPrescriptions();

}

// =====================================
// PATIENT MESSAGING SYSTEM
// =====================================

const messagesList = document.getElementById("messagesList");

if (messagesList) {

    const messageModal = document.getElementById("messageModal");
    const composeModal = document.getElementById("composeModal");
    const composeForm = document.getElementById("composeForm");
    const messageSearch = document.getElementById("messageSearch");

    let currentFolder = "inbox";
    let selectedMessage = null;

    // Default Patient Messages

    let messages = [
        {
            id: 1,
            sender: "Dr. Emily Carter",
            initials: "EC",
            subject: "Welcome to ClearPoint Health",
            body: "Hello Sarah,\n\nWelcome to your ClearPoint Health patient portal! You can use this portal to manage appointments, review medical records, and contact your healthcare team.\n\nThank you,\nDr. Emily Carter",
            date: "2026-12-14T09:00:00",
            folder: "inbox",
            unread: true
        },
        {
            id: 2,
            sender: "Dr. Michael Reed",
            initials: "MR",
            subject: "Laboratory Results Available",
            body: "Hello Sarah,\n\nYour fictional laboratory report is now available in the Lab Results section of your patient portal.\n\nBest regards,\nDr. Michael Reed",
            date: "2026-12-12T10:00:00",
            folder: "inbox",
            unread: true
        },
        {
            id: 3,
            sender: "ClearPoint Pharmacy",
            initials: "CP",
            subject: "Prescription Information",
            body: "Hello Sarah,\n\nYou can manage your medications and submit simulated refill requests through the Prescriptions section.\n\nThank you,\nClearPoint Pharmacy",
            date: "2026-12-10T11:00:00",
            folder: "inbox",
            unread: true
        }
    ];

    // Load Saved Messages

    try {

        const savedMessages =
            localStorage.getItem("clearpointMessages");

        if (savedMessages !== null) {
            messages = JSON.parse(savedMessages);
        }

    } catch (error) {

        console.warn("Unable to load messages.");

    }

    // Save Messages

    function saveMessages() {

        try {

            localStorage.setItem(
                "clearpointMessages",
                JSON.stringify(messages)
            );

        } catch (error) {

            alert("Messages could not be saved.");

        }

    }

    // Update Message Counters

    function updateMessageCounts() {
        updateSidebarUnreadCount();

        document.getElementById("unreadCount").textContent =
            messages.filter(message =>
                message.folder === "inbox" &&
                message.unread
            ).length;

        document.getElementById("sentCount").textContent =
            messages.filter(message =>
                message.folder === "sent"
            ).length;

        document.getElementById("archivedCount").textContent =
            messages.filter(message =>
                message.folder === "archived"
            ).length;

    }

    // Display Messages

    function displayMessages() {

        messagesList.innerHTML = "";

        const searchValue =
            messageSearch.value.toLowerCase().trim();

        const filteredMessages = messages
            .filter(message => {

                const searchableText =
                    message.sender + " " +
                    message.subject + " " +
                    message.body;

                return message.folder === currentFolder &&
                    searchableText.toLowerCase()
                        .includes(searchValue);

            })
            .sort((a, b) =>
                new Date(b.date) - new Date(a.date)
            );

        // Empty Message State

        if (filteredMessages.length === 0) {

            messagesList.innerHTML = `
                <div class="empty-messages">
                    <h3>No messages found</h3>
                    <p>There are no matching messages in this folder.</p>
                </div>
            `;

        }

        filteredMessages.forEach(function (message) {

            const row = document.createElement("button");

            row.type = "button";

            row.className = message.unread
                ? "message-row unread"
                : "message-row";

            row.innerHTML = `
                <div class="sender-avatar"></div>

                <div class="message-info">
                    <h3></h3>
                    <h4></h4>
                    <p></p>
                </div>

                <div class="message-meta">
                    <span class="message-date"></span>
                </div>
            `;

            row.querySelector(".sender-avatar").textContent =
                message.initials;

            row.querySelector("h3").textContent =
                message.folder === "sent"
                    ? "To: " + message.sender
                    : message.sender;

            row.querySelector("h4").textContent =
                message.subject;

            row.querySelector(".message-info p").textContent =
                message.body.replace(/\s+/g, " ");

            row.querySelector(".message-date").textContent =
                new Date(message.date).toLocaleDateString(
                    "en-US",
                    {
                        month: "short",
                        day: "numeric"
                    }
                );

            if (message.unread) {

                const dot = document.createElement("span");

                dot.className = "unread-dot";

                row.querySelector(".message-meta")
                    .appendChild(dot);

            }

            row.addEventListener("click", function () {

                openMessage(message);

            });

            messagesList.appendChild(row);

        });

        updateMessageCounts();

    }

    // Open and Read Message

    function openMessage(message) {

        selectedMessage = message;

        message.unread = false;

        saveMessages();

        document.getElementById("messageModalSubject")
            .textContent = message.subject;

        document.getElementById("messageModalSender")
            .textContent = message.folder === "sent"
                ? "To: " + message.sender
                : "From: " + message.sender;

        document.getElementById("messageModalDate")
            .textContent = new Date(message.date)
                .toLocaleString();

        document.getElementById("messageModalBody")
            .textContent = message.body;

        document.getElementById("replyBtn").hidden =
            message.folder === "sent" ||
            message.folder === "archived";

        document.getElementById("archiveBtn").hidden =
            message.folder === "archived" ||
            message.folder === "sent";

        messageModal.showModal();

        displayMessages();

    }

    // Switch Message Folders

    document.querySelectorAll(".message-tab")
        .forEach(function (tab) {

            tab.addEventListener("click", function () {

                document.querySelectorAll(".message-tab")
                    .forEach(item =>
                        item.classList.remove("active")
                    );

                tab.classList.add("active");

                currentFolder = tab.dataset.folder;

                messageSearch.value = "";

                displayMessages();

            });

        });

    // Search Messages

    messageSearch.addEventListener(
        "input",
        displayMessages
    );

    // Open Compose Window

    document.getElementById("composeBtn")
        .addEventListener("click", function () {

            composeForm.reset();

            composeModal.showModal();

        });

    // Close Modal Windows

    document.getElementById("closeMessageModal")
        .addEventListener("click", function () {

            messageModal.close();

        });

    document.getElementById("closeComposeModal")
        .addEventListener("click", function () {

            composeModal.close();

        });

    // Reply to Message

    document.getElementById("replyBtn")
        .addEventListener("click", function () {

            if (!selectedMessage) return;

            composeForm.reset();

            document.getElementById("messageRecipient")
                .value = selectedMessage.sender;

            document.getElementById("messageSubject")
                .value = "Re: " + selectedMessage.subject;

            messageModal.close();

            composeModal.showModal();

        });

    // Archive Message

    document.getElementById("archiveBtn")
        .addEventListener("click", function () {

            if (!selectedMessage) return;

            const confirmed = confirm(
                "Would you like to archive this message?"
            );

            if (!confirmed) return;

            selectedMessage.folder = "archived";

            selectedMessage.unread = false;

            saveMessages();

            messageModal.close();

            displayMessages();

        });

// Delete Message

document.getElementById("deleteMessageBtn")
    .addEventListener("click", function () {

        if (!selectedMessage) return;

        const confirmed = confirm(
            "Are you sure you want to permanently delete this message?"
        );

        if (!confirmed) return;

        messages = messages.filter(
            message => message.id !== selectedMessage.id
        );

        saveMessages();

        messageModal.close();

        selectedMessage = null;

        displayMessages();

    });

    // Send New Message

    composeForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const recipient =
            document.getElementById("messageRecipient").value;

        const subject =
            document.getElementById("messageSubject").value.trim();

        const content =
            document.getElementById("messageContent").value.trim();

        if (!recipient || !subject || !content) {

            alert("Please complete all message fields.");

            return;

        }

        const newMessage = {

            id: Date.now(),

            sender: recipient,

            initials: "SM",

            subject: subject,

            body: content,

            date: new Date().toISOString(),

            folder: "sent",

            unread: false

        };

        messages.push(newMessage);

        saveMessages();

        composeModal.close();

        composeForm.reset();

        // Automatically Open Sent Folder

        document.querySelectorAll(".message-tab")
            .forEach(function (tab) {

                tab.classList.toggle(
                    "active",
                    tab.dataset.folder === "sent"
                );

            });

        currentFolder = "sent";

        messageSearch.value = "";

        displayMessages();

       showSentNotification();


        // Simulated Automatic Provider Reply

        setTimeout(function () {

            const automaticReply = {

                id: Date.now(),

                sender: recipient,

                initials: recipient
                    .replace("Dr. ", "")
                    .split(" ")
                    .map(word => word.charAt(0))
                    .slice(0, 2)
                    .join(""),

                subject: "Re: " + subject,

                body: `Hello ${patientProfile.firstName},

Thank you for contacting ClearPoint Health.

Your message has been received and is awaiting review.

This is an automated demonstration response.

Thank you,
${recipient}`,

                date: new Date().toISOString(),

                folder: "inbox",

                unread: true

            };

            messages.push(automaticReply);

            saveMessages();

            displayMessages();

            showMessageNotification(recipient);

        }, 5000);

    });


// New Message Notification


function showMessageNotification(sender) {

    let settings = {};

    try {

        settings = JSON.parse(
            localStorage.getItem("clearpointSettings") || "{}"
        );

    } catch (error) {

        console.warn("Unable to load notification settings.");

    }

    // Play Sound Only If Enabled

    if (settings.notificationSounds !== false) {

        const notificationSound =
            new Audio("audio/notification.mp3");

        notificationSound.volume = 0.4;

        notificationSound.play().catch(function (error) {

            console.warn("Notification sound could not play.", error);

        });

    }

    // Skip Visual Notification If Disabled

    if (settings.messageNotifications === false) {

        return;

    }

    const notification = document.createElement("div");

    notification.className = "message-notification";

    notification.setAttribute("role", "status");

    const heading = document.createElement("h3");

    heading.textContent = "New Message Received";

    const description = document.createElement("p");

    description.textContent =
        "You have a new message from " + sender + ".";

    notification.appendChild(heading);

    notification.appendChild(description);

    document.body.appendChild(notification);

    setTimeout(function () {

        notification.remove();

    }, 5000);

}

// Message Sent Notification

function showSentNotification() {

    const notification = document.createElement("div");

    notification.className = "message-notification";

    notification.setAttribute("role", "status");

    notification.innerHTML = `
        <h3>Message Sent Successfully!</h3>
        <p>Your simulated message has been sent.</p>
    `;

    document.body.appendChild(notification);

    setTimeout(function () {

        notification.remove();

    }, 3000);

}
    // Initialize Messaging System

    displayMessages();

}


// =====================================
// DASHBOARD MESSAGE SYNCHRONIZATION
// =====================================

const dashboardUnreadCount =
    document.getElementById("dashboardUnreadCount");

if (dashboardUnreadCount) {

    let unreadMessages = 3;

    try {

        const savedMessages =
            localStorage.getItem("clearpointMessages");

        if (savedMessages !== null) {

            const patientMessages =
                JSON.parse(savedMessages);

            unreadMessages = patientMessages.filter(
                message =>
                    message.folder === "inbox" &&
                    message.unread === true
            ).length;

        }

    } catch (error) {

        console.warn("Unable to load message count.");

    }

    dashboardUnreadCount.textContent = unreadMessages;

}

// =====================================
// PATIENT PROFILE SYSTEM
// =====================================

let patientProfile = {
    firstName: "Sarah",
    lastName: "Mitchell",
    email: "patient@example.com",
    phone: "828-555-0102",
    birthDate: "1995-08-14",
    pharmacy: "ClearPoint Pharmacy",
    picture: ""
};

// Load Saved Patient Profile

try {

    const savedProfile =
        localStorage.getItem("clearpointProfile");

    if (savedProfile) {
        patientProfile = {
            ...patientProfile,
            ...JSON.parse(savedProfile)
        };
    }

} catch (error) {

    console.warn("Unable to load patient profile.");

}

// Display Patient Name and Profile Picture

function updatePatientProfile() {

    const fullName =
        patientProfile.firstName + " " +
        patientProfile.lastName;

    const initials =
        patientProfile.firstName.charAt(0).toUpperCase() +
        patientProfile.lastName.charAt(0).toUpperCase();

    document.querySelectorAll(".patient-profile h4")
        .forEach(function (name) {

            name.textContent = fullName;

        });

    document.querySelectorAll(
        ".profile-avatar, #profilePreview"
    ).forEach(function (avatar) {

        avatar.textContent = initials;

        if (patientProfile.picture) {

            const image = document.createElement("img");

            image.src = patientProfile.picture;
            image.alt = "Patient profile picture";

            avatar.textContent = "";

            avatar.appendChild(image);

        }

    });

    const profileDisplayName =
        document.getElementById("profileDisplayName");

    if (profileDisplayName) {

        profileDisplayName.textContent = fullName;

    }

    const welcomeHeading =
        document.querySelector(".welcome-banner h1");

    if (welcomeHeading) {

        welcomeHeading.textContent =
            "Welcome back, " +
            patientProfile.firstName + "!";

    }

}

updatePatientProfile();

// Profile Form

const profileForm = document.getElementById("profileForm");

if (profileForm) {

    const profileMessage =
        document.getElementById("profileMessage");

    let pendingPicture = patientProfile.picture;

    // Populate Saved Information

    document.getElementById("firstName").value =
        patientProfile.firstName;

    document.getElementById("lastName").value =
        patientProfile.lastName;

    document.getElementById("profileEmail").value =
        patientProfile.email;

    document.getElementById("profilePhone").value =
        patientProfile.phone;

    document.getElementById("birthDate").value =
        patientProfile.birthDate;

    document.getElementById("pharmacy").value =
        patientProfile.pharmacy;

    // Upload Profile Picture

    document.getElementById("profileUpload")
        .addEventListener("change", function (event) {

            const file = event.target.files[0];

            if (!file) return;

            const allowedTypes = [
                "image/jpeg",
                "image/png",
                "image/webp"
            ];

            if (!allowedTypes.includes(file.type)) {

                alert("Please select a JPG, PNG or WEBP image.");

                return;

            }

            if (file.size > 1024 * 1024) {

                alert("Please select an image smaller than 1 MB.");

                return;

            }

            const reader = new FileReader();

            reader.onload = function () {

                pendingPicture = reader.result;

                const preview =
                    document.getElementById("profilePreview");

                const image = document.createElement("img");

                image.src = pendingPicture;
                image.alt = "Profile picture preview";

                preview.textContent = "";

                preview.appendChild(image);

            };

            reader.readAsDataURL(file);

        });

    // Save Profile Changes

    profileForm.addEventListener("submit", function (event) {

        event.preventDefault();

        const firstName =
            document.getElementById("firstName").value.trim();

        const lastName =
            document.getElementById("lastName").value.trim();

        if (!firstName || !lastName) {

            profileMessage.style.color = "#dc2626";

            profileMessage.textContent =
                "Please enter a first and last name.";

            return;

        }

        const updatedProfile = {

            firstName: firstName,

            lastName: lastName,

            email: document.getElementById("profileEmail").value,

            phone: document.getElementById("profilePhone").value,

            birthDate: document.getElementById("birthDate").value,

            pharmacy: document.getElementById("pharmacy").value,

            picture: pendingPicture

        };

        try {

            localStorage.setItem(
                "clearpointProfile",
                JSON.stringify(updatedProfile)
            );

            patientProfile = updatedProfile;

            updatePatientProfile();

            profileMessage.style.color = "#168b83";

            profileMessage.textContent =
                "Profile updated successfully!";

        } catch (error) {

            profileMessage.style.color = "#dc2626";

            profileMessage.textContent =
                "Unable to save profile changes.";

        }

    });

}

// =====================================
// NOTIFICATION SETTINGS
// =====================================

const saveSettingsButton =
    document.getElementById("saveSettings");

if (saveSettingsButton) {

    const settingIds = [
        "notificationSounds",
        "appointmentReminders",
        "messageNotifications",
        "refillReminders"
    ];

    // Load Saved Preferences

    try {

        const savedSettings = JSON.parse(
            localStorage.getItem("clearpointSettings") || "{}"
        );

        settingIds.forEach(function (id) {

            document.getElementById(id).checked =
                savedSettings[id] !== false;

        });

    } catch (error) {

        console.warn("Unable to load preferences.");

    }

    // Save Notification Preferences

    saveSettingsButton.addEventListener("click", function () {

        const settings = {};

        settingIds.forEach(function (id) {

            settings[id] =
                document.getElementById(id).checked;

        });

        const settingsMessage =
            document.getElementById("settingsMessage");

        try {

            localStorage.setItem(
                "clearpointSettings",
                JSON.stringify(settings)
            );

            settingsMessage.style.color = "#168b83";

            settingsMessage.textContent =
                "Notification preferences saved successfully!";

        } catch (error) {

            settingsMessage.style.color = "#dc2626";

            settingsMessage.textContent =
                "Unable to save preferences.";

        }

    });

}

// =====================================
// SIDEBAR NAVIGATION ICONS
// =====================================

const navigationIcons = {

    "Dashboard": `
        <rect x="3" y="3" width="7" height="7" rx="1"/>
        <rect x="14" y="3" width="7" height="7" rx="1"/>
        <rect x="14" y="14" width="7" height="7" rx="1"/>
        <rect x="3" y="14" width="7" height="7" rx="1"/>
    `,

    "Appointments": `
        <rect x="3" y="5" width="18" height="16" rx="2"/>
        <path d="M16 3v4M8 3v4M3 10h18"/>
        <path d="M8 15h2M14 15h2"/>
    `,

    "Medical Records": `
        <path d="M14 2H6a2 2 0 0 0-2 2v16
        a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
        <path d="M14 2v6h6M8 13h8M8 17h8"/>
    `,

    "Lab Results": `
        <path d="M9 3h6M10 3v7L4 19
        a1 1 0 0 0 1 2h14a1 1 0 0 0 1-2l-6-9V3"/>
        <path d="M7 15h10"/>
    `,

    "Prescriptions": `
        <path d="M8 4a5.7 5.7 0 0 0-4 4l12 12
        a5.7 5.7 0 0 0 4-8L12 4a5.7 5.7 0 0 0-4 0z"/>
        <path d="M8 16l8-8"/>
    `,

    "Messages": `
        <rect x="3" y="5" width="18" height="14" rx="2"/>
        <path d="m3 7 9 6 9-6"/>
    `,

    "My Profile": `
        <circle cx="12" cy="8" r="4"/>
        <path d="M4 21v-2a8 8 0 0 1 16 0v2"/>
    `,

    "Sign out": `
        <path d="M10 17l5-5-5-5M15 12H3"/>
        <path d="M14 3h5a2 2 0 0 1 2 2v14
        a2 2 0 0 1-2 2h-5"/>
    `

};

// Add Icons to Navigation Links

document.querySelectorAll(
    ".sidebar-nav a, .logout-btn"
).forEach(function (link) {

    const label = link.textContent.trim();

    const icon = navigationIcons[label];

    if (!icon) return;

    link.innerHTML = `
        <svg class="nav-icon"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            stroke-width="1.7"
            stroke-linecap="round"
            stroke-linejoin="round"
            aria-hidden="true">

            ${icon}

        </svg>

        <span class="nav-text">${label}</span>
    `;

    if (label === "Messages") {

        const indicator = document.createElement("span");

        indicator.className = "sidebar-message-count";

        indicator.hidden = true;

        link.appendChild(indicator);

    }

});

// =====================================
// SIDEBAR UNREAD MESSAGE INDICATOR
// =====================================

function updateSidebarUnreadCount() {

    let unread = 3;

    try {

        const saved = localStorage.getItem(
            "clearpointMessages"
        );

        if (saved !== null) {

            const savedMessages = JSON.parse(saved);

            unread = savedMessages.filter(message =>
                message.folder === "inbox" &&
                message.unread === true
            ).length;

        }

    } catch (error) {

        console.warn("Unable to load unread messages.");

    }

    document.querySelectorAll(".sidebar-message-count")
        .forEach(function (indicator) {

            indicator.textContent = unread;

            indicator.hidden = unread === 0;

        });

}

updateSidebarUnreadCount();


// =====================================
// SHOW AND HIDE PASSWORD
// =====================================

const togglePassword =
    document.getElementById("togglePassword");

if (togglePassword) {

    togglePassword.addEventListener("click", function () {

        const passwordInput =
            document.getElementById("password");

        const isHidden =
            passwordInput.type === "password";

        passwordInput.type =
            isHidden ? "text" : "password";

        togglePassword.textContent =
            isHidden ? "Hide" : "Show";

        togglePassword.setAttribute(
            "aria-label",
            isHidden ? "Hide password" : "Show password"
        );

    });

}


// Automatically Fill Demo Credentials

const fillDemoBtn =
    document.getElementById("fillDemoBtn");

if (fillDemoBtn) {

    fillDemoBtn.addEventListener("click", function () {

        document.getElementById("email").value =
            "patient@example.com";

        document.getElementById("password").value =
            "Patient123!";

    });

}
// Display Updated Patient Name in Medical Records

const modalPatientName =
    document.getElementById("modalPatientName");

if (modalPatientName) {

    modalPatientName.textContent =
        patientProfile.firstName + " " +
        patientProfile.lastName;

}


// =====================================
// RESET DEMO DATA
// =====================================

const resetDemoBtn =
    document.getElementById("resetDemoBtn");

if (resetDemoBtn) {

    resetDemoBtn.addEventListener("click", function () {

        const confirmed = confirm(
            "Are you sure you want to reset all ClearPoint Health demo data? This action cannot be undone."
        );

        if (!confirmed) return;

        const demoKeys = [
            "clearpointAppointments",
            "clearpointRefills",
            "clearpointMessages",
            "clearpointProfile",
            "clearpointSettings"
        ];

        try {

            demoKeys.forEach(function (key) {

                localStorage.removeItem(key);

            });

            window.location.href = "index.html";

        } catch (error) {

            alert("Unable to reset demo data.");

        }

    });

}
