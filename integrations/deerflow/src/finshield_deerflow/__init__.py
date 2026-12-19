"""FinShield sandbox provider and native workers."""

from typing import TYPE_CHECKING

if TYPE_CHECKING:
    from .provider import FinShieldSandboxProvider

__all__ = ["FinShieldSandboxProvider"]


def __getattr__(name: str):
    # Native confinement checks run in short-lived children. Importing the
    # provider there also loads the host's configuration and sandbox stack.
    if name == "FinShieldSandboxProvider":
        from .provider import FinShieldSandboxProvider

        globals()[name] = FinShieldSandboxProvider
        return FinShieldSandboxProvider
    raise AttributeError(f"module {__name__!r} has no attribute {name!r}")
