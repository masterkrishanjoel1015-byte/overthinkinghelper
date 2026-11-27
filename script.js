
/* =====================================================
   OVERTHINKING HELPER
   MAIN JAVASCRIPT FILE
   Emerald Galaxy + Royal Gold + White Sakura
===================================================== */


/* =====================================================
   1. GENERAL STORAGE FUNCTIONS
===================================================== */

// Get saved information from browser storage
function getData(key) {
    try {
        const data = JSON.parse(localStorage.getItem(key));
        return Array.isArray(data) ? data : [];
    } catch (error) {
        return [];
    }
}

// Save information in browser storage
function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

// Get current user
function getCurrentUser() {
    try {
        return JSON.parse(localStorage.getItem("currentUser"));
    } catch (error) {
        return null;
    }
}

// Generate a unique record ID
function generateId() {
    return Date.now().toString() + Math.random().toString(16).slice(2);
}

// Display safe text inside HTML
function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, function(character) {
        const characters = {
            "&": "&amp;",
            "<": "&lt;",
            ">": "&gt;",
            '"': "&quot;",
            "'": "&#039;"
        };

        return characters[character];
    });
}

// Display a message on a page
function showMessage(id, message) {
    const element = document.getElementById(id);

    if (element) {
        element.textContent = message;
    }
}


/* =====================================================
   2. USER SIGN UP
===================================================== */

function setupSignup() {
    const form = document.getElementById("signupForm");

    if (!form) return;

    form.addEventListener("submit", function(event) {
        event.preventDefault();

        const name = document.getElementById("signupName").value.trim();
        const email = document.getElementById("signupEmail").value.trim().toLowerCase();
        const password = document.getElementById("signupPassword").value;
        const confirmPassword = document.getElementById("confirmPassword").value;

        if (!name || !email || !password || !confirmPassword) {
            showMessage("signupMessage", "Please complete all fields.");
            return;
        }

        if (password.length < 6) {
            showMessage("signupMessage", "Password must contain at least 6 characters.");
            return;
        }

        if (password !== confirmPassword) {
            showMessage("signupMessage", "Passwords do not match.");
            return;
        }

        const users = getData("users");

        const existingUser = users.find(function(user) {
            return user.email === email;
        });

        if (existingUser) {
            showMessage("signupMessage", "This email is already registered.");
            return;
        }

        const newUser = {
            id: generateId(),
            name: name,
            email: email,
            password: password
        };

        users.push(newUser);
        saveData("users", users);

        localStorage.setItem("currentUser", JSON.stringify({
            name: newUser.name,
            email: newUser.email
        }));

        showMessage("signupMessage", "Account created successfully!");

        setTimeout(function() {
            window.location.href = "dashboard.html";
        }, 1000);
    });
}


/* =====================================================
   3. USER LOGIN
===================================================== */

function setupLogin() {
    const form = document.getElementById("loginForm");

    if (!form) return;

    form.addEventListener("submit", function(event) {
        event.preventDefault();

        const email = document.getElementById("loginEmail").value.trim().toLowerCase();
        const password = document.getElementById("loginPassword").value;

        const users = getData("users");

        const user = users.find(function(account) {
            return account.email === email &&
                   account.password === password;
        });

        if (!user) {
            showMessage("loginMessage", "Incorrect email or password.");
            return;
        }

        localStorage.setItem("currentUser", JSON.stringify({
            name: user.name,
            email: user.email
        }));

        showMessage("loginMessage", "Login successful! Welcome back.");

        setTimeout(function() {
            window.location.href = "dashboard.html";
        }, 800);
    });
}


/* =====================================================
   4. LOGOUT
===================================================== */

function logout() {
    const confirmLogout = confirm("Are you sure you want to logout?");

    if (!confirmLogout) return;

    localStorage.removeItem("currentUser");

    window.location.href = "index.html";
}


/* =====================================================
   5. DASHBOARD
===================================================== */

