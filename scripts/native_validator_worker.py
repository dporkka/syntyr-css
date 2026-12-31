"""Single-owner, opt-in POSIX native shadow worker. No network or shared state."""
import hashlib
import json
import os
from pathlib import Path
import selectors
import subprocess
import time

MAX_FRAME = 2 << 20
MAX_DOCUMENTS = 256
TIMEOUT = 3.0

class NativeWorker:
    def __init__(self, executable, contract):
        self.executable = executable
        self.contract = contract
        self.process = None
        self.seq = 0
        self.digest = None

    def __enter__(self):
        if os.name != "posix" or not self.executable:
            return self
        try:
            if not Path(self.executable).is_absolute() or not Path(self.executable).is_file():
                return self
            contract = json.dumps({**self.contract, "attribute_order": list(self.contract["attributes"])},
                                  ensure_ascii=False, separators=(",", ":")).encode()
            self.digest = hashlib.sha256(contract).hexdigest()
            self.process = subprocess.Popen([self.executable, "--validate-worker"], stdin=subprocess.PIPE,
                                            stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, bufsize=0)
            os.set_blocking(self.process.stdin.fileno(), False)
            os.set_blocking(self.process.stdout.fileno(), False)
            reply = self._exchange(b'{"op":"init","contract":'+contract+b'}')
            if reply.get("status") != "ready":
                raise ValueError("worker did not initialize")
        except (OSError, ValueError, KeyError, TypeError, TimeoutError):
            self.close()
        return self

    def __exit__(self, *exc):
        self.close()

    def close(self):
        p, self.process = self.process, None
        if p is None:
            return
        # Terminate only our own subprocess, including a wedged child.
        if p.poll() is None:
            p.kill()
        p.wait()
        p.stdin.close()
        p.stdout.close()

    def _exchange(self, frame):
        if len(frame) >= MAX_FRAME or self.process is None:
            raise ValueError("worker frame unavailable")
        p = self.process
        deadline = time.monotonic() + TIMEOUT
        request = memoryview(frame + b"\n")
        response = bytearray()
        with selectors.DefaultSelector() as sel:
            sel.register(p.stdin, selectors.EVENT_WRITE)
            sel.register(p.stdout, selectors.EVENT_READ)
            while True:
                remaining = deadline - time.monotonic()
                if remaining <= 0:
                    raise TimeoutError("worker deadline")
                for key, _ in sel.select(remaining):
                    if key.fileobj is p.stdin:
                        try:
                            n = os.write(p.stdin.fileno(), request)
                        except BlockingIOError:
                            continue
                        request = request[n:]
                        if not request:
                            sel.unregister(p.stdin)
                    else:
                        try:
                            chunk = os.read(p.stdout.fileno(), 65536)
                        except BlockingIOError:
                            continue
                        if not chunk:
                            raise ValueError("worker closed pipe")
                        response.extend(chunk)
                        if len(response) > MAX_FRAME:
                            raise ValueError("worker response limit")
                        if b"\n" in response:
                            if request or response.count(b"\n") != 1 or not response.endswith(b"\n"):
                                raise ValueError("unexpected worker frame")
                            reply = json.loads(response)
                            if (not isinstance(reply,dict) or reply.get("schema_version") != 1
                                    or reply.get("contract_sha256") != self.digest):
                                raise ValueError("worker contract mismatch")
                            return reply

    def diagnostics(self, source, *, semantic=False, design=False):
        if self.process is None or self.seq >= MAX_DOCUMENTS or len(source) > 20000:
            return None
        try:
            self.seq += 1
            reply = self._exchange(json.dumps({"op":"validate","seq":self.seq,"html":source,
                                              "semantic":semantic,"design":design}, ensure_ascii=False).encode())
            if type(reply.get("seq")) is not int or reply["seq"] != self.seq:
                raise ValueError("worker sequence mismatch")
            if reply.get("status") == "deferred":
                return None
            if reply.get("status") != "complete" or not isinstance(reply.get("diagnostics"),list):
                raise ValueError("invalid worker diagnostics")
            return reply["diagnostics"]
        except (OSError, ValueError, TypeError, TimeoutError):
            self.close()
            return None
