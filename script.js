// ==========================================
// RAILSMART 4.1
// SMART RAILWAY RESERVATION SYSTEM
// ==========================================

const TOTAL_SEATS = 100;

let confirmedPassengers = [];
let waitingQueue = [];
let cancellationHistory = [];

let selectedTrain = null;
let selectedJourneyDate = "";

const railSmartTrains = [

    {
        id: "RS101",
        name: "RailSmart Express",
        number: "12601",
        from: "Mysuru",
        to: "Bengaluru",
        departure: "06:00 AM",
        arrival: "09:00 AM",
        duration: "3 Hours",
        seats: 100,
        fare: 250,
        status: "On Time"
    },

    {
        id: "RS102",
        name: "Karnataka Superfast",
        number: "12602",
        from: "Bengaluru",
        to: "Chennai",
        departure: "08:30 AM",
        arrival: "02:30 PM",
        duration: "6 Hours",
        seats: 100,
        fare: 450,
        status: "On Time"
    },

    {
        id: "RS103",
        name: "Mysuru Intercity",
        number: "12603",
        from: "Mysuru",
        to: "Hubballi",
        departure: "07:15 AM",
        arrival: "01:15 PM",
        duration: "6 Hours",
        seats: 100,
        fare: 350,
        status: "Delayed"
    },

    {
        id: "RS104",
        name: "City Connect Express",
        number: "12604",
        from: "Bengaluru",
        to: "Mysuru",
        departure: "05:00 PM",
        arrival: "08:00 PM",
        duration: "3 Hours",
        seats: 100,
        fare: 250,
        status: "On Time"
    },

    {
        id: "RS105",
        name: "Southern Express",
        number: "12605",
        from: "Chennai",
        to: "Bengaluru",
        departure: "09:00 PM",
        arrival: "04:00 AM",
        duration: "7 Hours",
        seats: 100,
        fare: 500,
        status: "On Time"
    }

];


// ==========================================
// PNR GENERATOR
// ==========================================

function generatePNR() {

    let pnr;

    do {
        pnr = "RS" +
            Math.floor(100000 + Math.random() * 900000);
    } while (
        searchPassenger(pnr)
    );

    return pnr;
}


// ==========================================
// SAVE DATA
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

}


// ==========================================
// LOAD DATA
// ==========================================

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

        if (!Array.isArray(confirmedPassengers)) {
            confirmedPassengers = [];
        }

        if (!Array.isArray(waitingQueue)) {
            waitingQueue = [];
        }

        if (!Array.isArray(cancellationHistory)) {
            cancellationHistory = [];
        }

    } catch (error) {

        console.error("Error loading RailSmart data:", error);

    }

}


// ==========================================
// TRAIN SEAT MANAGEMENT
// ==========================================

function getTrainConfirmedCount(trainId) {

    return confirmedPassengers.filter(
        p => p.trainId === trainId
    ).length;

}


function getTrainWaitingCount(trainId) {

    return waitingQueue.filter(
        p => p.trainId === trainId
    ).length;

}


function getAvailableSeats(trainId) {

    return Math.max(
        0,
        TOTAL_SEATS - getTrainConfirmedCount(trainId)
    );

}


// ==========================================
// BOOK TICKET
// ==========================================

function bookTicket(name, age, trainId, journeyDate) {

    if (!name || !String(name).trim() || !age || !trainId) {

        return {
            success: false,
            message: "Please enter all passenger details."
        };

    }

    const train = railSmartTrains.find(
        t => t.id === trainId
    );

    if (!train) {

        return {
            success: false,
            message: "Invalid train selected."
        };

    }

    age = Number(age);

    if (
        age < 1 ||
        age > 120 ||
        !Number.isInteger(age)
    ) {

        return {
            success: false,
            message: "Please enter a valid age."
        };

    }

    const passenger = {

        name: String(name).trim(),

        age: age,

        train: train.name + ": " +
            train.from + " to " + train.to,

        trainId: train.id,

        trainNumber: train.number,

        pnr: generatePNR(),

        journeyDate: journeyDate || "",

        fare: train.fare,

        departure: train.departure,

        arrival: train.arrival,

        duration: train.duration,

        status: "",

        bookingDate: new Date().toISOString()

    };


    // CONFIRMED BOOKING

    if (getAvailableSeats(trainId) > 0) {

        passenger.status = "CONFIRMED";

        passenger.seatNumber =
            getTrainConfirmedCount(trainId) + 1;

        confirmedPassengers.push(passenger);

        saveData();

        return {

            success: true,

            message: "Ticket Confirmed!",

            passenger: passenger

        };

    }


    // WAITING LIST

    passenger.status = "WAITING";

    passenger.waitingNumber =
        getTrainWaitingCount(trainId) + 1;

    waitingQueue.push(passenger);

    saveData();

    return {

        success: true,

        message: "Added to Waiting List!",

        passenger: passenger

    };

}


