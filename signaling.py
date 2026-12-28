#!/usr/bin/env python3

"""Servidor de señalización UDP con elección de interlocutor"""

import asyncio
import json

SIGNALLING_ADDR = ("127.0.0.1", 9999)


class SignallingProtocol(asyncio.DatagramProtocol):
    def __init__(self):
        self.transport = None
        self.servers = {}   # {server_name: server_addr}
        self.sessions = {}  # {session_id: (client_addr, server_addr)}

    def connection_made(self, transport):
        self.transport = transport
        print(f"Servidor de señalización escuchando en {SIGNALLING_ADDR}")

    def datagram_received(self, data, addr):
        try:
            mensaje = json.loads(data.decode())
        except json.JSONDecodeError:
            print(f"Mensaje no válido desde {addr}")
            return

        tipo = mensaje.get("type")
        session_id = mensaje.get("id")

        if tipo == "register":
            server_name = mensaje.get("name")
            if not server_name:
                print(f"Error: 'register' sin campo 'name' desde {addr}")
                return
            self.servers[server_name] = addr
            print(f"Servidor '{server_name}' registrado desde {addr}")
            respuesta = json.dumps({"type": "ok"}).encode()
            self.transport.sendto(respuesta, addr) # usamos el socket de traporte para enviar la respuesta a al misma adress que nos ha llegado el register
        if tipo == "list":
            server_list = list(self.servers.keys())
            respuesta = json.dumps({"type": "cameras", "cameras": server_list}).encode()
            self.transport.sendto(respuesta, addr) # usamos el socket de traporte para enviar
            print(f"Lista de servidores enviada a {addr}: {server_list}")



async def main():
    bucle = asyncio.get_running_loop()
    transport, _ = await bucle.create_datagram_endpoint(
        lambda: SignallingProtocol(),
        local_addr=SIGNALLING_ADDR,
    )
    try:
        await asyncio.Event().wait()
    finally:
        transport.close()



if __name__ == "__main__":
    try:
        asyncio.run(main())
    except KeyboardInterrupt:
        print("\nServidor de señalización detenido.")
