
/* =================================
   SME EXPENSE & OVERHEAD MONITOR
   VERSION 2.0
================================= */

// =================================
// SUPABASE CONFIGURATION
// =================================

const SUPABASE_URL = "https://kxhfclfpdrmfoyhdiiyx.supabase.co/";

const SUPABASE_PUBLISHABLE_KEY = "sb_publishable_CkR1GWbn7nAVuWtAbrMXlg_-762qJ6C";


const supabaseClient = window.supabaseClient =
    window.supabase.createClient(
        SUPABASE_URL,
        SUPABASE_PUBLISHABLE_KEY
    );

console.log("Supabase client initialized successfully!");

// Application Information
const APP_CONFIG = {
    name: "SME Expense & Overhead Monitor",
    version: "2.0",
    environment: "Development"
};

// Initialize Application
document.addEventListener("DOMContentLoaded", async function () {

    console.log("Application:", APP_CONFIG.name);
    console.log("Version:", APP_CONFIG.version);
    console.log("Environment:", APP_CONFIG.environment);

    console.log("Version 2.0 initialized successfully!");

    // Check whether the current page is the dashboard
    const isDashboardPage =
    window.location.pathname.endsWith("/v2/index.html") ||
    window.location.pathname.endsWith("/v2/");

    if (isDashboardPage) {

        try {

            const { data, error } = await supabaseClient.auth.getSession();

            if (error) {
                throw error;
            }

            // Redirect users who are not logged in
            if (!data.session) {

                console.log("No active session. Redirecting to login.");

                window.location.replace("pages/login.html");
                return;

            }

            console.log("Authenticated user:", data.session.user.email);

            // Display User Profile
            const currentUser = data.session.user;

            const profileName = document.getElementById("profileName");
            const profileEmail = document.getElementById("profileEmail");
            const profileAvatar = document.querySelector(".profile-avatar");

            const fullName = currentUser.user_metadata?.full_name || "User";

            if (profileName) {
                profileName.textContent = fullName;
            }

            if (profileEmail) {
                profileEmail.textContent = currentUser.email;
            }

            if (profileAvatar) {
                profileAvatar.textContent = fullName.charAt(0).toUpperCase();
            }

            // Logout Function
            const logoutButton = document.getElementById("logoutButton");

            if (logoutButton) {

                logoutButton.addEventListener("click", async function () {

                    logoutButton.disabled = true;
                    logoutButton.textContent = "Logging out...";

                    try {

                        const { error } = await supabaseClient.auth.signOut();

                        if (error) {
                            throw error;
                        }

                        window.location.replace("pages/login.html");

                    } catch (error) {

                        console.error("Logout failed:", error.message);

                        logoutButton.disabled = false;
                        logoutButton.textContent = "Logout";

                    }

                });

            }

            // Business Registration Function
            const businessForm = document.getElementById("businessForm");

            if (businessForm) {

                businessForm.addEventListener("submit", async function (event) {

                    event.preventDefault();

                    const businessName = document
                        .getElementById("businessName")
                        .value.trim();

                    const businessMessage = document.getElementById("businessMessage");
                    const businessButton = document.getElementById("businessSubmitButton");

                    businessMessage.textContent = "";

                    if (!businessName) {
                        businessMessage.style.color = "#dc2626";
                        businessMessage.textContent = "Please enter a business name.";
                        return;
                    }

                    businessButton.disabled = true;
                    businessButton.textContent = "Registering...";

                    try {

                        const { data, error } = await supabaseClient.rpc(
                            "register_business",
                            {
                                p_business_name: businessName
                            }
                        );

                        if (error) {
                            throw error;
                        }
                        // Set Newly Registered Business as Active Business

                        localStorage.setItem("activeBusinessId", data);

                        localStorage.setItem("activeBusinessName", businessName);

                        updateActiveBusiness();

                        businessMessage.style.color = "#16a34a";
                        businessMessage.textContent =
                            "Business registered successfully!";

                        businessForm.reset();

                        await loadBusinesses();
                        await loadExpenseRecords();
                        console.log("New Business ID:", data);

                    } catch (error) {

                        businessMessage.style.color = "#dc2626";
                        businessMessage.textContent = error.message;

                        console.error("Business Registration Error:", error);

                    } finally {

                        businessButton.disabled = false;
                        businessButton.textContent = "Register Business";

                    }

                });

            }

// Update Active Business Display
function updateActiveBusiness() {

    const activeBusinessName = localStorage.getItem(
        "activeBusinessName"
    );

    const activeBusinessNameElement =
        document.getElementById("activeBusinessName");

    const activeBusinessStatus =
        document.getElementById("activeBusinessStatus");

    if (!activeBusinessNameElement || !activeBusinessStatus) {
        return;
    }

    if (activeBusinessName) {

        activeBusinessNameElement.textContent =
            activeBusinessName;

        activeBusinessStatus.textContent =
            "This business is currently active.";

    } else {

        activeBusinessNameElement.textContent =
            "No business selected";

        activeBusinessStatus.textContent =
            "Please select a business to continue.";

    }

}

            // Load Registered Businesses
            async function loadBusinesses() {

                const businessList = document.getElementById("businessList");

                if (!businessList) return;

                businessList.textContent = "Loading businesses...";

                try {

                    const { data, error } = await supabaseClient
                        .from("business_members")
                        .select("role, businesses(id, business_name)")
                        .eq("user_id", currentUser.id);

                    if (error) {
                        throw error;
                    }

                    businessList.replaceChildren();

                    if (!data || data.length === 0) {

                        businessList.textContent = "No businesses registered yet.";

                        return;
                    }

                    data.forEach(function (membership) {

                        const business = membership.businesses;

                        if (!business) return;

                        const item = document.createElement("div");
                        item.className = "business-list-item";

                        const details = document.createElement("div");

                        const name = document.createElement("h4");
                        name.textContent = business.business_name;

                        const id = document.createElement("p");
                        id.textContent = "Business ID: " + business.id;

                        const role = document.createElement("span");
                        role.className = "business-role";
                        role.textContent = membership.role.toUpperCase();

                        details.appendChild(name);
                        details.appendChild(id);

                        item.appendChild(details);
                        item.appendChild(role);

                        const selectButton = document.createElement("button");

                        selectButton.textContent = "Select Business";
                        selectButton.type = "button";


                        selectButton.addEventListener("click", async function () {
                        localStorage.setItem("activeBusinessId", business.id);
                        localStorage.setItem("activeBusinessName", business.business_name);
                        updateActiveBusiness();

                        await loadExpenseRecords();
                        await loadBusinessTeam();
                            });


                        item.appendChild(selectButton);

                        businessList.appendChild(item);

                    });

                } catch (error) {

                    console.error("Business Loading Error:", error);

                    businessList.textContent =
                        "Unable to load businesses. Please try again.";

                }

            }

// LOAD BUSINESS TEAM MEMBERS

async function loadBusinessTeam() {

    const businessTeamList =
        document.getElementById("businessTeamList");

    const businessTeamSection =
        document.getElementById("businessTeamSection");
    
    let membership = null;

    const businessManagementSection =
        document.getElementById("businessManagementSection");

    if (!businessTeamList) return;

    const activeBusinessId =
        localStorage.getItem("activeBusinessId");

    if (!activeBusinessId) {
        businessTeamList.textContent =
            "Please select a business first.";
        return;
    }

// CHECK CURRENT USER ROLE
const staffInvitationForm =
    document.querySelector(".staff-invitation-form");

if (staffInvitationForm) {

    const { data: { user }, error: userError } =
        await supabaseClient.auth.getUser();

    if (userError || !user) {
        throw userError || new Error("User not authenticated.");
    }

    const { data: membershipData, error: membershipError } =
    await supabaseClient
        .from("business_members")
        .select("role")
        .eq("business_id", activeBusinessId)
        .eq("user_id", user.id)
        .maybeSingle();

membership = membershipData;

    if (membershipError) {
        throw membershipError;
    }

    staffInvitationForm.style.display =
        membership && membership.role === "owner"
            ? "block"
            : "none";
}

// CONTROL BUSINESS MANAGEMENT VISIBILITY
if (businessManagementSection) {
    businessManagementSection.style.display =
        membership && membership.role === "owner"
            ? "block"
            : "none";
}

// DISPLAY BUSINESS TEAM SECTION
if (businessTeamSection) {
    businessTeamSection.style.display =
        membership ? "block" : "none";
}

// CONTROL STAFF WORKSPACE ROLE BADGE

const staffWorkspaceRole =
    document.getElementById("staffWorkspaceRole");

if (staffWorkspaceRole) {

    staffWorkspaceRole.style.display =
        membership && membership.role === "staff"
            ? "flex"
            : "none";

}

// CONTROL STAFF QUICK ACCESS

const staffQuickAccess =
    document.getElementById("staffQuickAccess");

if (staffQuickAccess) {

    staffQuickAccess.style.display =
        membership && membership.role === "staff"
            ? "block"
            : "none";

}

// CONTROL STAFF EXPENSE SUMMARY

const expenseSummarySection =
    document.getElementById("expenseSummarySection");

if (expenseSummarySection) {

    expenseSummarySection.style.display =
        membership
            ? "block"
            : "none";

}

// CONTROL EXPENSE VISUALIZATION

const expenseVisualizationSection =
    document.getElementById("expenseVisualizationSection");

if (expenseVisualizationSection) {

    expenseVisualizationSection.style.display =
        membership
            ? "block"
            : "none";

}

// CONTROL MONTHLY EXPENSE TREND

const monthlyExpenseSection =
    document.getElementById("monthlyExpenseSection");

if (monthlyExpenseSection) {

    monthlyExpenseSection.style.display =
        membership
            ? "block"
            : "none";

}

// CONTROL CATEGORY BREAKDOWN

const categoryBreakdownSection =
    document.getElementById("categoryBreakdownSection");

if (categoryBreakdownSection) {

    categoryBreakdownSection.style.display =
        membership
            ? "block"
            : "none";

}

// CONTROL EXPENSE INSIGHTS

const expenseInsightsSection =
    document.getElementById("expenseInsightsSection");

if (expenseInsightsSection) {
    expenseInsightsSection.style.display =
        membership ? "block" : "none";
}

// CONTROL SMART EXPENSE ALERTS

const smartExpenseAlertsSection =
    document.getElementById("smartExpenseAlertsSection");

if (smartExpenseAlertsSection) {
    smartExpenseAlertsSection.style.display =
        membership ? "block" : "none";
}

// CONTROL EXPENSE PERFORMANCE DASHBOARD

const expensePerformanceSection =
    document.getElementById("expensePerformanceSection");

if (expensePerformanceSection) {
    expensePerformanceSection.style.display =
        membership ? "block" : "none";
}

    businessTeamList.textContent =
        "Loading team members...";

    try {

        const { data, error } =
            await supabaseClient.functions.invoke(
                "get-business-team",
                {
                    body: {
                        business_id: activeBusinessId
                    }
                }
            );

        if (error) {
            throw error;
        }

        if (data.error) {
            throw new Error(data.error);
        }

        const members = data.members;

        businessTeamList.replaceChildren();

        if (!members || members.length === 0) {

            businessTeamList.textContent =
                "No team members found.";

            return;
        }

        members.forEach(function (member) {

            const memberCard =
                document.createElement("div");

            memberCard.className =
                "business-team-member";

            const memberDetails =
                document.createElement("div");

            const memberEmail =
                document.createElement("p");

            memberEmail.textContent =
                "Email: " + member.email;

            const memberId =
                document.createElement("p");

            memberId.textContent =
                "Member ID: " + member.user_id;

            const memberRole =
                document.createElement("span");

            memberRole.className =
                "business-team-role";

            memberRole.textContent =
                member.role.toUpperCase();

            memberDetails.appendChild(memberEmail);
            memberDetails.appendChild(memberId);

            memberCard.appendChild(memberDetails);
            memberCard.appendChild(memberRole);

            businessTeamList.appendChild(memberCard);

        });

    } catch (error) {

        console.error(
            "Business Team Loading Error:",
            error
        );

        businessTeamList.textContent =
            "Unable to load team members.";

    }

}


// SEND STAFF INVITATION

const staffInvitationForm =
    document.getElementById("staffInvitationForm");

if (staffInvitationForm) {

    staffInvitationForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            const staffEmail =
                document.getElementById(
                    "staffInvitationEmail"
                ).value.trim();

            const staffInvitationButton =
                document.getElementById(
                    "staffInvitationButton"
                );

            const staffInvitationMessage =
                document.getElementById(
                    "staffInvitationMessage"
                );

            const activeBusinessId =
                localStorage.getItem("activeBusinessId");

            if (!activeBusinessId) {

                staffInvitationMessage.textContent =
                    "Please select a business first.";

                staffInvitationMessage.style.color =
                    "#dc2626";

                return;
            }

            staffInvitationButton.disabled = true;

            staffInvitationButton.textContent =
                "Sending Invitation...";

            staffInvitationMessage.textContent =
                "Processing staff invitation...";

            try {

                const { data, error } =
                    await supabaseClient.functions.invoke(
                        "invite-business-staff",
                        {
                            body: {
                                email: staffEmail,
                                business_id: activeBusinessId
                            }
                        }
                    );

                if (error) {
                    throw error;
                }

                if (data.error) {
                    throw new Error(data.error);
                }

                staffInvitationMessage.textContent =
                    data.message;

                staffInvitationMessage.style.color =
                    "#16a34a";

                staffInvitationForm.reset();

                await loadBusinessTeam();

            } catch (error) {

                console.error(
                    "Staff Invitation Error:",
                    error
                );

                staffInvitationMessage.textContent =
                    error.message ||
                    "Unable to send staff invitation.";

                staffInvitationMessage.style.color =
                    "#dc2626";

            } finally {

                staffInvitationButton.disabled = false;

                staffInvitationButton.textContent =
                    "Send Invitation";

            }

        }
    );

}

// Load businesses when dashboard opens
await loadBusinesses();

// Restore Previously Selected Business
const savedBusinessId = localStorage.getItem(
    "activeBusinessId"
);

const savedBusinessName = localStorage.getItem(
    "activeBusinessName"
);

if (savedBusinessId && savedBusinessName) {

    updateActiveBusiness();

}

await loadExpenseRecords();
await loadBusinessTeam();


// =================================
// LOAD EXPENSE RECORDS
// =================================

async function loadExpenseRecords() {

    const expenseRecordsList = document.getElementById("expenseRecordsList");
    const summaryTotalExpenses = document.getElementById("summaryTotalExpenses");
    const summaryFixedCost = document.getElementById("summaryFixedCost");
    const summaryVariableCost = document.getElementById("summaryVariableCost");
    const summaryTotalTransactions = document.getElementById("summaryTotalTransactions");
    const visualFixedCost = document.getElementById("visualFixedCost");
    const visualVariableCost = document.getElementById("visualVariableCost");
    const visualTotalExpenses = document.getElementById("visualTotalExpenses");
    const monthlyExpenseChart =
    document.getElementById("monthlyExpenseChart");
    const categoryBreakdownChart =
    document.getElementById("categoryBreakdownChart");
    const highestExpenseCategory =
    document.getElementById("highestExpenseCategory");

    const averageExpense =
    document.getElementById("averageExpense");

    const largestTransaction =
    document.getElementById("largestTransaction");

    const totalExpenseCategories =
    document.getElementById("totalExpenseCategories");

    const currentMonthExpenses =
    document.getElementById("currentMonthExpenses");

    const previousMonthExpenses =
    document.getElementById("previousMonthExpenses");

    const monthlyExpenseChange =
    document.getElementById("monthlyExpenseChange");

    const monthlyExpenseComparisonMessage =
    document.getElementById("monthlyExpenseComparisonMessage");

    const smartExpenseAlerts =
    document.getElementById("smartExpenseAlerts");

    const expensePerformanceOverview =
    document.getElementById("expensePerformanceOverview");

    const fixedCostPercentageDisplay =
    document.getElementById("fixedCostPercentage");

    const variableCostPercentageDisplay =
    document.getElementById("variableCostPercentage");

    const fixedCostProgress = document.getElementById("fixedCostProgress");
    const variableCostProgress = document.getElementById("variableCostProgress");


    if (!expenseRecordsList) return;

    const activeBusinessId =
        localStorage.getItem("activeBusinessId");

    let currentUserRole = null;

   if (!activeBusinessId) {

    expenseRecordsList.textContent =
        "Please select a business first.";

    summaryTotalExpenses.textContent = "RM 0.00";
    summaryFixedCost.textContent = "RM 0.00";
    summaryVariableCost.textContent = "RM 0.00";
    summaryTotalTransactions.textContent = "0";
    visualFixedCost.textContent = "RM 0.00";
    visualVariableCost.textContent = "RM 0.00";
    visualTotalExpenses.textContent = "RM 0.00";
    monthlyExpenseChart.textContent =
    "Please select a business first.";
    categoryBreakdownChart.textContent =
    "Please select a business first.";
    highestExpenseCategory.textContent = "-";

    averageExpense.textContent = "RM 0.00";

    largestTransaction.textContent = "RM 0.00";

    totalExpenseCategories.textContent = "0";

    currentMonthExpenses.textContent = "RM 0.00";

    previousMonthExpenses.textContent = "RM 0.00";

    monthlyExpenseChange.textContent = "0%";

    monthlyExpenseComparisonMessage.textContent =
    "Please select a business first.";

    monthlyExpenseChange.style.color = "#64748b";

    expensePerformanceOverview.textContent =
    "Please select a business first.";

    fixedCostProgress.style.width = "0%";
    variableCostProgress.style.width = "0%";
    fixedCostPercentageDisplay.textContent = "0%";
    variableCostPercentageDisplay.textContent = "0%";
    return;
}

    expenseRecordsList.textContent =
        "Loading expense records...";

    try {
                const { data: { user }, error: userError } =
            await supabaseClient.auth.getUser();

        if (userError) {
            throw userError;
        }

        if (user && activeBusinessId) {

            const { data: membership, error: membershipError } =
                await supabaseClient
                    .from("business_members")
                    .select("role")
                    .eq("business_id", activeBusinessId)
                    .eq("user_id", user.id)
                    .maybeSingle();

            if (membershipError) {
                throw membershipError;
            }

            currentUserRole = membership?.role || null;

            console.log("Detected Expense Role:", currentUserRole);
        }

        const { data, error } = await supabaseClient
            .from("expenses")
            .select(
                "id, description, category, cost_type, amount, expense_date"
            )
            .eq("business_id", activeBusinessId)
            .order("expense_date", { ascending: false });

        if (error) {
            throw error;
        }

// Calculate Monthly Expense Trend

const monthlyExpenseData = [];

const currentDate = new Date();

for (let i = 5; i >= 0; i--) {

    const monthDate = new Date(
        currentDate.getFullYear(),
        currentDate.getMonth() - i,
        1
    );

    const monthKey =
        monthDate.getFullYear() + "-" +
        String(monthDate.getMonth() + 1).padStart(2, "0");

    const monthName = monthDate.toLocaleDateString(
        "en-US",
        {
            month: "short",
            year: "numeric"
        }
    );

    const monthlyTotal = data.reduce(function (total, expense) {

        if (expense.expense_date.startsWith(monthKey)) {
            return total + Number(expense.amount || 0);
        }

        return total;

    }, 0);

    monthlyExpenseData.push({
        month: monthName,
        total: monthlyTotal
    });
}

// Display Monthly Expense Chart

monthlyExpenseChart.replaceChildren();

const maxMonthlyExpense = Math.max(
    ...monthlyExpenseData.map(function (item) {
        return item.total;
    }),
    1
);

const chartContainer = document.createElement("div");

chartContainer.style.display = "flex";
chartContainer.style.alignItems = "flex-end";
chartContainer.style.justifyContent = "space-around";
chartContainer.style.gap = "12px";
chartContainer.style.height = "230px";
chartContainer.style.width = "100%";

monthlyExpenseData.forEach(function (item) {

    const column = document.createElement("div");

    column.style.flex = "1";
    column.style.display = "flex";
    column.style.flexDirection = "column";
    column.style.alignItems = "center";
    column.style.justifyContent = "flex-end";
    column.style.height = "100%";
    column.style.gap = "8px";

    const amount = document.createElement("span");

    amount.textContent = "RM " + item.total.toFixed(0);
    amount.style.fontSize = "11px";
    amount.style.color = "#64748b";

    const bar = document.createElement("div");

    bar.style.width = "70%";
    bar.style.maxWidth = "55px";
    bar.style.height =
        (item.total / maxMonthlyExpense * 160) + "px";
    bar.style.minHeight = item.total > 0 ? "4px" : "0";
    bar.style.background = "#2563eb";
    bar.style.borderRadius = "7px 7px 0 0";
    bar.style.transition = "height 0.4s ease";

    const label = document.createElement("span");

    label.textContent = item.month;
    label.style.fontSize = "11px";
    label.style.color = "#64748b";
    label.style.textAlign = "center";

    column.appendChild(amount);
    column.appendChild(bar);
    column.appendChild(label);

    chartContainer.appendChild(column);

});

monthlyExpenseChart.appendChild(chartContainer);

// Calculate Monthly Expense Comparison

const comparisonDate = new Date();

const currentMonthKey =
    comparisonDate.getFullYear() + "-" +
    String(comparisonDate.getMonth() + 1).padStart(2, "0");

const previousMonthDate = new Date(
    comparisonDate.getFullYear(),
    comparisonDate.getMonth() - 1,
    1
);

const previousMonthKey =
    previousMonthDate.getFullYear() + "-" +
    String(previousMonthDate.getMonth() + 1).padStart(2, "0");

// Calculate Current Month Expenses

const currentMonthTotal = data.reduce(function (total, expense) {

    if (expense.expense_date.startsWith(currentMonthKey)) {
        return total + Number(expense.amount || 0);
    }

    return total;

}, 0);

// Calculate Previous Month Expenses

const previousMonthTotal = data.reduce(function (total, expense) {

    if (expense.expense_date.startsWith(previousMonthKey)) {
        return total + Number(expense.amount || 0);
    }

    return total;

}, 0);

// Calculate Expense Change Percentage

currentMonthExpenses.textContent =
    "RM " + currentMonthTotal.toFixed(2);

previousMonthExpenses.textContent =
    "RM " + previousMonthTotal.toFixed(2);

if (previousMonthTotal > 0) {

    const expenseChangePercentage =
        ((currentMonthTotal - previousMonthTotal) /
        previousMonthTotal) * 100;

    monthlyExpenseChange.textContent =
        Math.abs(expenseChangePercentage).toFixed(1) + "%";

    if (expenseChangePercentage > 0) {

        monthlyExpenseComparisonMessage.textContent =
            "Your expenses increased compared to last month.";

        monthlyExpenseChange.style.color = "#dc2626";

    } else if (expenseChangePercentage < 0) {

        monthlyExpenseComparisonMessage.textContent =
            "Your expenses decreased compared to last month.";

        monthlyExpenseChange.style.color = "#16a34a";

    } else {

        monthlyExpenseComparisonMessage.textContent =
            "Your expenses remained unchanged.";

        monthlyExpenseChange.style.color = "#64748b";

    }

} else if (currentMonthTotal > 0) {

    monthlyExpenseChange.textContent = "New Spending";

    monthlyExpenseComparisonMessage.textContent =
        "No previous-month expenses available for comparison.";

    monthlyExpenseChange.style.color = "#2563eb";

} else {

    monthlyExpenseChange.textContent = "0%";

    monthlyExpenseComparisonMessage.textContent =
        "No expenses recorded in either month.";

    monthlyExpenseChange.style.color = "#64748b";

}

// Calculate Expense Category Breakdown

// SMART EXPENSE ALERTS

smartExpenseAlerts.innerHTML = "";

let alertCount = 0;

function addSmartExpenseAlert(type, title, message) {

    const alertItem = document.createElement("div");
    alertItem.className = "smart-expense-alert-item " + type;

    const alertTitle = document.createElement("h4");
    alertTitle.textContent = title;

    const alertMessage = document.createElement("p");
    alertMessage.textContent = message;

    alertItem.appendChild(alertTitle);
    alertItem.appendChild(alertMessage);

    smartExpenseAlerts.appendChild(alertItem);

    alertCount++;
}

// 1. SIGNIFICANT EXPENSE INCREASE

if (
    previousMonthTotal > 0 &&
    currentMonthTotal >= previousMonthTotal * 1.3
) {

    const increasePercentage =
        ((currentMonthTotal - previousMonthTotal) /
        previousMonthTotal) * 100;

    addSmartExpenseAlert(
        "warning",
        "Significant Expense Increase",
        "Expenses increased by " +
        increasePercentage.toFixed(1) +
        "% compared to the previous month."
    );

}

// 2. HIGH-VALUE TRANSACTION

const averageTransactionAmount = data.length > 0
    ? data.reduce(function (total, expense) {
        return total + Number(expense.amount || 0);
    }, 0) / data.length
    : 0;

const highValueThreshold = Math.max(
    500,
    averageTransactionAmount * 2
);

const highValueTransactions = data.filter(function (expense) {
    return Number(expense.amount || 0) >= highValueThreshold;
});

highValueTransactions.forEach(function (expense) {

    addSmartExpenseAlert(
        "danger",
        "High-Value Transaction",
        expense.description +
        " recorded at RM " +
        Number(expense.amount).toFixed(2) +
        ". This transaction is above the monitoring threshold."
    );

});

// 3. NEW EXPENSE CATEGORY

const currentMonthCategories = new Set();

data.forEach(function (expense) {

    if (
        expense.expense_date.startsWith(currentMonthKey)
    ) {

        currentMonthCategories.add(
            expense.category || "Uncategorized"
        );

    }

});

const previousMonthCategories = new Set();

data.forEach(function (expense) {

    if (
        expense.expense_date.startsWith(previousMonthKey)
    ) {

        previousMonthCategories.add(
            expense.category || "Uncategorized"
        );

    }

});

currentMonthCategories.forEach(function (category) {

    if (!previousMonthCategories.has(category)) {

        addSmartExpenseAlert(
            "info",
            "New Expense Category",
            "A new expense category was detected this month: " +
            category + "."
        );

    }

});

const categoryExpenseData = {};

data.forEach(function (expense) {

    const category = expense.category || "Uncategorized";

    if (!categoryExpenseData[category]) {
        categoryExpenseData[category] = 0;
    }

    categoryExpenseData[category] += Number(expense.amount || 0);

});

const categoryExpenseList = Object.entries(categoryExpenseData)
    .map(function (entry) {

        return {
            category: entry[0],
            total: entry[1]
        };

    })
    .sort(function (a, b) {
        return b.total - a.total;
    });

    // 4. SPENDING PATTERN ALERT

const categoryMonthlyTotals = {};

data.forEach(function (expense) {

    const category = expense.category || "Uncategorized";
    const month = expense.expense_date.substring(0, 7);

    if (!categoryMonthlyTotals[category]) {
        categoryMonthlyTotals[category] = {};
    }

    if (!categoryMonthlyTotals[category][month]) {
        categoryMonthlyTotals[category][month] = 0;
    }

    categoryMonthlyTotals[category][month] +=
        Number(expense.amount || 0);

});

Object.entries(categoryMonthlyTotals).forEach(function (entry) {

    const category = entry[0];
    const monthlyTotals = entry[1];

    const currentTotal = monthlyTotals[currentMonthKey] || 0;
    const previousTotal = monthlyTotals[previousMonthKey] || 0;

    if (
        previousTotal > 0 &&
        currentTotal > previousTotal * 1.5
    ) {

        const increasePercentage =
            ((currentTotal - previousTotal) / previousTotal) * 100;

        addSmartExpenseAlert(
            "warning",
            "Unusual Spending Pattern",
            category +
            " expenses increased by " +
            increasePercentage.toFixed(1) +
            "% compared to the previous month."
        );

    }

});

// DISPLAY MESSAGE WHEN NO ALERTS ARE FOUND

if (alertCount === 0) {

    addSmartExpenseAlert(
        "success",
        "All Clear",
        "No unusual expense activity detected. Your business expenses are within the current monitoring rules."
    );

}

    // Calculate Expense Insights

// 1. Highest Expense Category

if (categoryExpenseList.length > 0) {

    highestExpenseCategory.textContent =
        categoryExpenseList[0].category;

} else {

    highestExpenseCategory.textContent = "-";

}


// 2. Average Expense

const totalExpenseAmount = data.reduce(function (total, expense) {

    return total + Number(expense.amount || 0);

}, 0);

const averageExpenseAmount =
    data.length > 0
        ? totalExpenseAmount / data.length
        : 0;

averageExpense.textContent =
    "RM " + averageExpenseAmount.toFixed(2);


// 3. Largest Transaction

const largestExpenseAmount = Math.max(
    ...data.map(function (expense) {
        return Number(expense.amount || 0);
    }),
    0
);

largestTransaction.textContent =
    "RM " + largestExpenseAmount.toFixed(2);


// 4. Total Expense Categories

totalExpenseCategories.textContent =
    categoryExpenseList.length.toString();

    // Display Expense Category Breakdown

categoryBreakdownChart.replaceChildren();

const categoryChartContainer = document.createElement("div");

categoryChartContainer.style.display = "flex";
categoryChartContainer.style.flexDirection = "column";
categoryChartContainer.style.gap = "18px";

const maxCategoryExpense = Math.max(
    ...categoryExpenseList.map(function (item) {
        return item.total;
    }),
    1
);

categoryExpenseList.forEach(function (item) {

    const categoryItem = document.createElement("div");

    categoryItem.style.display = "flex";
    categoryItem.style.flexDirection = "column";
    categoryItem.style.gap = "8px";

    const categoryHeader = document.createElement("div");

    categoryHeader.style.display = "flex";
    categoryHeader.style.justifyContent = "space-between";
    categoryHeader.style.alignItems = "center";
    categoryHeader.style.gap = "10px";

    const categoryName = document.createElement("span");

    categoryName.textContent = item.category;
    categoryName.style.fontSize = "13px";
    categoryName.style.fontWeight = "600";
    categoryName.style.color = "#334155";

    const categoryAmount = document.createElement("span");

    categoryAmount.textContent = "RM " + item.total.toFixed(2);
    categoryAmount.style.fontSize = "13px";
    categoryAmount.style.fontWeight = "600";
    categoryAmount.style.color = "#1e293b";

    const progressTrack = document.createElement("div");

    progressTrack.style.width = "100%";
    progressTrack.style.height = "12px";
    progressTrack.style.background = "#e2e8f0";
    progressTrack.style.borderRadius = "20px";
    progressTrack.style.overflow = "hidden";

    const progressBar = document.createElement("div");

    progressBar.style.width =
        (item.total / maxCategoryExpense * 100) + "%";

    progressBar.style.height = "100%";
    progressBar.style.background = "#2563eb";
    progressBar.style.borderRadius = "20px";
    progressBar.style.transition = "width 0.4s ease";

    categoryHeader.appendChild(categoryName);
    categoryHeader.appendChild(categoryAmount);

    progressTrack.appendChild(progressBar);

    categoryItem.appendChild(categoryHeader);
    categoryItem.appendChild(progressTrack);

    categoryChartContainer.appendChild(categoryItem);

});

categoryBreakdownChart.appendChild(categoryChartContainer);

        const totalExpenses = data.reduce(function (total, expense) {
    return total + Number(expense.amount || 0);
}, 0);

const fixedCost = data.reduce(function (total, expense) {
    if (expense.cost_type === "fixed") {
        return total + Number(expense.amount || 0);
    }

    return total;
}, 0);

const variableCost = data.reduce(function (total, expense) {
    if (expense.cost_type === "variable") {
        return total + Number(expense.amount || 0);
    }

    return total;
}, 0);

summaryTotalExpenses.textContent =
    "RM " + totalExpenses.toFixed(2);

summaryFixedCost.textContent =
    "RM " + fixedCost.toFixed(2);

summaryVariableCost.textContent =
    "RM " + variableCost.toFixed(2);

summaryTotalTransactions.textContent = data.length.toString();
// Update Expense Visualization Values

visualFixedCost.textContent =
    "RM " + fixedCost.toFixed(2);

visualVariableCost.textContent =
    "RM " + variableCost.toFixed(2);

visualTotalExpenses.textContent =
    "RM " + totalExpenses.toFixed(2);


// Calculate Progress Bar Percentages

const fixedPercentage =
    totalExpenses > 0
        ? (fixedCost / totalExpenses) * 100
        : 0;

const variablePercentage =
    totalExpenses > 0
        ? (variableCost / totalExpenses) * 100
        : 0;

fixedCostPercentageDisplay.textContent =
    fixedPercentage.toFixed(1) + "%";

variableCostPercentageDisplay.textContent =
    variablePercentage.toFixed(1) + "%";

// Update Progress Bars

fixedCostProgress.style.width =
    fixedPercentage + "%";

variableCostProgress.style.width =
    variablePercentage + "%";

        expenseRecordsList.replaceChildren();

        if (!data || data.length === 0) {

            expenseRecordsList.textContent =
                "No expense records found.";


        }

        data.forEach(function (expense) {

            const item = document.createElement("div");
            item.className = "expense-item expense-record-item";
            item.dataset.costType = expense.cost_type;
            item.dataset.expenseDate = expense.expense_date;
            item.dataset.amount = expense.amount;

            const details = document.createElement("div");
            details.className = "expense-record-details";

            const description = document.createElement("h4");
            description.textContent = expense.description;

            const category = document.createElement("p");
            category.textContent =
                "Category: " + expense.category;

            const date = document.createElement("p");
            date.textContent =
                "Date: " + expense.expense_date;

            const type = document.createElement("span");
            type.className = "expense-record-type";
            type.textContent =
                expense.cost_type.toUpperCase();

            const amount = document.createElement("div");
            amount.className = "expense-record-amount";
            amount.textContent =
                "RM " + Number(expense.amount).toFixed(2);


const deleteButton = document.createElement("button");
deleteButton.textContent = "Delete";
deleteButton.type = "button";
deleteButton.className = "delete-expense-button";

const editButton = document.createElement("button");
editButton.textContent = "Edit";
editButton.type = "button";
editButton.className = "edit-expense-button";


editButton.addEventListener("click", async function () {

    const newDescription = prompt(
        "Enter new expense description:",
        expense.description
    );

    if (newDescription === null) return;

    if (!newDescription.trim()) {
        alert("Expense description cannot be empty.");
        return;
    }

    const newCategory = prompt(
        "Enter new expense category:",
        expense.category
    );

    if (newCategory === null) return;

    if (!newCategory.trim()) {
        alert("Expense category cannot be empty.");
        return;
    }

    const newCostType = prompt(
        "Enter new cost type (fixed or variable):",
        expense.cost_type
    );

    if (newCostType === null) return;

    const normalizedCostType = newCostType.trim().toLowerCase();

    if (!["fixed", "variable"].includes(normalizedCostType)) {
        alert("Cost type must be fixed or variable.");
        return;
    }

    const newAmount = prompt(
        "Enter new expense amount (RM):",
        expense.amount
    );

    if (newAmount === null) return;

    const normalizedAmount = Number(newAmount);

    if (!Number.isFinite(normalizedAmount) || normalizedAmount <= 0) {
        alert("Please enter a valid amount greater than zero.");
        return;
    }

    const newDate = prompt(
        "Enter new expense date (YYYY-MM-DD):",
        expense.expense_date
    );

    if (newDate === null) return;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(newDate)) {
        alert("Please enter a valid date in YYYY-MM-DD format.");
        return;
    }

    
const [year, month, day] = newDate.split("-").map(Number);

const parsedDate = new Date(year, month - 1, day);

if (
    parsedDate.getFullYear() !== year ||
    parsedDate.getMonth() !== month - 1 ||
    parsedDate.getDate() !== day
) {
    alert("Please enter a valid calendar date.");
    return;
}


    editButton.disabled = true;
    editButton.textContent = "Updating...";

    try {

        const { data, error } = await supabaseClient
            .from("expenses")
            .update({
                description: newDescription.trim(),
                category: newCategory.trim(),
                cost_type: normalizedCostType,
                amount: normalizedAmount,
                expense_date: newDate
            })
            .eq("id", expense.id)
            .eq("business_id", activeBusinessId)
            .select();

        if (error) {
            throw error;
        }


        if (!data || data.length === 0) {
            throw new Error("No expense record was updated.");
        }

        alert("Expense updated successfully!");

        await loadExpenseRecords();

    } catch (error) {

        console.error("Expense Update Error:", error);

        alert("Unable to update expense: " + error.message);

        editButton.disabled = false;
        editButton.textContent = "Edit";

    }

});


deleteButton.addEventListener("click", async function () {

    const confirmDelete = confirm(
        "Are you sure you want to delete this expense?"
    );

    if (!confirmDelete) {
        return;
    }

    deleteButton.disabled = true;
    deleteButton.textContent = "Deleting...";

    try {

        const { error } = await supabaseClient
            .from("expenses")
            .delete()
            .eq("id", expense.id)
            .eq("business_id", activeBusinessId);

        if (error) {
            throw error;
        }

        await loadExpenseRecords();

    } catch (error) {

        console.error("Expense Deletion Error:", error);

        alert("Unable to delete expense: " + error.message);

        deleteButton.disabled = false;
        deleteButton.textContent = "Delete";

    }

});

            details.appendChild(description);
            details.appendChild(category);
            details.appendChild(date);
            details.appendChild(type);

        item.appendChild(details);
item.appendChild(amount);

console.log("Current User Role:", currentUserRole);

if (currentUserRole === "owner") {
    item.appendChild(editButton);
    item.appendChild(deleteButton);
}   

            expenseRecordsList.appendChild(item);

        });

    // EXPENSE PERFORMANCE DASHBOARD

expensePerformanceOverview.innerHTML = "";

// Calculate Expense Performance Metrics

const performanceTotalExpenses = data.reduce(
    function (total, expense) {
        return total + Number(expense.amount || 0);
    },
    0
);

const performanceTotalTransactions = data.length;

const performanceAverageExpense =
    performanceTotalTransactions > 0
        ? performanceTotalExpenses / performanceTotalTransactions
        : 0;

const performanceCurrentMonthExpenses = currentMonthTotal;

const performancePreviousMonthExpenses = previousMonthTotal;

const performanceExpenseChange =
    performancePreviousMonthExpenses > 0
        ? (
            (performanceCurrentMonthExpenses -
            performancePreviousMonthExpenses) /
            performancePreviousMonthExpenses
        ) * 100
        : 0;

        // DISPLAY PERFORMANCE METRIC CARDS

const performanceMetrics = [
    {
        title: "Total Expenses",
        value: "RM " + performanceTotalExpenses.toFixed(2),
        description: "Overall business expenses"
    },
    {
        title: "Total Transactions",
        value: performanceTotalTransactions.toString(),
        description: "Recorded expense transactions"
    },
    {
        title: "Average Expense",
        value: "RM " + performanceAverageExpense.toFixed(2),
        description: "Average amount per transaction"
    },
    {
        title: "Current Month",
        value: "RM " + performanceCurrentMonthExpenses.toFixed(2),
        description: "Current monthly spending"
    },
    {
        title: "Previous Month",
        value: "RM " + performancePreviousMonthExpenses.toFixed(2),
        description: "Previous monthly spending"
    },
    {
        title: "Expense Change",
        value: performancePreviousMonthExpenses > 0
        ? performanceExpenseChange.toFixed(1) + "%"
        : "N/A",
        description: "Compared to previous month"
    }
];

performanceMetrics.forEach(function (metric) {

    const metricCard = document.createElement("div");

    metricCard.className = "performance-metric-card";

    const metricTitle = document.createElement("h4");
    metricTitle.textContent = metric.title;

    const metricValue = document.createElement("p");
    metricValue.textContent = metric.value;

    const metricDescription = document.createElement("span");
    metricDescription.textContent = metric.description;

    metricCard.appendChild(metricTitle);
    metricCard.appendChild(metricValue);
    metricCard.appendChild(metricDescription);

    expensePerformanceOverview.appendChild(metricCard);

});

// EXPENSE CHANGE PERFORMANCE INDICATOR

const expenseChangeCard = expensePerformanceOverview.lastElementChild;

const expenseChangeValue = expenseChangeCard.querySelector("p");

if (performancePreviousMonthExpenses <= 0) {

    expenseChangeValue.style.color = "#64748b";

} else if (performanceExpenseChange > 0) {

    expenseChangeValue.style.color = "#dc2626";

} else if (performanceExpenseChange < 0) {

    expenseChangeValue.style.color = "#16a34a";

} else {

    expenseChangeValue.style.color = "#64748b";

}

    } catch (error) {

    console.error("Expense Loading Error:", error);

    expenseRecordsList.textContent =
        "Unable to load expense records.";
    monthlyExpenseChart.textContent =
        "Unable to load monthly expense data.";
    categoryBreakdownChart.textContent =
        "Unable to load expense category data.";
    highestExpenseCategory.textContent = "Unavailable";

    expensePerformanceOverview.textContent =
    "Unable to load expense performance data.";

    averageExpense.textContent = "Unavailable";

    largestTransaction.textContent = "Unavailable";

    totalExpenseCategories.textContent = "Unavailable";

    currentMonthExpenses.textContent = "Unavailable";

    previousMonthExpenses.textContent = "Unavailable";

    monthlyExpenseChange.textContent = "Unavailable";

    monthlyExpenseComparisonMessage.textContent =
    "Unable to load monthly comparison data.";

    summaryTotalExpenses.textContent = "RM 0.00";
    summaryFixedCost.textContent = "RM 0.00";
    summaryVariableCost.textContent = "RM 0.00";
    summaryTotalTransactions.textContent = "0";
    visualFixedCost.textContent = "RM 0.00";
    visualVariableCost.textContent = "RM 0.00";
    visualTotalExpenses.textContent = "RM 0.00";

    fixedCostProgress.style.width = "0%";
    variableCostProgress.style.width = "0%";
    fixedCostPercentageDisplay.textContent = "0%";
    variableCostPercentageDisplay.textContent = "0%";

}

}


const expenseSearchInput = document.getElementById("expenseSearchInput");
const expenseTypeFilter = document.getElementById("expenseTypeFilter");

const expenseDateFilter = document.getElementById("expenseDateFilter");
const expenseSort = document.getElementById("expenseSort");
const resetExpenseFilters = document.getElementById("resetExpenseFilters");
const customDateRange = document.getElementById("customDateRange");
const expenseStartDate = document.getElementById("expenseStartDate");
const expenseEndDate = document.getElementById("expenseEndDate");

function applyExpenseFilters() {

    const searchTerm = expenseSearchInput.value
        .trim()
        .toLowerCase();

    const selectedType = expenseTypeFilter.value;
    const selectedDate = expenseDateFilter.value;

    const today = new Date();

    const todayString =
        today.getFullYear() + "-" +
        String(today.getMonth() + 1).padStart(2, "0") + "-" +
        String(today.getDate()).padStart(2, "0");

    const currentMonth = todayString.slice(0, 7);
    const currentYear = today.getFullYear().toString();

    const startDate = expenseStartDate.value;
    const endDate = expenseEndDate.value;

    const expenseItems = expenseRecordsList.querySelectorAll(".expense-item");

const selectedSort = expenseSort.value;

const sortedItems = Array.from(expenseItems);

sortedItems.sort(function (a, b) {

    const dateA = a.dataset.expenseDate;
    const dateB = b.dataset.expenseDate;

    const amountA = Number(a.dataset.amount);
    const amountB = Number(b.dataset.amount);

    if (selectedSort === "newest") {
        return dateB.localeCompare(dateA);
    }

    if (selectedSort === "oldest") {
        return dateA.localeCompare(dateB);
    }

    if (selectedSort === "highest") {
        return amountB - amountA;
    }

    if (selectedSort === "lowest") {
        return amountA - amountB;
    }

    return 0;

});

sortedItems.forEach(function (item) {
    expenseRecordsList.appendChild(item);
});

    expenseItems.forEach(function (item) {

        const expenseText = item.textContent.toLowerCase();
        const costType = item.dataset.costType;
        const expenseDate = item.dataset.expenseDate;

        const matchesSearch = expenseText.includes(searchTerm);

        const matchesType =
            selectedType === "all" ||
            costType === selectedType;

        let matchesDate = true;

        if (selectedDate === "today") {
            matchesDate = expenseDate === todayString;

        } else if (selectedDate === "month") {
            matchesDate = expenseDate.startsWith(currentMonth);

        } else if (selectedDate === "year") {
            matchesDate = expenseDate.startsWith(currentYear);

        } else if (selectedDate === "custom") {

            matchesDate =
                startDate !== "" &&
                endDate !== "" &&
                startDate <= endDate &&
                expenseDate >= startDate &&
                expenseDate <= endDate;
        }

        if (matchesSearch && matchesType && matchesDate) {
            item.style.display = "";
        } else {
            item.style.display = "none";
        }

    });

}

if (expenseSearchInput) {
    expenseSearchInput.addEventListener("input", applyExpenseFilters);
}

if (expenseTypeFilter) {
    expenseTypeFilter.addEventListener("change", applyExpenseFilters);
}

if (expenseDateFilter) {

    expenseDateFilter.addEventListener("change", function () {

        customDateRange.classList.toggle(
            "active",
            expenseDateFilter.value === "custom"
        );

        applyExpenseFilters();

    });

}

if (expenseStartDate) {
    expenseStartDate.addEventListener("change", applyExpenseFilters);
}

if (expenseEndDate) {
    expenseEndDate.addEventListener("change", applyExpenseFilters);
}


if (expenseSort) {
    expenseSort.addEventListener("change", applyExpenseFilters);
}

if (resetExpenseFilters) {

    resetExpenseFilters.addEventListener("click", function () {

        expenseSearchInput.value = "";

        expenseTypeFilter.value = "all";

        expenseDateFilter.value = "all";

        expenseStartDate.value = "";
        expenseEndDate.value = "";

        expenseSort.value = "newest";

        customDateRange.classList.remove("active");

        applyExpenseFilters();

    });

}

// =================================
// ADD EXPENSE FUNCTION
// =================================

const expenseForm = document.getElementById("expenseForm");

if (expenseForm) {

    expenseForm.addEventListener("submit", async function (event) {

        event.preventDefault();

        const expenseMessage =
            document.getElementById("expenseMessage");

        const expenseButton =
            document.getElementById("expenseSubmitButton");

        const activeBusinessId =
            localStorage.getItem("activeBusinessId");

        let currentUserRole = null;

const { data: { user }, error: userError } =
    await supabaseClient.auth.getUser();

if (userError) {
    throw userError;
}

console.log("User ID:", user?.id);
console.log("Active Business ID:", activeBusinessId);

if (user && activeBusinessId) {

    const { data: membership, error: membershipError } =
        await supabaseClient
            .from("business_members")
            .select("role")
            .eq("business_id", activeBusinessId)
            .eq("user_id", user.id)
            .maybeSingle();

    if (membershipError) {
        throw membershipError;
    }

    currentUserRole = membership?.role || null;
    console.log("Membership Data:", membership);
    console.log("Detected Role:", currentUserRole);
}

        const description =
            document.getElementById("expenseDescription").value.trim();

        const category =
            document.getElementById("expenseCategory").value.trim();

        const costType =
            document.getElementById("expenseType").value;

        const amount =
            Number(document.getElementById("expenseAmount").value);

        const expenseDate =
            document.getElementById("expenseDate").value;

        expenseMessage.textContent = "";

        // Check active business
        if (!activeBusinessId) {

            expenseMessage.style.color = "#dc2626";
            expenseMessage.textContent =
                "Please select an active business first.";

            return;
        }

        // Validate expense details
        if (
            !description ||
            !category ||
            !costType ||
            !expenseDate ||
            !Number.isFinite(amount) ||
            amount <= 0
        ) {

            expenseMessage.style.color = "#dc2626";
            expenseMessage.textContent =
                "Please complete all fields correctly.";

            return;
        }

        expenseButton.disabled = true;
        expenseButton.textContent = "Saving Expense...";

        try {

            const { error } = await supabaseClient
                .from("expenses")
                .insert({

                    business_id: activeBusinessId,
                    created_by: currentUser.id,
                    description: description,
                    category: category,
                    cost_type: costType,
                    amount: amount,
                    expense_date: expenseDate

                });

            if (error) {
                throw error;
            }

            expenseMessage.style.color = "#16a34a";
            expenseMessage.textContent =
                "Expense recorded successfully!";

            expenseForm.reset();

            await loadExpenseRecords();

            console.log("Expense recorded successfully.");

        } catch (error) {

            console.error("Expense Recording Error:", error);

            expenseMessage.style.color = "#dc2626";
            expenseMessage.textContent =
                error.message || "Unable to record expense.";

        } finally {

            expenseButton.disabled = false;
            expenseButton.textContent = "Add Expense";

        }

    });

}

        } catch (error) {

            console.error("Session verification failed:", error.message);

            window.location.replace("pages/login.html");

        }

    }

});

// DASHBOARD NAVIGATION

const dashboardNavLinks =
    document.querySelectorAll(".dashboard-nav-link");

const dashboardSections = [
    document.getElementById("dashboardOverview"),
    document.getElementById("businessTeamSection"),
    document.getElementById("expenseManagementSection"),
    document.getElementById("financialOverviewSection"),
    document.getElementById("expenseAnalyticsSection")
].filter(Boolean);

const navObserver = new IntersectionObserver(entries => {

    entries.forEach(entry => {

        if (entry.isIntersecting) {

            dashboardNavLinks.forEach(link => {

                link.classList.toggle(
                    "active",
                    link.getAttribute("href") ===
                    `#${entry.target.id}`
                );

            });

        }

    });

}, {
    rootMargin: "-100px 0px -65% 0px"
});

dashboardSections.forEach(section => {
    navObserver.observe(section);
});

// DASHBOARD CURRENT DATE

const dashboardCurrentDate =
    document.getElementById("dashboardCurrentDate");

if (dashboardCurrentDate) {

    const today = new Date();

    dashboardCurrentDate.textContent =
        today.toLocaleDateString("en-MY", {
            day: "numeric",
            month: "short",
            year: "numeric"
        });

}