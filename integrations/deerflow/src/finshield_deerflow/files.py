"""Preserve LocalSandbox's translated-script state across native worker runs."""

import base64
import hashlib
import os
from pathlib import Path, PurePosixPath

from deerflow.utils.atomic_write import publish_bytes_atomically
from deerflow.utils.host_paths import extended_length_path


class FinShieldFiles:
    # Scoped sandboxes persist these stamps outside the payload's filesystem.
    # Standalone instances only need to bridge calls on that instance.
    _script_state: Path | None
    _revisions: dict[str, str]

    def _revision_path(self, path: str) -> Path | None:
        if self._script_state is None:
            return None
        key = os.path.normcase(str(PurePosixPath(path)))
        return extended_length_path(self._script_state) / hashlib.sha256(key.encode()).hexdigest()

    def _record_revision(self, path: str, stamp: str | None) -> None:
        marker = self._revision_path(path)
        if marker is None:
            if stamp is None:
                self._revisions.pop(path, None)
            else:
                self._revisions[path] = stamp
        elif stamp is None:
            marker.unlink(missing_ok=True)
        else:
            marker.parent.mkdir(parents=True, exist_ok=True)
            publish_bytes_atomically(marker, stamp.encode("ascii"), temporary_prefix=".fs-")

    def _read_revision(self, path: str) -> str | None:
        marker = self._revision_path(path)
        if marker is None:
            return self._revisions.get(path)
        try:
            return marker.read_text(encoding="ascii")
        except FileNotFoundError:
            return None

    def read_file(self, path, start_line=None, end_line=None):
        return self._invoke("read_file", path=path, start_line=start_line, end_line=end_line, revision=self._read_revision(path))["result"]

    def write_file(self, path, content, append=False):
        stamp = self._invoke("write_file", path=path, content=content, append=append)["result"]
        self._record_revision(path, stamp)

    def update_file(self, path, content):
        self._invoke("update_file", path=path, content=base64.b64encode(content).decode("ascii"))
        self._record_revision(path, None)
