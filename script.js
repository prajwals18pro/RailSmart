// ==========================================
// RAILSMART 5.0
// GLOBAL 4-SEAT RAILWAY RESERVATION SYSTEM
// ARRAY + FIFO QUEUE + LIVE DSA VISUALIZER
// ==========================================

const TOTAL_SEATS = 4;

let confirmedPassengers = [];
let waitingQueue = [];
let cancellationHistory = [];
let selectedTrain = null;
let selectedJourneyDate = "";
let dsaOperationHistory = [];

// ==========================================
// TRAIN INFORMATION
// ==========================================

const railSmartTrains = [
    { id:"RS101", name:"RailSmart Express", number:"12601", from:"Mysuru", to:"Bengaluru", departure:"06:00 AM", arrival:"09:00 AM", duration:"3 Hours", seats:4, fare:250, status:"On Time" },
    { id:"RS102", name:"Karnataka Superfast", number:"12602", from:"Bengaluru", to:"Chennai", departure:"08:30 AM", arrival:"02:30 PM", duration:"6 Hours", seats:4, fare:450, status:"On Time" },
    { id:"RS103", name:"Mysuru Intercity", number:"12603", from:"Mysuru", to:"Hubballi", departure:"07:15 AM", arrival:"01:15 PM", duration:"6 Hours", seats:4, fare:350, status:"Delayed" },
    { id:"RS104", name:"City Connect Express", number:"12604", from:"Bengaluru", to:"Mysuru", departure:"05:00 PM", arrival:"08:00 PM", duration:"3 Hours", seats:4, fare:250, status:"On Time" },
    { id:"RS105", name:"Southern Express", number:"12605", from:"Chennai", to:"Bengaluru", departure:"09:00 PM", arrival:"04:00 AM", duration:"7 Hours", seats:4, fare:500, status:"On Time" }
];

// ==========================================
// SAFE DISPLAY
// ==========================================

function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, char => ({
        "&":"&amp;",
        "<":"&lt;",
        ">":"&gt;",
        '"':"&quot;",
        "'":"&#39;"
    })[char]);
}

// ==========================================
// DSA OPERATION HISTORY
// ==========================================

function recordDSAOperation(message) {

    dsaOperationHistory.unshift({
        message,
        time:new Date().toLocaleTimeString()
    });

    dsaOperationHistory =
        dsaOperationHistory.slice(0, 10);
}

// ==========================================
// ARRAY VISUALIZER
// ==========================================

function renderPassengerArray() {

    const box = document.getElementById("arrayVisualizer");

    if (!box) return;

    if (!confirmedPassengers.length) {
        box.innerHTML =
            "<p>No confirmed passengers. Book a ticket to populate the Array.</p>";
        return;
    }

    box.innerHTML = confirmedPassengers.map((p, i) => `

        <div class="dsa-node dsa-array-node">

            <strong>INDEX [${i}]</strong>

            <hr>

            <b>${escapeHTML(p.name)}</b>

            <small>PNR: ${escapeHTML(p.pnr)}</small>

            <small>Seat: ${escapeHTML(p.seatNumber)}</small>

            <span>CONFIRMED</span>

        </div>

    `).join("");
}

// ==========================================
// QUEUE VISUALIZER
// ==========================================

