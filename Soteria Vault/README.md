# Soteria Vault — Local Web UI AES-256 Password Manager

Soteria Vault is a secure, offline-only password vault designed for developers and privacy-focused users.  
It uses AES-256 encryption with secure key-stretching and stores all sensitive data **locally** with **no cloud services**, **no accounts**, and **no telemetry**.

Runs entirely through a **local browser-based interface** served from a Python backend.

---

## Features

| Capability | Status |
|----------|:-----:|
| AES-256 encryption using PBKDF2-HMAC-SHA256 | ✔ |
| Local, private Web UI (localhost only) | ✔ |
| Add / view / delete credential entries | ✔ |
| Encrypted binary vault file | ✔ |
| Salt stored separate from encrypted data | ✔ |
| Auto-created vault folder on first run | ✔ |
| Zero plaintext written to disk | ✔ |

Security Model = **Local + Offline + Zero-knowledge**

---

## Technology

Backend:
- Python 3.11+
- Cryptography library (AES-256)
- Flask (local app hosting)

Frontend:
- HTML5
- CSS3
- JavaScript

Data:
- AES-encrypted file (`vault.vlt`)
- Salt file (`salt.key`)

---

## Encryption Architecture

Master Password
↓
PBKDF2-HMAC-SHA256 Key Derivation
↓
AES-256 Encryption
↓
Encrypted Vault File (vault.vlt)

Separate Salt Storage (salt.key)


✔ Master password never stored  
✔ Vault only decrypted in memory  
✔ No internet communication

Forgot the master password?  
→ Vault becomes **cryptographically unreachable** (as intended).

---

## Installation

Clone the repository:
```bash
git clone https://github.com/GeluMori/SoteriaVault.git
cd SoteriaVault/backend


Install dependencies:

pip install -r requirements.txt

Run the App
cd backend
python app.py

http://localhost:5000

This interface provides:
Secure login with master password
Add credentials (service / username / password)
Masked password display
Entry deletion
All operations handled locally.

## File Storage
vault/
 ├── vault.vlt   # AES-encrypted credentials
 └── salt.key    # Salt for key derivation
**Deleting this folder permanently destroys the vault.**

## Current Limitations (v1)
Localhost-only — no remote access
Single vault instance
No password sharing/export features yet

## Planned enhancements (v2):
Optional remote SSH-tunneled access

## Author
Arturo González
Backend Automation & Systems Developer
GitHub: https://github.com/GeluMori

## License
MIT — free to use, secure responsibly.