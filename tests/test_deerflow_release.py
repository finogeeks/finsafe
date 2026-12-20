"""Execute the public publisher's real tag validation without publishing."""
from pathlib import Path
import os
import subprocess
import sys
import tempfile
import unittest

import yaml

ROOT = Path(__file__).resolve().parents[1]


class DeerFlowRelease(unittest.TestCase):
    def test_source_sync_to_main_builds_without_pypi_publication(self):
        workflow = yaml.load(
            (ROOT / '.github/workflows/publish-finshield-deerflow.yml').read_text(),
            Loader=yaml.BaseLoader,
        )
        push = workflow['on']['push']
        self.assertEqual(push['branches'], ['main'])
        self.assertIn('integrations/deerflow/**', push['paths'])
        self.assertIn('tests/test_deerflow_release.py', push['paths'])
        self.assertIn('.github/workflows/publish-finshield-deerflow.yml', push['paths'])
        self.assertNotIn('tags', push)
        self.assertEqual(workflow['permissions'], {'contents': 'read'})
        self.assertEqual(workflow['jobs']['publish']['if'], 'inputs.publish')
        self.assertEqual(workflow['jobs']['publish']['needs'], 'build')
        result, output = self.validate(event='push')
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(output, 'version=0.1.0a1\n')

    def validate(self, *, tag=None, publish=False, repository='finogeeks/finsafe',
                 event='workflow_dispatch', source=True):
        workflow = (ROOT / '.github/workflows/publish-finshield-deerflow.yml').read_text()
        step = workflow.split('        id: package\n', 1)[1].split('        run: |\n', 1)[1]
        code = []
        for line in step.splitlines():
            if line and not line.startswith('          '):
                break
            code.append(line[10:])
        with tempfile.TemporaryDirectory() as directory:
            root = Path(directory)
            package = root / 'integrations/deerflow'
            package.mkdir(parents=True)
            (package / 'README.md').touch()
            if source:
                (package / 'pyproject.toml').write_text('[project]\nname="finshield-deerflow"\nversion="0.1.0a1"\n')
            output = root / 'output'
            env = dict(os.environ, GITHUB_EVENT_NAME=event, GITHUB_OUTPUT=str(output), PUBLISH=str(publish).lower(),
                       GITHUB_REPOSITORY=repository, GITHUB_REF_TYPE='tag' if tag else 'branch',
                       GITHUB_REF_NAME=tag or 'main')
            result = subprocess.run([sys.executable, '-c', '\n'.join(code)], cwd=root, env=env,
                                    capture_output=True, text=True)
            return result, output.read_text() if output.exists() else ''

    def test_guide_only_pr_before_first_sync_skips_package_build(self):
        result, output = self.validate(event='pull_request', source=False)
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(output, '')

    def test_pr_after_sync_selects_package_version(self):
        result, output = self.validate(event='pull_request')
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(output, 'version=0.1.0a1\n')

    def test_dispatch_requires_synced_source(self):
        for publish in (False, True):
            with self.subTest(publish=publish):
                result, _ = self.validate(tag='finshield-deerflow-v0.1.0a1', publish=publish, source=False)
                self.assertNotEqual(result.returncode, 0)
                self.assertIn('pyproject.toml', result.stderr)

    def test_main_preview_build_needs_no_publishing_authority(self):
        result, output = self.validate()
        self.assertEqual(result.returncode, 0, result.stderr)
        self.assertEqual(output, 'version=0.1.0a1\n')

    def test_publishing_requires_the_public_matching_tag(self):
        result, _ = self.validate(tag='finshield-deerflow-v0.1.0a1', publish=True)
        self.assertEqual(result.returncode, 0, result.stderr)

    def test_native_release_tag_cannot_publish_python_package(self):
        result, _ = self.validate(tag='v0.12.8', publish=True)
        self.assertNotEqual(result.returncode, 0)
        self.assertIn('must match', result.stderr)

    def test_branch_or_private_repository_cannot_publish(self):
        for settings in ({'publish': True}, {'tag': 'finshield-deerflow-v0.1.0a1',
                                            'publish': True, 'repository': 'Geeksfino/finsafe'}):
            with self.subTest(settings=settings):
                result, _ = self.validate(**settings)
                self.assertNotEqual(result.returncode, 0)
                self.assertIn('requires a package tag in finogeeks/finsafe', result.stderr)


if __name__ == '__main__':
    unittest.main()
