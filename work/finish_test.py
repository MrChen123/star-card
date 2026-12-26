"""在一次性 Git 仓库测试自动提交，不操作真实项目的索引。"""
from pathlib import Path
import subprocess
import tempfile
import unittest
from unittest.mock import patch

import finish


class AutoCommitTest(unittest.TestCase):
    def test_isolation_and_failures(self):
        with tempfile.TemporaryDirectory() as tmp, patch.object(finish, 'ROOT', Path(tmp).resolve()):
            root, git = finish.ROOT, finish.git
            git('init', '-q')
            git('config', 'user.name', 'Local Test')
            git('config', 'user.email', 'test@example.invalid')
            git('config', 'commit.gpgsign', 'false')
            git('config', 'core.hooksPath', '/dev/null')
            for name in ('game.js', 'notes', 'other', 'old'):
                (root / name).write_text('base')
            git('add', '.')
            git('commit', '-qm', 'base')
            (root / 'notes').write_text('staged')
            git('add', 'notes')
            (root / 'notes').write_text('unstaged')
            (root / 'other').write_text('local')
            (root / 'game.js').write_text('changed')
            (root / 'old').unlink()
            (root / '新 文件').write_text('new')
            files = ['game.js', 'old', '新 文件']
            before = git('rev-parse', 'HEAD'), git('write-tree')
            with patch.object(finish, 'validate', side_effect=subprocess.CalledProcessError(1, 'test')):
                with self.assertRaises(subprocess.CalledProcessError):
                    finish.finish('fail', files)
            with self.assertRaises(SystemExit):
                finish.finish('staged', ['notes'])
            with patch.object(finish, 'validate', side_effect=lambda _: (root / 'game.js').write_text('edited')):
                with self.assertRaises(SystemExit):
                    finish.finish('changed during tests', files)
            self.assertEqual(before, (git('rev-parse', 'HEAD'), git('write-tree')))

            def verify(folder):
                self.assertEqual((folder / 'game.js').read_text(), 'edited')
                self.assertEqual((folder / 'notes').read_text(), 'base')
                self.assertEqual((folder / 'other').read_text(), 'base')
                self.assertFalse((folder / 'old').exists())
                self.assertEqual((folder / '新 文件').read_text(), 'new')

            with patch.object(finish, 'validate', side_effect=verify):
                finish.finish('verified', files)
                finish.finish('no changes', ['game.js'])
            self.assertEqual(git('rev-list', '--count', 'HEAD'), '2')
            self.assertEqual(git('show', 'HEAD:game.js'), 'edited')
            self.assertEqual(git('show', 'HEAD:新 文件'), 'new')
            self.assertEqual(git('diff', '--cached', '--name-only'), 'notes')
            self.assertEqual(git('show', ':notes'), 'staged')
            self.assertEqual((root / 'notes').read_text(), 'unstaged')
            self.assertEqual(git('diff', '--name-only'), 'notes\nother')


if __name__ == '__main__':
    unittest.main()
