// ========== UNLOCK VAULT (DASHBOARD VERSION) ==========
// Here we **do not** read masterPassword from the DOM.
// We ONLY use the value already stored in sessionStorage by index.html.
async function unlockVault() {
    const master = sessionStorage.getItem("master");

    if (!master) {
        // No master stored? Kick back to login page.
        window.location.href = "index.html";
        return;
    }

    try {
        const response = await fetch("http://localhost:5000/unlock", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ master })
        });

        const data = await response.json();
        console.log("UNLOCK RESPONSE:", data);

        if (!data.success) {
            alert("Invalid Master Password!");
            sessionStorage.removeItem("master");
            window.location.href = "index.html";
            return;
        }

        // Expecting: data.entries = [{ service, username, password }]
        loadPasswords(data.entries || []);

    } catch (err) {
        console.error("Error unlocking vault:", err);
        alert("Backend not running!");
    }
}

// ========== RENDER PASSWORD TABLE ==========
function loadPasswords(entries) {
    const tableBody = document.getElementById("passwordTableBody");
    tableBody.innerHTML = "";

    entries.forEach((entry, index) => {
        const row = document.createElement("tr");

        row.innerHTML = `
            <td>${entry.service}</td>
            <td>${entry.username}</td>
            <td class="passField">********</td>
            <td>
                <button class="showBtn">Show</button>
                <button class="copyBtn">Copy</button>
                <button class="deleteBtn">Delete</button>
            </td>
        `;

        tableBody.appendChild(row);

        const passCell = row.querySelector(".passField");
        const showBtn = row.querySelector(".showBtn");
        const copyBtn = row.querySelector(".copyBtn");
        const deleteBtn = row.querySelector(".deleteBtn");

        // SHOW / HIDE — using backend /decrypt with encrypted base64 password
        showBtn.addEventListener("click", async () => {
            const master = sessionStorage.getItem("master");
            if (!master) {
                window.location.href = "index.html";
                return;
            }

            if (passCell.textContent === "********") {
                try {
                    const response = await fetch("http://localhost:5000/decrypt", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            master,
                            encrypted: entry.password
                        })
                    });

                    const data = await response.json();
                    passCell.textContent = data.password || "ERR";
                } catch (err) {
                    console.error("Decrypt error:", err);
                    passCell.textContent = "ERR";
                }
            } else {
                passCell.textContent = "********";
            }
        });

        // COPY — copies DECRYPTED password (if visible) or decrypts on the fly
        copyBtn.addEventListener("click", async () => {
            const master = sessionStorage.getItem("master");
            if (!master) {
                window.location.href = "index.html";
                return;
            }

            let toCopy = passCell.textContent;
            if (toCopy === "********") {
                // If not currently shown, decrypt first
                try {
                    const response = await fetch("http://localhost:5000/decrypt", {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify({
                            master,
                            encrypted: entry.password
                        })
                    });

                    const data = await response.json();
                    toCopy = data.password || "";
                } catch (err) {
                    console.error("Decrypt error for copy:", err);
                    alert("Failed to decrypt password for copy.");
                    return;
                }
            }

            if (!toCopy) {
                alert("Nothing to copy.");
                return;
            }

            navigator.clipboard.writeText(toCopy);
            alert("Copied!");
        });

        // DELETE
deleteBtn.addEventListener("click", async () => {
    const master = sessionStorage.getItem("master");
    if (!master) {
        window.location.href = "index.html";
        return;
    }

    try {
        await fetch("http://localhost:5000/delete", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                master,
                encrypted: entry.password
            })
        });

        unlockVault(); // Refresh table
    } catch (err) {
        console.error("Delete error:", err);
        alert("Failed to delete entry.");
    }
});
    });
}

// ========== SAVE NEW PASSWORD ==========
async function savePassword() {
    const master = sessionStorage.getItem("master");
    if (!master) {
        window.location.href = "index.html";
        return;
    }

    const service = document.getElementById("serviceInput").value.trim();
    const username = document.getElementById("userInput").value.trim();
    const password = document.getElementById("passInput").value.trim();

    if (!service || !username || !password) {
        alert("Please fill in all fields.");
        return;
    }

    try {
        const response = await fetch("http://localhost:5000/add", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ master, service, username, password })
        });

        const data = await response.json();
        console.log("ADD RESPONSE:", data);

        if (data.success) {
            // Reload vault to show updated entries
            unlockVault();

            // Hide form + clear inputs
            document.getElementById("newPasswordForm").style.display = "none";
            document.getElementById("serviceInput").value = "";
            document.getElementById("userInput").value = "";
            document.getElementById("passInput").value = "";
        } else {
            alert("Error saving password!");
        }
    } catch (err) {
        console.error("Save error:", err);
        alert("Backend error while saving.");
    }
}

// ========== BASIC BUTTON WIRING ==========
document.getElementById("logoutBtn").addEventListener("click", () => {
    sessionStorage.removeItem("master");
    window.location.href = "index.html";
});

document.getElementById("addNewBtn").addEventListener("click", () => {
    document.getElementById("newPasswordForm").style.display = "block";
});

document.getElementById("savePasswordBtn").addEventListener("click", savePassword);

// ========== PASSWORD GENERATOR UI ==========
const genModal = document.getElementById("generatorModal");
const openGeneratorBtn = document.getElementById("openGeneratorBtn");
const closeGeneratorBtn = document.getElementById("closeGeneratorBtn");

// OPEN modal
openGeneratorBtn.addEventListener("click", () => {
    genModal.style.display = "flex";
});

// CLOSE modal
closeGeneratorBtn.addEventListener("click", () => {
    genModal.style.display = "none";
});

// Close when clicking outside content
window.addEventListener("click", (event) => {
    if (event.target === genModal) {
        genModal.style.display = "none";
    }
});

// Generate password
document.getElementById("generateBtn").addEventListener("click", () => {
    const length = parseInt(document.getElementById("genLength").value, 10);

    const includeNumbers = document.getElementById("includeNumbers").checked;
    const includeSymbols = document.getElementById("includeSymbols").checked;

    const letters = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";
    const nums = "0123456789";
    const symbols = "!@#$%^&*()[]{}<>?~_-+=";

    let characters = letters;
    if (includeNumbers) characters += nums;
    if (includeSymbols) characters += symbols;

    let result = "";
    for (let i = 0; i < length; i++) {
        result += characters[Math.floor(Math.random() * characters.length)];
    }

    document.getElementById("generatedOutput").textContent = result;
});

// Use generated password → auto-fill add form
document.getElementById("useGenBtn").addEventListener("click", () => {
    const password = document.getElementById("generatedOutput").textContent;
    if (!password) {
        alert("Generate a password first!");
        return;
    }

    document.getElementById("passInput").value = password;
    document.getElementById("newPasswordForm").style.display = "block";
    genModal.style.display = "none";
});

// Copy generated password
document.getElementById("copyGenBtn").addEventListener("click", () => {
    const text = document.getElementById("generatedOutput").textContent;
    if (!text) {
        alert("Nothing to copy.");
        return;
    }
    navigator.clipboard.writeText(text);
    alert("Copied!");
});

// ========== AUTO-UNLOCK ON DASHBOARD LOAD ==========
window.addEventListener("DOMContentLoaded", () => {
    unlockVault();
});
