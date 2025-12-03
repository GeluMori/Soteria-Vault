// Unlock vault
async function unlockVault() {
    const master = document.getElementById("masterPassword").value;

    if (!master) {
        alert("Enter your master password!");
        return;
    }

    sessionStorage.setItem("master", master);
    window.location.href = "dashboard.html";
}

// Press Enter to unlock
document.getElementById("masterPassword").addEventListener("keydown", function(event) {
    if (event.key === "Enter") {
        unlockVault();
    }
});