function renderPassengerQueue() {

    const box = document.getElementById("queueVisualizer");

    if (!box) return;

    if (!waitingQueue.length) {

        box.innerHTML = "<p>Waiting Queue is empty.</p>";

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

            <small>Waiting: WL ${escapeHTML(p.waitingNumber)}</small>

            <span>WAITING</span>

        </div>

    `).join('<span class="dsa-arrow"> → </span>');
}

// ==========================================
// DSA OPERATION DISPLAY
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
// COMPLETE DSA VISUALIZER
// ==========================================

function renderDSAVisualizer() {

    renderPassengerArray();

    renderPassengerQueue();

    renderDSAOperations();

    const stats = document.getElementById("dsaVisualizerStats");

    if (stats) {

        stats.innerHTML = `

            <b>Confirmed:</b> ${confirmedPassengers.length}

            &nbsp; | &nbsp;

            <b>Waiting:</b> ${waitingQueue.length}

            &nbsp; | &nbsp;

            <b>Cancelled:</b> ${cancellationHistory.length}

        `;
    }
}

// ==========================================
// LOCAL STORAGE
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

// ==========================================
// LOAD AND MIGRATE OLD BOOKINGS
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

        if (!Array.isArray(confirmedPassengers))
            confirmedPassengers = [];

        if (!Array.isArray(waitingQueue))
            waitingQueue = [];

        if (!Array.isArray(cancellationHistory))
            cancellationHistory = [];

    } catch (error) {

        confirmedPassengers = [];
        waitingQueue = [];
        cancellationHistory = [];

        console.error("Storage error:", error);
    }

    // MOVE EXCESS CONFIRMED PASSENGERS TO QUEUE

    const oldConfirmed = [...confirmedPassengers];

    confirmedPassengers = oldConfirmed.slice(0, TOTAL_SEATS);

    const excessPassengers = oldConfirmed.slice(TOTAL_SEATS);

    excessPassengers.forEach(passenger => {

        passenger.status = "WAITING";

        delete passenger.seatNumber;

    });

    // PRESERVE FIFO ORDER USING BOOKING DATE WHEN AVAILABLE

    waitingQueue = [
        ...waitingQueue,
        ...excessPassengers
    ];

    waitingQueue.sort((a, b) => {

        const dateA = new Date(a.bookingDate || 0).getTime();
        const dateB = new Date(b.bookingDate || 0).getTime();

        return dateA - dateB;

    });

    // ASSIGN GLOBAL SEAT NUMBERS

    confirmedPassengers.forEach((passenger, index) => {

        passenger.status = "CONFIRMED";

        passenger.seatNumber = index + 1;

        delete passenger.waitingNumber;

    });

    updateWaitingNumbers();

    saveData();

    renderDSAVisualizer();

}

// ==========================================
// PNR GENERATION
// ==========================================

function searchPassenger(pnr) {

    const key = String(pnr || "").trim().toLowerCase();

    return [
        ...confirmedPassengers,
        ...waitingQueue
    ].find(p =>
        String(p.pnr).toLowerCase() === key
    ) || null;
}

function generatePNR() {

    let pnr;

    do {

        pnr = "RS" + Math.floor(
            100000 + Math.random() * 900000
        );

    } while (searchPassenger(pnr));

    return pnr;
}

// ==========================================
// GLOBAL SEAT COUNT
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
        TOTAL_SEATS - confirmedPassengers.length
    );
}

// ==========================================
// BOOKING SYSTEM
// ==========================================

function bookTicket(name, age, trainId, journeyDate) {

    if (!name || !String(name).trim() || !age || !trainId) {

        return {
            success:false,
            message:"Please enter all passenger details."
        };
    }

    const train = railSmartTrains.find(
        t => t.id === trainId
    );

    if (!train) {

        return {
            success:false,
            message:"Invalid train selected."
        };
    }

    age = Number(age);

    if (!Number.isInteger(age) || age < 1 || age > 120) {

        return {
            success:false,
            message:"Please enter a valid age."
        };
    }

    const passenger = {

        name:String(name).trim(),

        age,

        train:`${train.name}: ${train.from} to ${train.to}`,

        trainId:train.id,

        trainNumber:train.number,

        pnr:generatePNR(),

        journeyDate:journeyDate || "",

        fare:train.fare,

        departure:train.departure,

        arrival:train.arrival,

        duration:train.duration,

        bookingDate:new Date().toISOString(),

        status:""

    };

    // FIRST FOUR BOOKINGS: ARRAY

    if (confirmedPassengers.length < TOTAL_SEATS) {

        passenger.status = "CONFIRMED";

        passenger.seatNumber = confirmedPassengers.length + 1;

        confirmedPassengers.push(passenger);

        recordDSAOperation(
            `ARRAY INSERTION: ${passenger.name} added at index ${confirmedPassengers.length - 1}.`
        );

        saveData();

        return {
            success:true,
            message:"Ticket Confirmed!",
            passenger
        };
    }

    // FIFTH BOOKING ONWARDS: FIFO QUEUE

    passenger.status = "WAITING";

    passenger.waitingNumber = waitingQueue.length + 1;

    waitingQueue.push(passenger);

    recordDSAOperation(
        `QUEUE ENQUEUE: ${passenger.name} joined the global waiting queue.`
    );

    saveData();

    return {
        success:true,
        message:"Added to Waiting List!",
        passenger
    };
}

// ==========================================
// CANCELLATION + FIFO PROMOTION
// ==========================================

function cancelTicket(pnr) {

    pnr = String(pnr || "").trim().toLowerCase();

    // FIND CONFIRMED PASSENGER

    const confirmedIndex = confirmedPassengers.findIndex(
        p => String(p.pnr).toLowerCase() === pnr
    );

    if (confirmedIndex !== -1) {

        const cancelledPassenger =
            confirmedPassengers.splice(confirmedIndex, 1)[0];

        cancellationHistory.push({

            ...cancelledPassenger,

            cancelledAt:new Date().toLocaleString(),

            type:"CONFIRMED TICKET"

        });

        recordDSAOperation(
            `ARRAY DELETION: ${cancelledPassenger.name}'s ticket cancelled.`
        );

        // REARRANGE SEAT NUMBERS

        confirmedPassengers.forEach((p, index) => {

            p.seatNumber = index + 1;

        });

        // PROMOTE FIRST WAITING PASSENGER

        if (waitingQueue.length > 0) {

            const nextPassenger = waitingQueue.shift();

            nextPassenger.status = "CONFIRMED";

            nextPassenger.seatNumber =
                confirmedPassengers.length + 1;

            delete nextPassenger.waitingNumber;

            confirmedPassengers.push(nextPassenger);

            recordDSAOperation(
                `FIFO DEQUEUE + PROMOTION: ${nextPassenger.name} moved into the Confirmed Array.`
            );
        }

        updateWaitingNumbers();

        saveData();

        return {

            success:true,

            message:"Ticket cancelled successfully!",

            passenger:cancelledPassenger

        };
    }

    // FIND WAITING PASSENGER

    const waitingIndex = waitingQueue.findIndex(
        p => String(p.pnr).toLowerCase() === pnr
    );

    if (waitingIndex !== -1) {

        const cancelledPassenger =
            waitingQueue.splice(waitingIndex, 1)[0];

        cancellationHistory.push({

            ...cancelledPassenger,

            cancelledAt:new Date().toLocaleString(),

            type:"WAITING LIST"

        });

        recordDSAOperation(
            `QUEUE DELETION: ${cancelledPassenger.name} removed from Queue.`
        );

        updateWaitingNumbers();

        saveData();

        return {

            success:true,

            message:"Waiting-list ticket cancelled!",

            passenger:cancelledPassenger

        };
    }

    return {

        success:false,

        message:"PNR not found!"

    };
}

