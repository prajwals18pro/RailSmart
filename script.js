// ==========================================
// RAILSMART 5.0
// ONE TRAIN - MULTIPLE STATIONS
// DATA STRUCTURES: ARRAY + FIFO QUEUE
// ==========================================

const TOTAL_SEATS = 4;

const railSmartTrains = [
    {
        id: "RS101",
        name: "RailSmart Express",
        number: "12601",
        departure: "06:00 AM",
        arrival: "09:00 PM",
        duration: "15 Hours",
        fare: 250,
        status: "On Time"
    }
];

const stations = [
    "Mysuru",
    "Mandya",
    "Maddur",
    "Ramanagara",
    "Bengaluru",
    "Tumakuru",
    "Arsikere",
    "Hassan",
    "Mangaluru"
];

let confirmedPassengers = [];
let waitingQueue = [];
let cancellationHistory = [];
let dsaOperationHistory = [];

let selectedTrain = railSmartTrains[0];
let selectedJourneyDate = "";

// ==========================================
// SAFE DISPLAY
// ==========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&": "&amp;",
        "<": "&lt;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    })[char]);
}

// ==========================================
// STORAGE
// ==========================================

function saveData() {

    localStorage.setItem(
        "railsmart_confirmed",
        JSON.stringify(confirmedPassengers)
    );

    localStorage.setItem(
        "railsmart_waiting",
        JSON.stringify(waitingQueue)
    );

    localStorage.setItem(
        "railsmart_cancelled",
        JSON.stringify(cancellationHistory)
    );

    renderDSAVisualizer();
}

function loadData() {

    try {

        confirmedPassengers = JSON.parse(
            localStorage.getItem("railsmart_confirmed") || "[]"
        );

        waitingQueue = JSON.parse(
            localStorage.getItem("railsmart_waiting") || "[]"
        );

        cancellationHistory = JSON.parse(
            localStorage.getItem("railsmart_cancelled") || "[]"
        );

        if (!Array.isArray(confirmedPassengers))
            confirmedPassengers = [];

        if (!Array.isArray(waitingQueue))
            waitingQueue = [];

        if (!Array.isArray(cancellationHistory))
            cancellationHistory = [];

        // Keep only the new single train's bookings.
        confirmedPassengers = confirmedPassengers.filter(
            p => p.trainId === "RS101"
        );

        waitingQueue = waitingQueue.filter(
            p => p.trainId === "RS101"
        );

        // Reassign seats if old test data exceeded capacity.
        if (confirmedPassengers.length > TOTAL_SEATS) {

            const extraPassengers =
                confirmedPassengers.splice(TOTAL_SEATS);

            extraPassengers.forEach(p => {
                p.status = "WAITING";
                delete p.seatNumber;
                waitingQueue.unshift(p);
            });
        }

        confirmedPassengers.forEach((p, i) => {
            p.seatNumber = i + 1;
            p.status = "CONFIRMED";
        });

        updateWaitingNumbers();

    } catch (error) {

        confirmedPassengers = [];
        waitingQueue = [];
        cancellationHistory = [];

        console.error(error);
    }

    saveData();
}

// ==========================================
// DSA OPERATION LOG
// ==========================================

function recordDSAOperation(message) {

    dsaOperationHistory.unshift({
        message,
        time: new Date().toLocaleTimeString()
    });

    dsaOperationHistory =
        dsaOperationHistory.slice(0, 10);

    renderDSAOperations();
}

// ==========================================
// ARRAY VISUALIZER
// ==========================================

function renderPassengerArray() {

    const box = document.getElementById("arrayVisualizer");

    if (!box) return;

    if (!confirmedPassengers.length) {

        box.innerHTML =
            "<p>No confirmed passengers. Array is empty.</p>";

        return;
    }

    box.innerHTML = confirmedPassengers.map((p, i) => `

        <div class="dsa-node dsa-array-node">

            <strong>INDEX [${i}]</strong>

            <hr>

            <b>${escapeHTML(p.name)}</b>

            <small>PNR: ${escapeHTML(p.pnr)}</small>

            <small>Route: ${escapeHTML(p.from)} → ${escapeHTML(p.to)}</small>

            <small>Seat: ${p.seatNumber}</small>

            <span>CONFIRMED</span>

        </div>

    `).join("");
}

// ==========================================
// FIFO QUEUE VISUALIZER
// ==========================================