function setupDashboard() {
    const greeting = document.getElementById("dashboardGreeting");

    if (!greeting) return;

    const user = getCurrentUser();

    if (user) {
        greeting.textContent = "Welcome, " + user.name + " 🌸";
    } else {
        greeting.textContent = "Welcome to Your Universe 🌸";
    }

    const moods = getData("moods");
    const journals = getData("journals");
    const sleeps = getData("sleeps");

    const moodCount = document.getElementById("moodCount");
    const journalCount = document.getElementById("journalCount");
    const sleepCount = document.getElementById("sleepCount");

    if (moodCount) {
        moodCount.textContent = moods.length;
    }

    if (journalCount) {
        journalCount.textContent = journals.length;
    }

    if (sleepCount) {
        sleepCount.textContent = sleeps.length;
    }

    const quotes = [
        "You deserve peace, happiness and time to grow.",
        "Take one small step at a time. 🌷",
        "Your thoughts do not define your future.",
        "Every new day is another opportunity.",
        "Be gentle with yourself. You are learning.",
        "Your mind deserves a peaceful moment."
    ];

    const quoteElement = document.getElementById("dailyQuote");

    if (quoteElement) {
        const randomIndex = Math.floor(Math.random() * quotes.length);
        quoteElement.textContent = quotes[randomIndex];
    }
}


/* =====================================================
   6. MOOD TRACKER
===================================================== */

function setupMoodTracker() {
    const form = document.getElementById("moodForm");

    if (!form) return;

    form.addEventListener("submit", function(event) {
        event.preventDefault();

        const selectedMood = document.querySelector('input[name="mood"]:checked');

        if (!selectedMood) {
            showMessage("moodMessage", "Please select your mood.");
            return;
        }

        const note = document.getElementById("moodNote").value.trim();

        const moodRecord = {
            id: generateId(),
            mood: selectedMood.value,
            note: note,
            date: new Date().toLocaleDateString(),
            createdAt: new Date().toISOString()
        };

        const moods = getData("moods");

        moods.unshift(moodRecord);

        saveData("moods", moods);

        form.reset();

        showMessage("moodMessage", "Your mood has been saved successfully! 🌷");
    });
}


/* =====================================================
   7. MOOD HISTORY
===================================================== */

function renderMoodHistory() {
    const container = document.getElementById("moodHistoryList");

    if (!container) return;

    const moods = getData("moods");

    if (moods.length === 0) {
        container.innerHTML = `
            <p class="empty-message">
                No mood records available yet.
                Start tracking your emotions today! 🌷
            </p>
        `;
        return;
    }

    container.innerHTML = moods.map(function(record) {
        return `
            <div class="history-item">

                <h3>${escapeHTML(record.mood)} ${getMoodEmoji(record.mood)}</h3>

                <p><strong>Date:</strong> ${escapeHTML(record.date)}</p>

                <p><strong>My Feelings:</strong>
                    ${escapeHTML(record.note || "No note added.")}
                </p>

                <div class="history-actions">
                    <button
                        type="button"
                        class="delete-btn"
                        onclick="deleteMood('${record.id}')"
                    >
                        Delete
                    </button>
                </div>

            </div>
        `;
    }).join("");
}

function getMoodEmoji(mood) {
    const emojis = {
        Happy: "😊",
        Sad: "😢",
        Angry: "😡",
        Anxious: "😰",
        Calm: "😌",
        Tired: "😴"
    };

    return emojis[mood] || "🌸";
}

function deleteMood(id) {
    if (!confirm("Do you want to delete this mood record?")) return;

    const moods = getData("moods").filter(function(record) {
        return record.id !== id;
    });

    saveData("moods", moods);

    renderMoodHistory();
}

