"""Evidence ingestion must not convert missing or contradictory results to pass."""

import json
import os
from pathlib import Path
import sys
import tempfile
import unittest

from run import run_one


class EvidenceTests(unittest.TestCase):
    def execute(self, source, validator=None):
        with tempfile.TemporaryDirectory(prefix="ac-probe-evidence-") as directory:
            return run_one("python", "fixture", [sys.executable, "-c", source],
                           None, os.environ.copy(), Path(directory), 10, validator)

    def test_cli_success_does_not_hide_tool_failure(self):
        def validate(stdout, stderr):
            code = json.loads(stdout)["tool_exit"]
            return {"validation_status": "pass" if code == 0 else "fail", "exit_code": code}
        result = self.execute('print(\'{"tool_exit": 66}\')', validate)
        self.assertEqual(result["returncode"], 0)
        self.assertEqual(result["functional_status"], "fail")

    def test_silent_success_is_not_a_passing_probe(self):
        result = self.execute("pass")
        self.assertEqual(result["returncode"], 0)
        self.assertEqual(result["functional_status"], "inconclusive")

    def test_pass_message_cannot_override_failed_process(self):
        message = json.dumps({"probe": "ac-child-process", "event": "result",
                              "case": "fixture", "status": "pass"})
        result = self.execute(f"import sys; print({message!r}); sys.exit(17)")
        self.assertEqual(result["returncode"], 17)
        self.assertEqual(result["functional_status"], "inconclusive")

    def test_duplicate_pass_messages_are_not_accepted(self):
        message = json.dumps({"probe": "ac-child-process", "event": "result",
                              "case": "fixture", "status": "pass"})
        result = self.execute(f"print({message!r}); print({message!r})")
        self.assertEqual(result["functional_status"], "inconclusive")


if __name__ == "__main__":
    unittest.main()
