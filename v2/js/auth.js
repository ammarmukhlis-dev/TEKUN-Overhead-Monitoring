
/* =================================
   SME EXPENSE & OVERHEAD MONITOR
   AUTHENTICATION SYSTEM
================================= */

// Login Function

document.addEventListener("DOMContentLoaded", function () {

    const loginForm = document.getElementById("loginForm");

    if (loginForm) {

        loginForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const email = document.getElementById("email").value.trim();
            const password = document.getElementById("password").value;

            const loginMessage = document.getElementById("loginMessage");
            const loginButton = loginForm.querySelector("button");

            loginButton.disabled = true;
            loginButton.textContent = "Logging in...";

            loginMessage.textContent = "";

            try {

                const { data, error } = await window.supabaseClient.auth.signInWithPassword({
                    email: email,
                    password: password
                });

                if (error) {
                    throw error;
                }

                loginMessage.style.color = "#16a34a";
                loginMessage.textContent = "Login successful! Redirecting...";

                window.location.href = "../index.html";

            } catch (error) {

                loginMessage.style.color = "#dc2626";
                loginMessage.textContent = error.message;

            } finally {

                loginButton.disabled = false;
                loginButton.textContent = "Login";

            }

        });

    }

});


// =================================
// USER REGISTRATION FUNCTION
// =================================

document.addEventListener("DOMContentLoaded", function () {

    const registerForm = document.getElementById("registerForm");

    if (registerForm) {

        registerForm.addEventListener("submit", async function (event) {

            event.preventDefault();

            const fullName = document.getElementById("fullName").value.trim();
            const email = document.getElementById("email").value.trim();
            const password = document.getElementById("password").value;
            const confirmPassword = document.getElementById("confirmPassword").value;

            const registerMessage = document.getElementById("registerMessage");
            const registerButton = registerForm.querySelector("button");

            registerMessage.textContent = "";

            if (password !== confirmPassword) {
                registerMessage.style.color = "#dc2626";
                registerMessage.textContent = "Passwords do not match.";
                return;
            }

            registerButton.disabled = true;
            registerButton.textContent = "Creating Account...";

            try {

                const { data, error } = await supabaseClient.auth.signUp({
                    email: email,
                    password: password,
                    options: {
                        data: {
                            full_name: fullName
                        }
                    }
                });

                if (error) {
                    throw error;
                }

                registerMessage.style.color = "#16a34a";
                registerMessage.textContent =
                    "Registration successful! Please check your email to confirm your account.";

                registerForm.reset();

            } catch (error) {

                registerMessage.style.color = "#dc2626";
                registerMessage.textContent = error.message;

            } finally {

                registerButton.disabled = false;
                registerButton.textContent = "Create Account";

            }

        });

    }

});


// STAFF INVITATION ACCEPTANCE

const acceptInvitationForm =
    document.getElementById("acceptInvitationForm");

if (acceptInvitationForm) {

    // VERIFY INVITATION SESSION

    (async function () {

        const invitationMessage =
            document.getElementById("invitationMessage");

        const acceptButton =
            document.getElementById("acceptInvitationButton");

        try {

            const { data, error } =
                await supabaseClient.auth.getSession();

            if (error) {
                throw error;
            }

            if (!data.session) {

                invitationMessage.textContent =
                    "Invalid or expired invitation link. Please request a new invitation.";

                invitationMessage.style.color =
                    "#dc2626";

                acceptButton.disabled = true;

                return;
            }

            invitationMessage.textContent =
                "Invitation verified. You can create your password.";

            invitationMessage.style.color =
                "#16a34a";

        } catch (error) {

            console.error(
                "Invitation Session Error:",
                error
            );

            invitationMessage.textContent =
                "Unable to verify invitation. Please try again.";

            invitationMessage.style.color =
                "#dc2626";

            acceptButton.disabled = true;

        }

    })();

    acceptInvitationForm.addEventListener(
        "submit",
        async function (event) {

            event.preventDefault();

            const password =
                document.getElementById(
                    "invitationPassword"
                ).value;

            const confirmPassword =
                document.getElementById(
                    "confirmInvitationPassword"
                ).value;

            const invitationMessage =
                document.getElementById(
                    "invitationMessage"
                );

            const acceptButton =
                document.getElementById(
                    "acceptInvitationButton"
                );

            if (password.length < 8) {

                invitationMessage.textContent =
                    "Password must contain at least 8 characters.";

                invitationMessage.style.color =
                    "#dc2626";

                return;
            }

            if (password !== confirmPassword) {

                invitationMessage.textContent =
                    "Passwords do not match.";

                invitationMessage.style.color =
                    "#dc2626";

                return;
            }

            acceptButton.disabled = true;
            acceptButton.textContent =
                "Creating Account...";

            invitationMessage.textContent =
                "Processing your invitation...";

            try {

                const { data, error } =
                    await supabaseClient.auth.updateUser({
                        password: password
                    });

                if (error) {
                    throw error;
                }

                if (!data.user) {
                    throw new Error(
                        "Unable to verify your account."
                    );
                }

                invitationMessage.textContent =
                    "Account password created successfully!";

                invitationMessage.style.color =
                    "#16a34a";

                acceptButton.textContent =
                    "Account Created";
                
acceptButton.disabled = true;

// Create Dashboard Link
const dashboardLink = document.createElement("a");

dashboardLink.href = "../index.html";
dashboardLink.textContent = "Continue to Dashboard";

dashboardLink.style.display = "block";
dashboardLink.style.textAlign = "center";
dashboardLink.style.marginTop = "18px";
dashboardLink.style.color = "#2563eb";
dashboardLink.style.fontWeight = "600";
dashboardLink.style.textDecoration = "none";

acceptInvitationForm.appendChild(dashboardLink);


            } catch (error) {

                console.error(
                    "Invitation Acceptance Error:",
                    error
                );

                invitationMessage.textContent =
                    error.message ||
                    "Unable to complete your invitation.";

                invitationMessage.style.color =
                    "#dc2626";

                acceptButton.disabled = false;
                acceptButton.textContent =
                    "Create Account";

            }

        }
    );

}