function exportMoodHistory() {
    const moods = getData("moods");

    if (moods.length === 0) {
        alert("There are no mood records to export.");
        return;
    }

    const rows = [
        ["Date", "Mood", "Note"],
        ...moods.map(function(record) {
            return [record.date, record.mood, record.note || ""];
        })
    ];

    const csv = rows.map(function(row) {
        return row.map(function(value) {
            return '"' + String(value).replace(/"/g, '""') + '"';
        }).join(",");
    }).join("\n");

    const blob = new Blob(["\uFEFF" + csv], {
        type: "text/csv;charset=utf-8;"
    });

    const url = URL.createObjectURL(blob);

    const link = document.createElement("a");

    link.href = url;
    link.download = "Mood-History.csv";

    document.body.appendChild(link);
    link.click();
    link.remove();

    URL.revokeObjectURL(url);
}


/* =====================================================
   8. DAILY JOURNAL
===================================================== */

function setupJournal() {
    const form = document.getElementById("journalForm");

    if (!form) return;

    form.addEventListener("submit", function(event) {
        event.preventDefault();

        const title = document.getElementById("journalTitle").value.trim();
        const mood = document.getElementById("journalMood").value;
        const content = document.getElementById("journalContent").value.trim();

        if (!title || !mood || !content) {
            showMessage("journalMessage", "Please complete all required fields.");
            return;
        }

        const entry = {
            id: generateId(),
            title: title,
            mood: mood,
            content: content,
            date: new Date().toLocaleDateString(),
            createdAt: new Date().toISOString()
        };

        const journals = getData("journals");

        journals.unshift(entry);

        saveData("journals", journals);

        form.reset();

        showMessage("journalMessage", "Your journal entry has been saved! 💛");

        renderJournal();
    });
}


/* =====================================================
   9. DISPLAY JOURNAL ENTRIES
===================================================== */

function renderJournal(searchText = "") {
    const container = document.getElementById("journalList");

    if (!container) return;

    const journals = getData("journals");

    const search = searchText.toLowerCase();

    const filtered = journals.filter(function(entry) {
        return (
            entry.title.toLowerCase().includes(search) ||
            entry.content.toLowerCase().includes(search) ||
            entry.mood.toLowerCase().includes(search)
        );
    });

    if (filtered.length === 0) {
        container.innerHTML = `
            <p class="empty-message">
                No matching journal entries found. 💭
            </p>
        `;
        return;
    }

    container.innerHTML = filtered.map(function(entry) {
        return `
            <div class="history-item">

                <h3>${escapeHTML(entry.title)}</h3>

                <p><strong>Date:</strong> ${escapeHTML(entry.date)}</p>

                <p><strong>Mood:</strong>
                    ${escapeHTML(entry.mood)} ${getMoodEmoji(entry.mood)}
                </p>

                <p>${escapeHTML(entry.content).replace(/\n/g, "<br>")}</p>

                <div class="history-actions">

                    <button
                        type="button"
                        class="edit-btn"
                        onclick="editJournal('${entry.id}')"
                    >
                        Edit
                    </button>

                    <button
                        type="button"
                        class="delete-btn"
                        onclick="deleteJournal('${entry.id}')"
                    >
                        Delete
                    </button>

                </div>

            </div>
        `;
    }).join("");
}

function editJournal(id) {
    const journals = getData("journals");

    const entry = journals.find(function(item) {
        return item.id === id;
    });

    if (!entry) return;

    const newTitle = prompt("Edit journal title:", entry.title);

    if (newTitle === null || !newTitle.trim()) return;

    const newContent = prompt("Edit your thoughts:", entry.content);

    if (newContent === null || !newContent.trim()) return;

    entry.title = newTitle.trim();
    entry.content = newContent.trim();

    saveData("journals", journals);

    renderJournal(document.getElementById("journalSearch")?.value || "");

    showMessage("journalMessage", "Journal entry updated successfully!");
}

function deleteJournal(id) {
    if (!confirm("Are you sure you want to delete this journal entry?")) return;

    const journals = getData("journals").filter(function(entry) {
        return entry.id !== id;
    });

    saveData("journals", journals);

    renderJournal(document.getElementById("journalSearch")?.value || "");

    showMessage("journalMessage", "Journal entry deleted.");
}

function setupJournalSearch() {
    const search = document.getElementById("journalSearch");

    if (!search) return;

    search.addEventListener("input", function() {
        renderJournal(search.value);
    });
}


/* =====================================================
   10. SLEEP TRACKER
===================================================== */

function calculateSleepDuration(bedtime, wakeTime) {
    const start = bedtime.split(":").map(Number);
    const end = wakeTime.split(":").map(Number);

    let startMinutes = start[0] * 60 + start[1];
    let endMinutes = end[0] * 60 + end[1];

    if (endMinutes <= startMinutes) {
        endMinutes += 24 * 60;
    }

    const totalMinutes = endMinutes - startMinutes;

    const hours = Math.floor(totalMinutes / 60);
    const minutes = totalMinutes % 60;

    return {
        hours: hours,
        minutes: minutes,
        totalMinutes: totalMinutes,
        display: hours + " hours " + minutes + " minutes"
    };
}

function setupSleepTracker() {
    const form = document.getElementById("sleepForm");

    if (!form) return;

    const dateInput = document.getElementById("sleepDate");

    if (dateInput && !dateInput.value) {
        const today = new Date();

        const year = today.getFullYear();
        const month = String(today.getMonth() + 1).padStart(2, "0");
        const day = String(today.getDate()).padStart(2, "0");

        dateInput.value = year + "-" + month + "-" + day;
    }

    form.addEventListener("submit", function(event) {
        event.preventDefault();

        const date = document.getElementById("sleepDate").value;
        const bedtime = document.getElementById("bedtime").value;
        const wakeTime = document.getElementById("wakeTime").value;
        const note = document.getElementById("sleepNote").value.trim();

        if (!date || !bedtime || !wakeTime) {
            showMessage("sleepMessage", "Please complete the sleep details.");
            return;
        }

        if (bedtime === wakeTime) {
            showMessage("sleepMessage", "Bedtime and wake-up time cannot be the same.");
            return;
        }

        const duration = calculateSleepDuration(bedtime, wakeTime);

        const record = {
            id: generateId(),
            date: date,
            bedtime: bedtime,
            wakeTime: wakeTime,
            duration: duration.display,
            totalMinutes: duration.totalMinutes,
            note: note
        };

        const sleeps = getData("sleeps");

        sleeps.unshift(record);

        saveData("sleeps", sleeps);

        form.reset();

        dateInput.value = date;

        showMessage(
            "sleepMessage",
            "Sleep record saved! Duration: " + duration.display
        );

        renderSleepHistory();
    });
}


/* =====================================================
   11. DISPLAY SLEEP HISTORY
===================================================== */

function renderSleepHistory() {
    const container = document.getElementById("sleepHistoryList");

    if (!container) return;

    const sleeps = getData("sleeps");

    if (sleeps.length === 0) {
        container.innerHTML = `
            <p class="empty-message">
                No sleep records available yet. 🌙
            </p>
        `;
        return;
    }

    container.innerHTML = sleeps.map(function(record) {
        return `
            <div class="history-item">

                <h3>🌙 ${escapeHTML(record.duration)}</h3>

                <p><strong>Date:</strong> ${escapeHTML(record.date)}</p>

                <p><strong>Bedtime:</strong> ${escapeHTML(record.bedtime)}</p>

                <p><strong>Wake-up:</strong> ${escapeHTML(record.wakeTime)}</p>

                <p><strong>Notes:</strong>
                    ${escapeHTML(record.note || "No notes added.")}
                </p>

                <div class="history-actions">

                    <button
                        type="button"
                        class="delete-btn"
                        onclick="deleteSleep('${record.id}')"
                    >
                        Delete
                    </button>

                </div>

            </div>
        `;
    }).join("");
}

function deleteSleep(id) {
    if (!confirm("Do you want to delete this sleep record?")) return;

    const sleeps = getData("sleeps").filter(function(record) {
        return record.id !== id;
    });

    saveData("sleeps", sleeps);

    renderSleepHistory();
}


/* =====================================================
   12. BREATHING EXERCISE
===================================================== */

let breathingInterval = null;
let breathingPhase = 0;
let breathingSeconds = 4;
let breathingRunning = false;

const breathingPhases = [
    {
        name: "Inhale",
        duration: 4,
        className: "inhale"
    },
    {
        name: "Hold",
        duration: 4,
        className: "hold"
    },
    {
        name: "Exhale",
        duration: 6,
        className: "exhale"
    }
];

function updateBreathingDisplay() {
    const text = document.getElementById("breathingText");
    const timer = document.getElementById("breathingTimer");
    const circle = document.getElementById("breathingCircle");

    if (!text || !timer || !circle) return;

    const phase = breathingPhases[breathingPhase];

    text.textContent = phase.name;
    timer.textContent = String(breathingSeconds).padStart(2, "0");

    circle.classList.remove("inhale", "hold", "exhale");

    // Restart the animation for the current breathing phase
    void circle.offsetWidth;

    circle.classList.add(phase.className);
}

function breathingTick() {
    if (breathingSeconds > 1) {
        breathingSeconds--;
        updateBreathingDisplay();
        return;
    }

    breathingPhase = (breathingPhase + 1) % breathingPhases.length;

    breathingSeconds = breathingPhases[breathingPhase].duration;

    updateBreathingDisplay();
}

function startBreathing() {
    if (breathingRunning) return;

    breathingRunning = true;

    if (breathingPhase === 0 && breathingSeconds === 4) {
        updateBreathingDisplay();
    }

    showMessage("breathingMessage", "Follow the breathing circle gently.");

    breathingInterval = setInterval(breathingTick, 1000);
}

function pauseBreathing() {
    if (breathingInterval) {
        clearInterval(breathingInterval);
        breathingInterval = null;
    }

    breathingRunning = false;

    const circle = document.getElementById("breathingCircle");

    if (circle) {
        circle.classList.remove("inhale", "hold", "exhale");
    }

    showMessage("breathingMessage", "Exercise paused. Take your time.");
}

function resetBreathing() {
    pauseBreathing();

    breathingPhase = 0;
    breathingSeconds = 4;

    const text = document.getElementById("breathingText");
    const timer = document.getElementById("breathingTimer");
    const circle = document.getElementById("breathingCircle");

    if (text) text.textContent = "Ready?";

    if (timer) timer.textContent = "00";

    if (circle) {
        circle.classList.remove("inhale", "hold", "exhale");
    }

    showMessage("breathingMessage", "Ready to begin? Take a comfortable breath.");
}

function setupBreathing() {
    const start = document.getElementById("startBreathing");
    const pause = document.getElementById("pauseBreathing");
    const reset = document.getElementById("resetBreathing");

    if (!start || !pause || !reset) return;

    start.addEventListener("click", startBreathing);
    pause.addEventListener("click", pauseBreathing);
    reset.addEventListener("click", resetBreathing);
}


/* =====================================================
   13. SETTINGS
===================================================== */

function setupSettings() {
    const user = getCurrentUser();

    const nameInput = document.getElementById("profileName");
    const emailInput = document.getElementById("profileEmail");
    const petalCheckbox = document.getElementById("reducePetals");

    if (user) {
        if (nameInput) nameInput.value = user.name;
        if (emailInput) emailInput.value = user.email;
    }

    const settings = JSON.parse(
        localStorage.getItem("appSettings") || "{}"
    );

    if (petalCheckbox) {
        petalCheckbox.checked = Boolean(settings.reducePetals);
    }
}

function saveSettings() {
    const checkbox = document.getElementById("reducePetals");

    if (!checkbox) return;

    const settings = {
        reducePetals: checkbox.checked
    };

    localStorage.setItem("appSettings", JSON.stringify(settings));

    showMessage("settingsMessage", "Your preferences have been saved! 🌸");
}

function clearWellnessData() {
    const answer = confirm(
        "Are you sure? This will permanently delete all mood, journal and sleep records."
    );

    if (!answer) return;

    localStorage.removeItem("moods");
    localStorage.removeItem("journals");
    localStorage.removeItem("sleeps");

    showMessage("dataMessage", "Your wellness records have been cleared.");

    renderMoodHistory();
    renderJournal();
    renderSleepHistory();
}


/* =====================================================
   14. WHITE SAKURA PETAL ANIMATION
===================================================== */

function startPetals() {
    const settings = JSON.parse(
        localStorage.getItem("appSettings") || "{}"
    );

    if (settings.reducePetals) return;

    const symbols = ["🌸", "✿", "❀"];

    setInterval(function() {
        const petal = document.createElement("div");

        petal.className = "sakura-petal";

        petal.textContent = symbols[
            Math.floor(Math.random() * symbols.length)
        ];

        petal.style.left = Math.random() * 100 + "vw";

        petal.style.fontSize =
            (12 + Math.random() * 15) + "px";

        const duration = 6 + Math.random() * 7;

        petal.style.animationDuration = duration + "s";

        document.body.appendChild(petal);

        setTimeout(function() {
            petal.remove();
        }, duration * 1000);

    }, 700);
}


/* =====================================================
   15. START ALL PAGE FUNCTIONS
===================================================== */

document.addEventListener("DOMContentLoaded", function() {

    // Account pages
    setupSignup();
    setupLogin();

    // Dashboard
    setupDashboard();

    // Mood tracker and history
    setupMoodTracker();
    renderMoodHistory();

    // Journal
    setupJournal();
    renderJournal();
    setupJournalSearch();

    // Sleep tracker
    setupSleepTracker();
    renderSleepHistory();

    // Breathing exercise
    setupBreathing();

    // Settings
    setupSettings();

    // Sakura animation
    startPetals();

});