// ==========================================
// UPDATE WAITING NUMBERS
// ==========================================

function updateWaitingNumbers() {

    waitingQueue.forEach((passenger, index) => {

        passenger.waitingNumber = index + 1;

        passenger.status = "WAITING";

        delete passenger.seatNumber;

    });
}

// ==========================================
// STATION NORMALIZATION
// ==========================================

function normalizeStation(station) {

    const aliases = {

        mysore:"mysuru",

        bangalore:"bengaluru",

        banglore:"bengaluru",

        hubli:"hubballi",

        belgaum:"belagavi",

        mangalore:"mangaluru",

        calcutta:"kolkata",

        bombay:"mumbai",

        madras:"chennai"

    };

    const name = String(station || "")

        .trim()

        .replace(/\s+/g, " ")

        .toLowerCase();

    return aliases[name] || name;
}

// ==========================================
// DEMO TRAINS
// ==========================================

function createDemoTrains(from, to) {

    const schedules = [

        {
            name:"RailSmart Superfast",
            departure:"06:00 AM",
            arrival:"10:00 AM",
            duration:"4 Hours",
            fare:350,
            status:"On Time"
        },

        {
            name:"National Express",
            departure:"11:30 AM",
            arrival:"03:30 PM",
            duration:"4 Hours",
            fare:450,
            status:"On Time"
        },

        {
            name:"Southern Premium Express",
            departure:"08:00 PM",
            arrival:"12:30 AM",
            duration:"4 Hours 30 Minutes",
            fare:550,
            status:"Delayed"
        }

    ];

    return schedules.map((d, i) => {

        const id =
            "CUSTOM_" +
            encodeURIComponent(from + "_" + to) +
            "_" + (i + 1);

        let train = railSmartTrains.find(
            t => t.id === id
        );

        if (!train) {

            train = {

                id,

                number:"RS" + (20001 + i),

                from,

                to,

                seats:TOTAL_SEATS,

                ...d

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

    const statusColor =
        passenger.status === "CONFIRMED"
        ? "#15803d"
        : "#b45309";

    const seatDetails =
        passenger.status === "CONFIRMED"
        ? "Seat " + escapeHTML(passenger.seatNumber)
        : "Waiting List " + escapeHTML(passenger.waitingNumber);

    target.innerHTML = `

    <div class="railsmart-ticket" id="railSmartPrintableTicket">

        <div style="background:linear-gradient(120deg,#155eef,#10234d);color:white;padding:24px;border-radius:14px 14px 0 0">

            <h2>🚆 RAILSMART</h2>

            <p>OFFICIAL DEMO E-TICKET</p>

            <h3>PNR: ${escapeHTML(passenger.pnr)}</h3>

        </div>

        <div style="background:white;padding:25px;border:1px solid #dbe4f0;border-radius:0 0 14px 14px">

            <h2 style="color:${statusColor}">
                ${escapeHTML(passenger.status)}
            </h2>

            <h3>${seatDetails}</h3>

            <hr>

            <h3>Passenger Information</h3>

            <p><b>Name:</b> ${escapeHTML(passenger.name)}</p>

            <p><b>Age:</b> ${escapeHTML(passenger.age)}</p>

            <p><b>PNR:</b> ${escapeHTML(passenger.pnr)}</p>

            <hr>

            <h3>Journey Information</h3>

            <p><b>Train:</b> ${escapeHTML(train ? train.name : passenger.train)}</p>

            <p><b>Train Number:</b> ${escapeHTML(passenger.trainNumber)}</p>

            <p><b>From:</b> ${escapeHTML(train ? train.from : "Not available")}</p>

            <p><b>To:</b> ${escapeHTML(train ? train.to : "Not available")}</p>

            <p><b>Departure:</b> ${escapeHTML(passenger.departure)}</p>

            <p><b>Arrival:</b> ${escapeHTML(passenger.arrival)}</p>

            <p><b>Journey Date:</b> ${escapeHTML(passenger.journeyDate || "Not available")}</p>

            <p><b>Fare:</b> ₹${escapeHTML(passenger.fare)}</p>

            <p><b>Booking Date:</b>
                ${escapeHTML(passenger.bookingDate ? new Date(passenger.bookingDate).toLocaleDateString("en-IN") : "Not available")}
            </p>

            <p style="background:#edf4ff;padding:12px;border-radius:8px;font-size:12px">
                Academic project demonstration ticket. Not valid for travel.
            </p>

            <button type="button" onclick="printRailSmartTicket()">
                🖨️ Print / Save as PDF
            </button>

        </div>

    </div>`;
}

// ==========================================
// PRINT TICKET
// ==========================================

function printRailSmartTicket() {

    const ticket = document.getElementById(
        "railSmartPrintableTicket"
    );

    if (!ticket)
        return alert("Please open a ticket first.");

    const win = window.open("", "_blank");

    if (!win)
        return alert("Please allow pop-ups to print your ticket.");

    win.document.write(`

        <!DOCTYPE html>

        <html>

        <head>

            <title>RailSmart Ticket</title>

            <meta name="viewport" content="width=device-width, initial-scale=1">

            <style>

                body {
                    font-family:Arial;
                    padding:20px;
                }

                .railsmart-ticket {
                    max-width:650px;
                    margin:auto;
                }

                button {
                    display:none !important;
                }

            </style>

        </head>

        <body>

            ${ticket.outerHTML}

            <script>

                window.onload=function(){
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

    searchForm.addEventListener("submit", event => {

        event.preventDefault();

        const fromInput =
            document.getElementById("from").value;

        const toInput =
            document.getElementById("to").value;

        const date =
            document.getElementById("journeyDate").value;

        const result =
            document.getElementById("searchResult");

        if (!fromInput.trim() || !toInput.trim() || !date) {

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

        let trains = railSmartTrains.filter(

            t =>

                normalizeStation(t.from) === from &&

                normalizeStation(t.to) === to

        );

        if (!trains.length)
            trains = createDemoTrains(from, to);

        result.innerHTML = `

        <div style="margin-top:20px">

            <h2>🚆 Available Trains</h2>

            <p>
                <b>From:</b> ${escapeHTML(fromInput)}
                &nbsp;
                <b>To:</b> ${escapeHTML(toInput)}
            </p>

            <p>
                <b>Journey Date:</b> ${escapeHTML(date)}
            </p>

            ${trains.map(t => `

                <div style="background:white;padding:22px;margin:15px 0;border-radius:14px;box-shadow:0 4px 15px rgba(0,0,0,.08);border-left:5px solid #087fdb">

                    <h3>🚆 ${escapeHTML(t.name)}</h3>

                    <p>
                        <b>Train Number:</b>
                        ${escapeHTML(t.number)}
                    </p>

                    <h3>
                        ${escapeHTML(t.departure)}
                        →
                        ${escapeHTML(t.arrival)}
                    </h3>

                    <p>
                        ${escapeHTML(t.from)}
                        →
                        ${escapeHTML(t.to)}
                    </p>

                    <p>
                        ⏱️ ${escapeHTML(t.duration)}
                        | 💺 System Available Seats:
                        ${getAvailableSeats(t.id)}
                    </p>

                    <p>💰 Fare: ₹${t.fare}</p>

                    <p>${escapeHTML(t.status)}</p>

                    <button
                        type="button"
                        class="railsmartBookButton"
                        data-train-id="${escapeHTML(t.id)}">

                        Book This Train

                    </button>

                </div>

            `).join("")}

            <p style="background:#fff7df;padding:12px;border-radius:8px">

                Demo schedules are simulated, not live Indian Railways schedules.

            </p>

        </div>

        `;

        document.querySelectorAll(".railsmartBookButton")
            .forEach(button => {

                button.addEventListener("click", () => {

                    showBookingForm(button.dataset.trainId);

                });

            });

    });
}

// ==========================================
// BOOKING FORM
// ==========================================

function showBookingForm(trainId) {

    selectedTrain = railSmartTrains.find(
        t => t.id === trainId
    );

    if (!selectedTrain) return;

    const result =
        document.getElementById("searchResult");

    if (!result) return;

    result.innerHTML = `

    <div style="background:white;padding:25px;margin-top:20px;border-radius:14px;box-shadow:0 4px 15px rgba(0,0,0,.08)">

        <h2>🎫 Passenger Details</h2>

        <h3>${escapeHTML(selectedTrain.name)}</h3>

        <p>
            ${escapeHTML(selectedTrain.from)}
            →
            ${escapeHTML(selectedTrain.to)}
        </p>

        <p>
            Train Number: ${escapeHTML(selectedTrain.number)}
        </p>

        <p>
            Journey Date: ${escapeHTML(selectedJourneyDate)}
        </p>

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
            id="confirmRailSmartBooking">

            Confirm Booking

        </button>

    </div>

    `;

    document.getElementById("confirmRailSmartBooking")
        .addEventListener("click", confirmBooking);
}

// ==========================================
// CONFIRM BOOKING
// ==========================================

function confirmBooking() {

    if (!selectedTrain)
        return alert("Please select a train first.");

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

    if (!result.success)
        return alert(result.message);

    const p = result.passenger;

    alert(

        `${result.message}

PNR: ${p.pnr}

Train: ${selectedTrain.name}

Status: ${p.status}

${p.seatNumber ? "Seat: " + p.seatNumber : "Waiting Number: " + p.waitingNumber}`

    );

    selectedTrain = null;

    renderDigitalTicket(p, "searchResult");
}

// ==========================================
// INITIALIZE SYSTEM
// ==========================================

loadData();

console.log("RailSmart 5.0 Loaded Successfully!");

console.log("Total System Seats:", TOTAL_SEATS);

console.log("Confirmed Passengers:", confirmedPassengers.length);

console.log("Waiting Passengers:", waitingQueue.length);
