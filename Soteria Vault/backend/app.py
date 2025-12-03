from flask import Flask, request, jsonify
from flask_cors import CORS
import os, base64, json

from crypto_engine import derive_key, encrypt_data, decrypt_data
from vault_engine import get_salt

app = Flask(__name__)
CORS(app)

VAULT_PATH = "../vault/vault.vlt"
SALT_PATH = "../vault/salt.key"

# Ensure vault folder exists
os.makedirs("../vault", exist_ok=True)


def load_entries(master):
    salt = get_salt(SALT_PATH)
    key = derive_key(master, salt)

    if not os.path.exists(VAULT_PATH):
        return [], key

    data = open(VAULT_PATH, "rb").read()
    if not data:
        return [], key

    try:
        decrypted = decrypt_data(key, data)
        entries = json.loads(decrypted.decode())
        return entries, key
    except:
        return None, None


def save_entries(entries, key):
    encrypted = encrypt_data(key, json.dumps(entries).encode("utf-8"))
    open(VAULT_PATH, "wb").write(encrypted)


@app.post("/unlock")
def unlock():
    master = request.json.get("master")
    entries, key = load_entries(master)

    if entries is None:
        return jsonify({"success": False})

    return jsonify({
        "success": True,
        "entries": entries
    })


@app.post("/add")
def add():
    master = request.json.get("master")
    service = request.json.get("service")
    username = request.json.get("username")
    password = request.json.get("password")

    entries, key = load_entries(master)
    if entries is None:
        return jsonify({"success": False})

    encrypted_pw = base64.b64encode(
        encrypt_data(key, password.encode())
    ).decode()

    entries.append({
        "service": service,
        "username": username,
        "password": encrypted_pw
    })

    save_entries(entries, key)
    return jsonify({"success": True})


@app.post("/decrypt")
def decrypt():
    master = request.json.get("master")
    encrypted_b64 = request.json.get("encrypted")

    salt = get_salt(SALT_PATH)
    key = derive_key(master, salt)

    try:
        encrypted = base64.b64decode(encrypted_b64.encode())
        decrypted = decrypt_data(key, encrypted)
        return jsonify({"password": decrypted.decode()})
    except:
        return jsonify({"password": "ERR"})


@app.post("/delete")
def delete():
    master = request.json.get("master")
    encrypted_b64 = request.json.get("encrypted")

    entries, key = load_entries(master)
    if entries is None:
        return jsonify({"success": False})

    # Delete based on encrypted match
    entries = [e for e in entries if e["password"] != encrypted_b64]

    save_entries(entries, key)
    return jsonify({"success": True})


if __name__ == "__main__":
    app.run(debug=True)