function renderPassengerQueue() {

    const box = document.getElementById("queueVisualizer");

    if (!box) return;

    if (!waitingQueue.length) {

        box.innerHTML =
            "<p>Waiting Queue is empty.</p>";

        return;
    }

    box.innerHTML = waitingQueue.map((p, i) => `

        <div class="dsa-node dsa-queue-node">

            <strong>
                ${i === 0 ? "FRONT" :
                i === waitingQueue.length - 1 ? "REAR" : "QUEUE NODE"}
            </strong>

            <hr>

            <b>${escapeHTML(p.name)}</b>

            <small>PNR: ${escapeHTML(p.pnr)}</small>

            <small>Waiting: WL ${p.waitingNumber}</small>

            <small>${escapeHTML(p.from)} → ${escapeHTML(p.to)}</small>

            <span>WAITING</span>

        </div>

    `).join('<span class="dsa-arrow"> → </span>');
}

// ==========================================
// DSA OPERATIONS
// ==========================================

function renderDSAOperations() {

    const box = document.getElementById("dsaOperationLog");

    if (!box) return;

    box.innerHTML = dsaOperationHistory.length

        ? dsaOperationHistory.map(x => `

            <div class="dsa-log-row">

                <time>${escapeHTML(x.time)}</time>

                ${escapeHTML(x.message)}

            </div>

        `).join("")

        : "Waiting for booking and cancellation operations...";
}

// ==========================================
// MAIN DSA VISUALIZER
// ==========================================

function renderDSAVisualizer() {

    renderPassengerArray();

    renderPassengerQueue();

    renderDSAOperations();

    const stats =
        document.getElementById("dsaVisualizerStats");

    if (stats) {

        stats.innerHTML = `

            <b>Confirmed:</b> ${confirmedPassengers.length}

            |

            <b>Waiting:</b> ${waitingQueue.length}

            |

            <b>Cancelled:</b> ${cancellationHistory.length}

        `;
    }
}

// ==========================================
// PNR GENERATION
// ==========================================

function generatePNR() {

    let pnr;

    do {

        pnr =
            "RS" + Math.floor(100000 + Math.random() * 900000);

    } while (searchPassenger(pnr));

    return pnr;
}

function searchPassenger(pnr) {

    const key = String(pnr || "").trim().toLowerCase();

    return [
        ...confirmedPassengers,
        ...waitingQueue
    ].find(p =>
        String(p.pnr).toLowerCase() === key
    ) || null;
}

// ==========================================
// SEAT MANAGEMENT
// ==========================================

function getAvailableSeats() {

    return Math.max(
        0,
        TOTAL_SEATS - confirmedPassengers.length
    );
}

function getTrainConfirmedCount() {

    return confirmedPassengers.length;
}

function getTrainWaitingCount() {

    return waitingQueue.length;
}

// ==========================================
// STATION VALIDATION
// ==========================================

function getStationIndex(station) {

    return stations.findIndex(
        s => s.toLowerCase() ===
        String(station).trim().toLowerCase()
    );
}

function validateJourney(from, to) {

    const fromIndex = getStationIndex(from);

    const toIndex = getStationIndex(to);

    if (fromIndex === -1 || toIndex === -1) {

        return {
            valid: false,
            message: "Please select valid stations."
        };
    }

    if (fromIndex >= toIndex) {

        return {
            valid: false,
            message: "Destination must come after boarding station."
        };
    }

    return {
        valid: true
    };
}

// ==========================================
// BOOKING SYSTEM
// ==========================================

function bookTicket(name, age, from, to, journeyDate) {

    name = String(name || "").trim();

    age = Number(age);

    if (!name || !age || !from || !to) {

        return {
            success: false,
            message: "Please enter all passenger details."
        };
    }

    if (!Number.isInteger(age) || age < 1 || age > 120) {

        return {
            success: false,
            message: "Please enter a valid age."
        };
    }

    const journey = validateJourney(from, to);

    if (!journey.valid) {

        return {
            success: false,
            message: journey.message
        };
    }

    const passenger = {

        name,
        age,

        train: "RailSmart Express",

        trainId: "RS101",

        trainNumber: "12601",

        from,
        to,

        pnr: generatePNR(),

        journeyDate: journeyDate || "",

        fare: 250,

        status: "",

        bookingDate: new Date().toISOString()
    };

    // ARRAY INSERTION

    if (getAvailableSeats() > 0) {

        passenger.status = "CONFIRMED";

        passenger.seatNumber =
            confirmedPassengers.length + 1;

        confirmedPassengers.push(passenger);

        recordDSAOperation(
            `ARRAY INSERTION: ${name} added at index ${confirmedPassengers.length - 1}.`
        );

        saveData();

        return {
            success: true,
            message: "Ticket Confirmed!",
            passenger
        };
    }

    // QUEUE ENQUEUE

    passenger.status = "WAITING";

    passenger.waitingNumber =
        waitingQueue.length + 1;

    waitingQueue.push(passenger);

    recordDSAOperation(
        `QUEUE ENQUEUE: ${name} joined the waiting queue at position ${passenger.waitingNumber}.`
    );

    saveData();

    return {
        success: true,
        message: "Added to Waiting List!",
        passenger
    };
}

