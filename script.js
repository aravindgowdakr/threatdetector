// Global state and DOM elements
let attackInterval;
let attempts = 0;
let blocked = 0;
let breached = 0;

const logList = document.getElementById("log-list");
const attemptsEl = document.getElementById("attempts");
const blockedEl = document.getElementById("blocked");
const breachedEl = document.getElementById("breached");
const alertSound = document.getElementById("alert-sound");
const threatShield = document.getElementById("threat-shield");

// Modal elements
const modalOverlay = document.getElementById("alert-modal");
const modalTitle = document.getElementById("modal-title");
const modalMessage = document.getElementById("modal-message");

// Function to show custom modal instead of alert()
function showModal(title, message) {
    modalTitle.innerText = title;
    modalMessage.innerText = message;
    modalOverlay.classList.remove("hidden");
}

// Function to hide the custom modal
function hideModal() {
    modalOverlay.classList.add("hidden");
}

// Function to handle login form submission
function handleLogin(e) {
    e.preventDefault();
    const user = document.getElementById('username').value;
    const pass = document.getElementById('password').value;

    if (user === "admin" && pass === "1234") {
        showModal("Login Successful", "Redirecting to dashboard...");
        setTimeout(() => {
            window.location.href = "dashboard.html";
        }, 1500);
    } else {
        showModal("Login Failed", "Invalid username or password.");
    }
}

// Function to simulate a brute force attack on the login page
function simulateBruteForce() {
    let count = 0;
    const maxAttempts = 10;
    showModal("Simulating Brute Force", `Starting a simulated brute force attack with ${maxAttempts} attempts...`);

    const bruteForceInterval = setInterval(() => {
        count++;
        log(`Attempt ${count} of ${maxAttempts}: Trying common passwords...`, "neutral");

        if (count >= maxAttempts) {
            clearInterval(bruteForceInterval);
            log("Brute force simulation finished.", "neutral");
            showModal("Simulation Complete", `The system successfully blocked all ${maxAttempts} brute force attempts.`);
        }
    }, 1000);
}

// Event listener for login form on index.html
const loginForm = document.getElementById('login-form');
if (loginForm) {
    loginForm.addEventListener('submit', handleLogin);
}

// Dashboard functions
function startAttack() {
    // Stop any existing attack first
    if (attackInterval) {
        stopAttack();
    }
    
    log("Attack simulation started...", "neutral");
    threatShield.classList.remove("text-green-500", "text-red-500", "animate-bounce");
    threatShield.classList.add("text-yellow-500", "animate-pulse");

    attackInterval = setInterval(() => {
        attempts++;
        attemptsEl.innerText = attempts;

        const r = Math.random();
        // Simulating different attack types and outcomes
        if (r < 0.2) {
            log("Scanning open ports on the target...", "info");
        } else if (r < 0.4) {
            log("Attempting SQL injection on a login field...", "info");
        } else if (r < 0.85) { // 45% chance of being blocked
            blocked++;
            blockedEl.innerText = blocked;
            log("Suspicious activity detected! Connection blocked by firewall.", "success");
            threatShield.classList.remove("text-yellow-500");
            threatShield.classList.add("text-green-500", "animate-bounce");
            alertSound.play();
        } else { // 15% chance of being breached
            breached++;
            breachedEl.innerText = breached;
            log("🔥 Critical breach detected! Data exfiltration in progress!", "failed");
            threatShield.classList.remove("text-green-500", "text-yellow-500", "animate-bounce");
            threatShield.classList.add("text-red-500", "animate-pulse");
            alertSound.play();
        }
        
        // Resetting shield color after an event
        setTimeout(() => {
            if (breached === 0) {
                threatShield.classList.remove("text-red-500", "animate-pulse");
                threatShield.classList.add("text-green-500");
            }
        }, 1000);
        
    }, 2000);
}

function stopAttack() {
    clearInterval(attackInterval);
    attackInterval = null; // Clear the interval ID
    log("Attack simulation stopped.", "neutral");
    threatShield.classList.remove("text-red-500", "text-yellow-500", "animate-pulse", "animate-bounce");
    threatShield.classList.add("text-green-500");
}

function clearLog() {
    if (attackInterval) {
        stopAttack();
    }
    logList.innerHTML = "";
    attempts = blocked = breached = 0;
    attemptsEl.innerText = blockedEl.innerText = breachedEl.innerText = "0";
    log("Log cleared.", "neutral");
}

// Function to dynamically add log entries
function log(msg, type) {
    const li = document.createElement("li");
    li.classList.add("text-sm", "py-1", "rounded-md", "px-2");
    
    // Set color based on log type
    switch (type) {
        case "success":
            li.classList.add("bg-green-800", "text-green-300");
            break;
        case "failed":
            li.classList.add("bg-red-800", "text-red-300");
            break;
        case "info":
            li.classList.add("text-gray-400");
            break;
        default:
            li.classList.add("text-gray-300");
            break;
    }

    li.innerText = `${new Date().toLocaleTimeString()} - ${msg}`;
    // Add log to the top of the list
    logList.prepend(li);
}

// Function to export logs as a JSON file
function exportLogs() {
    const logs = [...logList.children].map(li => {
        const timestamp = li.innerText.split(' - ')[0];
        const message = li.innerText.split(' - ')[1];
        const type = li.classList.contains("bg-green-800") ? "success" : 
                     li.classList.contains("bg-red-800") ? "failed" : "neutral";
        return { timestamp, message, type };
    }).reverse(); // Reverse to get chronological order

    const dataStr = JSON.stringify(logs, null, 2);
    const blob = new Blob([dataStr], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    
    const a = document.createElement('a');
    a.href = url;
    a.download = `cyber-logs-${new Date().toISOString()}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showModal("Logs Exported", "The log data has been exported to a JSON file.");
}

// Function to toggle dark mode (though we're already in a dark theme, this can be extended)
function toggleDarkMode() {
    const body = document.body;
    const themeIcon = document.getElementById("theme-icon");
    if (body.classList.contains("dark-mode")) {
        body.classList.remove("dark-mode");
        body.classList.remove("bg-gray-800");
        body.classList.add("bg-gray-100");
        themeIcon.classList.remove("fa-sun");
        themeIcon.classList.add("fa-moon");
    } else {
        body.classList.add("dark-mode");
        body.classList.remove("bg-gray-100");
        body.classList.add("bg-gray-800");
        themeIcon.classList.remove("fa-moon");
        themeIcon.classList.add("fa-sun");
    }
}
