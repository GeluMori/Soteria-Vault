import json
import os
from crypto_engine import derive_key, encrypt_data, decrypt_data

VAULT_DIR = "vault"
VAULT_PATH = os.path.join(VAULT_DIR, "vault.vlt")
SALT_PATH = os.path.join(VAULT_DIR, "salt.key")

# Ensure vault folder exists
if not os.path.exists(VAULT_DIR):
    os.makedirs(VAULT_DIR)

# Load or create salt
def get_salt(path):
    if not os.path.exists(path):
        salt = os.urandom(16)
        with open(path, "wb") as f:
            f.write(salt)
    else:
        with open(path, "rb") as f:
            salt = f.read()
    return salt


# Load vault contents
def load_vault(master_password: str):
    salt = get_salt()
    key = derive_key(master_password, salt)

    if not os.path.exists(VAULT_PATH):
        return [], key  # empty vault, return usable key

    encrypted = open(VAULT_PATH, "rb").read()

    try:
        decrypted = decrypt_data(key, encrypted)
        entries = json.loads(decrypted.decode())
        return entries, key
    except Exception:
        return None, None  # incorrect master password


# Save vault
def save_vault(entries: list, key: bytes):
    data = json.dumps(entries).encode()
    encrypted = encrypt_data(key, data)
    open(VAULT_PATH, "wb").write(encrypted)