// ==========================================
// UPDATE WAITING NUMBERS
// ==========================================

function updateWaitingNumbers() {

    waitingQueue.forEach((p, i) => {

        p.waitingNumber = i + 1;

        p.status = "WAITING";

        delete p.seatNumber;

    });
}

// ==========================================
// CANCELLATION + FIFO PROMOTION
// ==========================================

function cancelTicket(pnr) {

    pnr = String(pnr || "").trim().toLowerCase();

    const confirmedIndex =
        confirmedPassengers.findIndex(
            p => String(p.pnr).toLowerCase() === pnr
        );

    // CANCEL CONFIRMED PASSENGER

    if (confirmedIndex !== -1) {

        const cancelledPassenger =
            confirmedPassengers.splice(confirmedIndex, 1)[0];

        cancellationHistory.push({

            ...cancelledPassenger,

            cancelledAt: new Date().toLocaleString(),

            type: "CONFIRMED TICKET"

        });

        recordDSAOperation(
            `ARRAY DELETION: ${cancelledPassenger.name}'s ticket cancelled.`
        );

        // UPDATE SEAT NUMBERS

        confirmedPassengers.forEach((p, i) => {

            p.seatNumber = i + 1;

        });

        // FIFO DEQUEUE

        if (waitingQueue.length > 0) {

            const nextPassenger = waitingQueue.shift();

            nextPassenger.status = "CONFIRMED";

            nextPassenger.seatNumber =
                confirmedPassengers.length + 1;

            delete nextPassenger.waitingNumber;

            confirmedPassengers.push(nextPassenger);

            recordDSAOperation(
                `FIFO DEQUEUE + PROMOTION: ${nextPassenger.name} moved from Queue to Array.`
            );
        }

        updateWaitingNumbers();

        saveData();

        return {

            success: true,

            message: "Ticket cancelled successfully!",

            passenger: cancelledPassenger

        };
    }

    // CANCEL WAITING PASSENGER

    const waitingIndex =
        waitingQueue.findIndex(
            p => String(p.pnr).toLowerCase() === pnr
        );

    if (waitingIndex !== -1) {

        const cancelledPassenger =
            waitingQueue.splice(waitingIndex, 1)[0];

        cancellationHistory.push({

            ...cancelledPassenger,

            cancelledAt: new Date().toLocaleString(),

            type: "WAITING LIST"

        });

        recordDSAOperation(
            `QUEUE DELETION: ${cancelledPassenger.name} removed from Queue.`
        );

        updateWaitingNumbers();

        saveData();

        return {

            success: true,

            message: "Waiting-list ticket cancelled!",

            passenger: cancelledPassenger

        };
    }

    return {

        success: false,

        message: "PNR not found!"

    };
}

// ==========================================
// DIGITAL TICKET
// ==========================================

function renderDigitalTicket(passenger, targetId) {

    if (!passenger) return;

    const target = document.getElementById(
        targetId || "output"
    );

    if (!target) return;

    const seatDetails =
        passenger.status === "CONFIRMED"

        ? "Seat " + passenger.seatNumber

        : "Waiting List " + passenger.waitingNumber;

    const statusColor =
        passenger.status === "CONFIRMED"
        ? "#15803d"
        : "#b45309";

    target.innerHTML = `

        <div class="railsmart-ticket" id="railSmartPrintableTicket">

            <div style="
                background:linear-gradient(120deg,#155eef,#10234d);
                color:white;
                padding:24px;
                border-radius:14px 14px 0 0">

                <h2>🚆 RAILSMART</h2>

                <p>OFFICIAL DEMO E-TICKET</p>

                <h3>PNR: ${escapeHTML(passenger.pnr)}</h3>

            </div>

            <div style="
                background:white;
                padding:25px;
                border:1px solid #dbe4f0">

                <h2 style="color:${statusColor}">

                    ${escapeHTML(passenger.status)}

                </h2>

                <h3>${seatDetails}</h3>

                <hr>

                <h3>Passenger Information</h3>

                <p><b>Name:</b> ${escapeHTML(passenger.name)}</p>

                <p><b>Age:</b> ${passenger.age}</p>

                <p><b>PNR:</b> ${escapeHTML(passenger.pnr)}</p>

                <hr>

                <h3>Journey Information</h3>

                <p><b>Train:</b> RailSmart Express</p>

                <p><b>Train Number:</b> 12601</p>

                <p><b>From:</b> ${escapeHTML(passenger.from)}</p>

                <p><b>To:</b> ${escapeHTML(passenger.to)}</p>

                <p><b>Journey Date:</b> ${escapeHTML(passenger.journeyDate)}</p>

                <p><b>Fare:</b> ₹${passenger.fare}</p>

                <button type="button" onclick="printRailSmartTicket()">

                    🖨️ Print / Save as PDF

                </button>

                <p style="font-size:12px;background:#edf4ff;padding:12px">

                    Academic project demonstration ticket.
                    Not valid for travel.

                </p>

            </div>

        </div>

    `;
}

