
/* =====================================
   1. CONNECT HTML ELEMENTS
===================================== */

const form = document.getElementById("expenseForm");

const monthInput = document.getElementById("month");

const categoryInput = document.getElementById("category");

const typeInput = document.getElementById("type");

const amountInput = document.getElementById("amount");


/* =====================================
   2. LOAD SAVED EXPENSE RECORDS
===================================== */

// Retrieve saved records from browser

let expenses = JSON.parse(
    localStorage.getItem("expenses") || "[]"
);


// Set current month using local date

function getCurrentMonth() {

    const today = new Date();

    const year = today.getFullYear();

    const month = String(
        today.getMonth() + 1
    ).padStart(2, "0");

    return `${year}-${month}`;

}

monthInput.value = getCurrentMonth();


/* =====================================
   3. SAVE DATA
===================================== */

function saveData() {

    localStorage.setItem(
        "expenses",
        JSON.stringify(expenses)
    );

}


/* =====================================
   4. FORMAT CURRENCY
===================================== */

function money(amount) {

    return "RM " + amount.toLocaleString(
        "en-MY",
        {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        }
    );

}


/* =====================================
   5. ADD NEW EXPENSE
===================================== */

form.addEventListener("submit", function(event) {

    event.preventDefault();

    const amount = Number(amountInput.value);

    if (!Number.isFinite(amount) || amount <= 0) {

        alert("Please enter a valid expense amount.");

        return;

    }

    const expense = {

        id: Date.now(),

        month: monthInput.value,

        category: categoryInput.value,

        type: typeInput.value,

        amount: amount

    };

    // Add expense into records

    expenses.push(expense);

    // Save records

    saveData();

    // Clear amount field

    amountInput.value = "";

    // Refresh dashboard

    renderDashboard();

});


/* =====================================
   6. GET PREVIOUS MONTH
===================================== */

function previousMonth(month) {

    const date = new Date(month + "-01T12:00:00");

    date.setMonth(date.getMonth() - 1);

    const year = date.getFullYear();

    const previous = String(
        date.getMonth() + 1
    ).padStart(2, "0");

    return `${year}-${previous}`;

}


/* =====================================
   7. DISPLAY DASHBOARD
===================================== */

function renderDashboard() {

    const selectedMonth = monthInput.value;

    // Filter selected month records

    const current = expenses.filter(
        e => e.month === selectedMonth
    );

    // Filter previous month records

    const previous = expenses.filter(
        e => e.month === previousMonth(selectedMonth)
    );


    /* CALCULATE TOTAL OVERHEAD */

    const total = current.reduce(
        (sum, e) => sum + e.amount,
        0
    );


    /* CALCULATE FIXED COST */

    const fixed = current

        .filter(e => e.type === "Fixed")

        .reduce(
            (sum, e) => sum + e.amount,
            0
        );


    /* CALCULATE VARIABLE COST */

    const variable = current

        .filter(e => e.type === "Variable")

        .reduce(
            (sum, e) => sum + e.amount,
            0
        );


    /* CALCULATE PREVIOUS MONTH */

    const previousTotal = previous.reduce(
        (sum, e) => sum + e.amount,
        0
    );


    // Display summary cards

    document.getElementById("total").textContent =
        money(total);

    document.getElementById("fixed").textContent =
        money(fixed);

    document.getElementById("variable").textContent =
        money(variable);


    /* =====================================
       8. DISPLAY EXPENSE RECORDS
    ===================================== */

    const list = document.getElementById("expenseList");

    list.innerHTML = "";

    current.forEach(e => {

        const row = document.createElement("tr");

        const categoryCell = document.createElement("td");

        categoryCell.textContent = e.category;

        const typeCell = document.createElement("td");

        typeCell.textContent = e.type;

        const amountCell = document.createElement("td");

        amountCell.textContent = money(e.amount);

        const actionCell = document.createElement("td");

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {

            expenses = expenses.filter(
                item => item.id !== e.id
            );

            saveData();

            renderDashboard();

        });

        actionCell.appendChild(deleteButton);

        row.appendChild(categoryCell);

        row.appendChild(typeCell);

        row.appendChild(amountCell);

        row.appendChild(actionCell);

        list.appendChild(row);

    });


    /* =====================================
       9. OVERHEAD MONITORING
    ===================================== */

    const comparison = document.getElementById("comparison");

    if (previous.length === 0) {

        comparison.textContent =
            "No previous month data available.";

    }

    else if (total > previousTotal) {

        const increase =
            ((total - previousTotal) / previousTotal) * 100;

        comparison.textContent =
            "Warning! Overhead increased by " +
            increase.toFixed(1) +
            "% compared to previous month.";

    }

    else if (total < previousTotal) {

        const decrease =
            ((previousTotal - total) / previousTotal) * 100;

        comparison.textContent =
            "Good! Overhead decreased by " +
            decrease.toFixed(1) +
            "% compared to previous month.";

    }

    else {

        comparison.textContent =
            "Overhead remains unchanged.";

    }


    /* =====================================
       10. COST SAVING SUGGESTIONS
    ===================================== */

    const suggestions =
        document.getElementById("suggestions");

    suggestions.innerHTML = "";

    let advice = [];

    if (current.length === 0) {

        advice.push(
            "Start by recording your monthly expenses."
        );

    }

    if (current.some(e => e.category === "Electricity")) {

        advice.push(
            "Review electricity usage and consider energy-saving equipment."
        );

    }

    if (current.some(e => e.category === "Water")) {

        advice.push(
            "Monitor water consumption and check for possible leaks."
        );

    }

    if (current.some(e => e.category === "Rental")) {

        advice.push(
            "Review rental agreements and consider negotiating rental rates."
        );

    }

    if (current.some(e => e.category === "Salary")) {

        advice.push(
            "Review workforce scheduling and employee productivity."
        );

    }

    if (current.length > 0) {

        advice.push(
            "Compare monthly expenses to identify unusual cost increases."
        );

    }

    advice.forEach(item => {

        const p = document.createElement("p");

        p.textContent = "• " + item;

        suggestions.appendChild(p);

    });

}


/* =====================================
   11. MONTH SELECTION
===================================== */

monthInput.addEventListener(
    "change",
    renderDashboard
);


/* =====================================
   12. INITIALIZE DASHBOARD
===================================== */

renderDashboard();
