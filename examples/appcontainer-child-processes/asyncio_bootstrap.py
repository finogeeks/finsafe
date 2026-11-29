"""Separate event-loop/socket initialization from subprocess pipe creation."""

import argparse
import asyncio
import faulthandler
import socket
import sys

from python_probe import announce, emit


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--mode", choices=["event-loop", "socketpair", "asyncio-pipe"], required=True)
    args = parser.parse_args()
    name = f"bootstrap-{args.mode}"
    announce("root")
    faulthandler.enable()
    faulthandler.dump_traceback_later(3)
    emit("stage", name=f"before-{args.mode}")
    try:
        if args.mode == "event-loop":
            async def nothing():
                emit("stage", name="coroutine-entered")
            asyncio.run(nothing())
        elif args.mode == "socketpair":
            left, right = socket.socketpair()
            left.close()
            right.close()
        else:
            import _winapi
            from asyncio.windows_utils import pipe
            handles = pipe()
            for handle in handles:
                _winapi.CloseHandle(handle)
        emit("result", case=name, status="pass")
        return 0
    except OSError as error:
        emit("result", case=name, status="fail", error_type=type(error).__name__,
             message=str(error), winerror=getattr(error, "winerror", None))
        return 1
    finally:
        faulthandler.cancel_dump_traceback_later()


if __name__ == "__main__":
    sys.exit(main())