// ==========================================
// PRINT TICKET
// ==========================================

function printRailSmartTicket() {

    const ticket = document.getElementById(
        "railSmartPrintableTicket"
    );

    if (!ticket) {

        alert("Please open a ticket first.");

        return;
    }

    const win = window.open("", "_blank");

    if (!win) {

        alert("Please allow pop-ups.");

        return;
    }

    win.document.write(`

        <!DOCTYPE html>

        <html>

        <head>

            <title>RailSmart Ticket</title>

            <meta name="viewport" content="width=device-width, initial-scale=1">

            <style>

                body {
                    font-family: Arial;
                    padding: 20px;
                }

                button {
                    display: none;
                }

            </style>

        </head>

        <body>

            ${ticket.outerHTML}

            <script>

                window.onload = function() {
                    window.print();
                };

            <\/script>

        </body>

        </html>

    `);

    win.document.close();
}

// ==========================================
// TRAIN SEARCH
// ==========================================

const searchForm = document.getElementById("searchForm");

if (searchForm) {

    searchForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const from = document.getElementById("from").value;

        const to = document.getElementById("to").value;

        const date = document.getElementById("journeyDate").value;

        const result = document.getElementById("searchResult");

        if (!from || !to || !date) {

            result.innerHTML =
                "<p>Please enter all journey details.</p>";

            return;
        }

        const journey = validateJourney(from, to);

        if (!journey.valid) {

            result.innerHTML =
                `<p>${escapeHTML(journey.message)}</p>`;

            return;
        }

        selectedJourneyDate = date;

        result.innerHTML = `

            <div style="
                background:white;
                padding:22px;
                margin-top:20px;
                border-radius:14px">

                <h2>🚆 Available Train</h2>

                <h3>RailSmart Express</h3>

                <p>Train Number: 12601</p>

                <p>${escapeHTML(from)} → ${escapeHTML(to)}</p>

                <p>Departure: 06:00 AM</p>

                <p>Arrival: 09:00 PM</p>

                <p>Fare: ₹250</p>

                <p>
                    Available Seats:
                    ${getAvailableSeats()}
                </p>

                <button
                    type="button"
                    id="railsmartBookButton">

                    Book This Train

                </button>

            </div>

        `;

        document.getElementById("railsmartBookButton")
            .addEventListener("click", function() {

                showBookingForm(from, to);

            });

    });
}

// ==========================================
// BOOKING FORM
// ==========================================

function showBookingForm(from, to) {

    const result = document.getElementById("searchResult");

    if (!result) return;

    result.innerHTML = `

        <div style="
            background:white;
            padding:25px;
            margin-top:20px;
            border-radius:14px">

            <h2>🎫 Passenger Details</h2>

            <h3>RailSmart Express</h3>

            <p>Train Number: 12601</p>

            <p>${escapeHTML(from)} → ${escapeHTML(to)}</p>

            <p>Journey Date: ${escapeHTML(selectedJourneyDate)}</p>

            <p>Fare: ₹250</p>

            <input
                type="text"
                id="passengerName"
                placeholder="Passenger Name">

            <input
                type="number"
                id="passengerAge"
                placeholder="Passenger Age"
                min="1"
                max="120">

            <button
                type="button"
                id="confirmRailSmartBooking">

                Confirm Booking

            </button>

        </div>

    `;

    document.getElementById("confirmRailSmartBooking")
        .addEventListener("click", function() {

            confirmBooking(from, to);

        });
}

// ==========================================
// CONFIRM BOOKING
// ==========================================

function confirmBooking(from, to) {

    const name = document.getElementById("passengerName").value;

    const age = document.getElementById("passengerAge").value;

    const result = bookTicket(
        name,
        age,
        from,
        to,
        selectedJourneyDate
    );

    if (!result.success) {

        alert(result.message);

        return;
    }

    const p = result.passenger;

    alert(
        `${result.message}\n` +
        `PNR: ${p.pnr}\n` +
        `Passenger: ${p.name}\n` +
        `Route: ${p.from} to ${p.to}\n` +
        `Status: ${p.status}\n` +
        (
            p.seatNumber
            ? `Seat: ${p.seatNumber}`
            : `Waiting Number: ${p.waitingNumber}`
        )
    );

    renderDigitalTicket(p, "searchResult");
}

// ==========================================
// INITIALIZE
// ==========================================

loadData();

console.log("RailSmart 5.0 Loaded Successfully!");

console.log("Train: RailSmart Express");

console.log("Total Stations:", stations.length);

console.log("Total Seats:", TOTAL_SEATS);