// ==========================================
// CANCEL TICKET
// ==========================================

function cancelTicket(pnr) {

    pnr = String(pnr || "").trim().toLowerCase();

    const confirmedIndex = confirmedPassengers.findIndex(
        p => String(p.pnr).toLowerCase() === pnr
    );


    // CONFIRMED CANCELLATION

    if (confirmedIndex !== -1) {

        const cancelledPassenger =
            confirmedPassengers.splice(confirmedIndex, 1)[0];

        cancellationHistory.push({

            ...cancelledPassenger,

            cancelledAt: new Date().toLocaleString(),

            type: "CONFIRMED TICKET"

        });

        const trainId = cancelledPassenger.trainId;


        // UPDATE SEAT NUMBERS

        confirmedPassengers
            .filter(p => p.trainId === trainId)
            .forEach((p, index) => {

                p.seatNumber = index + 1;

            });


        // PROMOTE FIRST WAITING PASSENGER

        const waitingIndex = waitingQueue.findIndex(
            p => p.trainId === trainId
        );

        if (waitingIndex !== -1) {

            const nextPassenger =
                waitingQueue.splice(waitingIndex, 1)[0];

            nextPassenger.status = "CONFIRMED";

            nextPassenger.seatNumber =
                getTrainConfirmedCount(trainId) + 1;

            delete nextPassenger.waitingNumber;

            confirmedPassengers.push(nextPassenger);

        }

        updateWaitingNumbers();

        saveData();

        return {

            success: true,

            message: "Ticket cancelled successfully!",

            passenger: cancelledPassenger

        };

    }


    // WAITING LIST CANCELLATION

    const waitingIndex = waitingQueue.findIndex(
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
// UPDATE WAITING NUMBERS
// ==========================================

function updateWaitingNumbers() {

    waitingQueue.forEach((p, index) => {

        const sameTrainBefore = waitingQueue
            .slice(0, index)
            .filter(x => x.trainId === p.trainId).length;

        p.waitingNumber = sameTrainBefore + 1;

    });

}


// ==========================================
// SEARCH PASSENGER
// ==========================================

function searchPassenger(pnr) {

    const allPassengers = [

        ...confirmedPassengers,

        ...waitingQueue

    ];

    return allPassengers.find(
        p =>
            String(p.pnr).toLowerCase() ===
            String(pnr || "").trim().toLowerCase()
    ) || null;

}


// ==========================================
// DISPLAY PASSENGERS
// ==========================================

function displayPassengers() {

    console.log("CONFIRMED PASSENGERS");

    console.table(confirmedPassengers);

    console.log("WAITING LIST");

    console.table(waitingQueue);

}


// ==========================================
// SAFE HTML TEXT
// ==========================================

function escapeHTML(value) {

    return String(value ?? "").replace(
        /[&<>"']/g,
        char => ({
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#39;"
        })[char]
    );

}


// ==========================================
// STATION NORMALIZATION
// ==========================================

function normalizeStation(station) {

    const aliases = {

        "mysore": "mysuru",
        "bangalore": "bengaluru",
        "banglore": "bengaluru",
        "hubli": "hubballi",
        "belgaum": "belagavi",
        "mangalore": "mangaluru",
        "calcutta": "kolkata",
        "bombay": "mumbai",
        "madras": "chennai"

    };

    const name = String(station || "")
        .trim()
        .replace(/\s+/g, " ")
        .toLowerCase();

    return aliases[name] || name;

}


// ==========================================
// CREATE DEMO TRAINS FOR NEW ROUTES
// ==========================================

function createDemoTrains(from, to) {

    const routeKey = from + "_" + to;

    const schedules = [

        {
            name: "RailSmart Superfast",
            departure: "06:00 AM",
            arrival: "10:00 AM",
            duration: "4 Hours",
            fare: 350,
            status: "On Time"
        },

        {
            name: "National Express",
            departure: "11:30 AM",
            arrival: "03:30 PM",
            duration: "4 Hours",
            fare: 450,
            status: "On Time"
        },

        {
            name: "Southern Premium Express",
            departure: "08:00 PM",
            arrival: "12:30 AM",
            duration: "4 Hours 30 Minutes",
            fare: 550,
            status: "Delayed"
        }

    ];

    return schedules.map((details, index) => {

        const id = "CUSTOM_" +
            encodeURIComponent(routeKey) +
            "_" + (index + 1);

        let train = railSmartTrains.find(
            t => t.id === id
        );

        if (!train) {

            train = {

                id: id,

                number: "RS" + (20000 + index + 1),

                from: from,

                to: to,

                seats: 100,

                ...details

            };

            railSmartTrains.push(train);

        }

        return train;

    });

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

    const train = railSmartTrains.find(
        t => t.id === passenger.trainId
    );

    const from = train
        ? train.from
        : "Not available";

    const to = train
        ? train.to
        : "Not available";

    const trainName = train
        ? train.name
        : passenger.train || "Not available";

    const trainNumber = passenger.trainNumber ||
        (train ? train.number : "Not available");

    const departure = passenger.departure ||
        (train ? train.departure : "Not available");

    const arrival = passenger.arrival ||
        (train ? train.arrival : "Not available");

    const fare = passenger.fare !== undefined
        ? "₹" + passenger.fare
        : "Not available";

    const journeyDate = passenger.journeyDate
        ? escapeHTML(passenger.journeyDate)
        : "Not available";

    const seatDetails = passenger.status === "CONFIRMED"
        ? "Seat " + escapeHTML(passenger.seatNumber)
        : "Waiting List " + escapeHTML(passenger.waitingNumber);

    const bookingDate = passenger.bookingDate
        ? new Date(passenger.bookingDate).toLocaleDateString("en-IN")
        : "Not available";

    const statusColor = passenger.status === "CONFIRMED"
        ? "#15803d"
        : "#b45309";

    target.innerHTML = `

        <div class="railsmart-ticket" id="railSmartPrintableTicket">

            <div style="
                background:linear-gradient(120deg,#155eef,#10234d);
                color:white;
                padding:24px;
                border-radius:14px 14px 0 0;
            ">

                <h2>🚆 RAILSMART</h2>

                <p>OFFICIAL DEMO E-TICKET</p>

                <h3 style="margin-top:18px;">
                    PNR: ${escapeHTML(passenger.pnr)}
                </h3>

            </div>

            <div style="
                background:white;
                padding:25px;
                border:1px solid #dbe4f0;
                border-radius:0 0 14px 14px;
            ">

                <div style="
                    display:flex;
                    justify-content:space-between;
                    gap:15px;
                    flex-wrap:wrap;
                ">

                    <div>
                        <small>BOOKING STATUS</small>
                        <h2 style="color:${statusColor};">
                            ${escapeHTML(passenger.status)}
                        </h2>
                    </div>

                    <div>
                        <small>SEAT / QUEUE</small>
                        <h2>${seatDetails}</h2>
                    </div>

                </div>

                <hr style="margin:20px 0;border:0;border-top:1px solid #ddd;">

                <h3>Passenger Information</h3>

                <p><b>Name:</b> ${escapeHTML(passenger.name)}</p>

                <p><b>Age:</b> ${escapeHTML(passenger.age)}</p>

                <p><b>PNR:</b> ${escapeHTML(passenger.pnr)}</p>

                <hr style="margin:20px 0;border:0;border-top:1px solid #ddd;">

                <h3>Journey Information</h3>

                <p><b>Train:</b> ${escapeHTML(trainName)}</p>

                <p><b>Train Number:</b> ${escapeHTML(trainNumber)}</p>

                <p><b>From:</b> ${escapeHTML(from)}</p>

                <p><b>To:</b> ${escapeHTML(to)}</p>

                <p><b>Departure:</b> ${escapeHTML(departure)}</p>

                <p><b>Arrival:</b> ${escapeHTML(arrival)}</p>

                <p><b>Journey Date:</b> ${journeyDate}</p>

                <hr style="margin:20px 0;border:0;border-top:1px solid #ddd;">

                <h3>Payment Information</h3>

                <p><b>Ticket Fare:</b> ${fare}</p>

                <p><b>Booking Date:</b> ${escapeHTML(bookingDate)}</p>

                <p style="
                    margin-top:20px;
                    padding:12px;
                    background:#edf4ff;
                    border-radius:8px;
                    font-size:12px;
                ">
                    This is an academic project demonstration ticket.
                    It is not a valid Indian Railways travel document.
                </p>

                <button
                    type="button"
                    onclick="printRailSmartTicket()"
                    style="
                        margin-top:20px;
                        padding:13px 22px;
                        background:#155eef;
                        color:white;
                        border:0;
                        border-radius:8px;
                        font-weight:bold;
                    "
                >
                    🖨️ Print / Save as PDF
                </button>

            </div>

        </div>

    `;

}


// ==========================================
// PRINT DIGITAL TICKET
// ==========================================

function printRailSmartTicket() {

    const ticket = document.getElementById(
        "railSmartPrintableTicket"
    );

    if (!ticket) {

        alert("Please open a ticket first.");

        return;

    }

    const printWindow = window.open("", "_blank");

    if (!printWindow) {

        alert("Please allow pop-ups to print your ticket.");

        return;

    }

    printWindow.document.write(`

        <!DOCTYPE html>
        <html>
        <head>

            <title>RailSmart Digital Ticket</title>

            <meta name="viewport" content="width=device-width, initial-scale=1">

            <style>

                body {
                    font-family: Arial, sans-serif;
                    padding: 20px;
                    background: white;
                }

                .railsmart-ticket {
                    max-width: 650px;
                    margin: auto;
                }

                button {
                    display: none !important;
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

    printWindow.document.close();

}


// ==========================================
// SMART TRAIN SEARCH
// ==========================================

const searchForm = document.getElementById("searchForm");

if (searchForm) {

    searchForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const fromInput =
            document.getElementById("from").value;

        const toInput =
            document.getElementById("to").value;

        const date =
            document.getElementById("journeyDate").value;

        const result =
            document.getElementById("searchResult");

        if (
            !fromInput.trim() ||
            !toInput.trim() ||
            !date
        ) {

            result.innerHTML =
                "<p>Please enter all journey details.</p>";

            return;

        }

        const from = normalizeStation(fromInput);

        const to = normalizeStation(toInput);

        if (from === to) {

            result.innerHTML =
                "<p>Please select two different stations.</p>";

            return;

        }

        selectedJourneyDate = date;

        let matchingTrains = railSmartTrains.filter(train =>

            normalizeStation(train.from) === from &&
            normalizeStation(train.to) === to

        );

        if (matchingTrains.length === 0) {

            matchingTrains = createDemoTrains(from, to);

        }

        result.innerHTML = `

            <div style="margin-top:20px;">

                <h2>🚆 Available Trains</h2>

                <p><b>From:</b> ${escapeHTML(fromInput)}</p>

                <p><b>To:</b> ${escapeHTML(toInput)}</p>

                <p><b>Journey Date:</b> ${escapeHTML(date)}</p>

                ${matchingTrains.map(train => `

                    <div style="
                        background:white;
                        padding:22px;
                        margin:15px 0;
                        border-radius:14px;
                        box-shadow:0 4px 15px rgba(0,0,0,.08);
                        border-left:5px solid #087fdb;
                    ">

                        <h3>🚆 ${escapeHTML(train.name)}</h3>

                        <p>
                            <b>Train Number:</b>
                            ${escapeHTML(train.number)}
                        </p>

                        <h3>
                            ${escapeHTML(train.departure)}
                            →
                            ${escapeHTML(train.arrival)}
                        </h3>

                        <p>
                            ${escapeHTML(train.from)}
                            →
                            ${escapeHTML(train.to)}
                        </p>

                        <p>
                            ⏱️ Duration:
                            ${escapeHTML(train.duration)}
                        </p>

                        <p>
                            💺 Available Seats:
                            ${getAvailableSeats(train.id)}
                        </p>

                        <p>💰 Fare: ₹${train.fare}</p>

                        <p style="color:${
                            train.status === "On Time"
                            ? "green"
                            : "orange"
                        }">
                            ● ${escapeHTML(train.status)}
                        </p>

                        <button
                            type="button"
                            class="railsmartBookButton"
                            data-train-id="${escapeHTML(train.id)}"
                        >
                            Book This Train
                        </button>

                    </div>

                `).join("")}

                <p style="
                    background:#fff7df;
                    padding:12px;
                    border-radius:8px;
                    color:#765400;
                ">
                    Demo schedules are simulated for academic
                    demonstration. They are not live Indian
                    Railways schedules.
                </p>

            </div>

        `;

        document.querySelectorAll(".railsmartBookButton")
            .forEach(button => {

                button.addEventListener("click", function() {

                    showBookingForm(this.dataset.trainId);

                });

            });

    });

}


// ==========================================
// PASSENGER BOOKING FORM
// ==========================================

function showBookingForm(trainId) {

    selectedTrain = railSmartTrains.find(
        t => t.id === trainId
    );

    if (!selectedTrain) return;

    const result = document.getElementById("searchResult");

    if (!result) return;

    result.innerHTML = `

        <div style="
            background:white;
            padding:25px;
            margin-top:20px;
            border-radius:14px;
            box-shadow:0 4px 15px rgba(0,0,0,.08);
        ">

            <h2>🎫 Passenger Details</h2>

            <h3>${escapeHTML(selectedTrain.name)}</h3>

            <p>
                ${escapeHTML(selectedTrain.from)}
                →
                ${escapeHTML(selectedTrain.to)}
            </p>

            <p>Train Number: ${escapeHTML(selectedTrain.number)}</p>

            <p>Journey Date: ${escapeHTML(selectedJourneyDate)}</p>

            <p>Ticket Fare: ₹${selectedTrain.fare}</p>

            <input
                type="text"
                id="passengerName"
                placeholder="Passenger Name"
            >

            <input
                type="number"
                id="passengerAge"
                placeholder="Passenger Age"
                min="1"
                max="120"
            >

            <button
                type="button"
                id="confirmRailSmartBooking"
            >
                Confirm Booking
            </button>

        </div>

    `;

    document.getElementById("confirmRailSmartBooking")
        .addEventListener("click", function() {

            confirmBooking();

        });

}


// ==========================================
// CONFIRM BOOKING
// ==========================================

function confirmBooking() {

    if (!selectedTrain) {

        alert("Please select a train first.");

        return;

    }

    const name =
        document.getElementById("passengerName").value;

    const age =
        document.getElementById("passengerAge").value;

    const result = bookTicket(
        name,
        age,
        selectedTrain.id,
        selectedJourneyDate
    );

    if (result.success) {

        const passenger = result.passenger;

        alert(

            result.message +

            "\nPNR: " + passenger.pnr +

            "\nTrain: " + selectedTrain.name +

            "\nStatus: " + passenger.status +

            (
                passenger.seatNumber
                ? "\nSeat: " + passenger.seatNumber
                : "\nWaiting Number: " + passenger.waitingNumber
            )

        );

        selectedTrain = null;

        renderDigitalTicket(
            passenger,
            "searchResult"
        );

    } else {

        alert(result.message);

    }

}


// ==========================================
// INITIALIZE RAILSMART
// ==========================================

loadData();

console.log("RailSmart 4.1 Loaded Successfully!");

console.log("Total Trains:", railSmartTrains.length);