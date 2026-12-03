"""Tailscale-only TCP relay for ssh -R reverse tunnel (run on your cloud jump host)."""
import os
import socket
import threading

TAILSCALE_IP = os.environ.get("TAILSCALE_IP", "127.0.0.1")
PORT = int(os.environ.get("BRIDGE_PORT", "5000"))
LISTEN = (TAILSCALE_IP, PORT)
TARGET = ("127.0.0.1", PORT)


def pipe(a, b):
    try:
        while True:
            data = a.recv(65536)
            if not data:
                break
            b.sendall(data)
    except Exception:
        pass
    finally:
        for s in (a, b):
            try:
                s.close()
            except Exception:
                pass


def handle(client):
    try:
        upstream = socket.create_connection(TARGET, timeout=5)
    except Exception:
        client.close()
        return
    threading.Thread(target=pipe, args=(client, upstream), daemon=True).start()
    threading.Thread(target=pipe, args=(upstream, client), daemon=True).start()


if __name__ == "__main__":
    srv = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
    srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
    srv.bind(LISTEN)
    srv.listen(64)
    print(f"Relaying {LISTEN[0]}:{LISTEN[1]} -> {TARGET[0]}:{TARGET[1]}", flush=True)
    while True:
        conn, _ = srv.accept()
        threading.Thread(target=handle, args=(conn,), daemon=True).start()
