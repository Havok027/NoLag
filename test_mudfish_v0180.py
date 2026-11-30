"""v0.18.0: base 5.11.0 fixa, instalação do .sh escolhido pelo usuário e sem consulta de atualização."""
import os
import sys
import tempfile
import unittest
from unittest import mock

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from test_mudfish_mgr import make, run  # noqa: E402

import mudfish_mgr  # noqa: E402

GOOD = b"#!/bin/sh\n" + b"0" * mudfish_mgr.MIN_INSTALLER


def installer(dirpath, name="mudfish-6.7.1-linux-x86_64.sh", data=GOOD):
    path = os.path.join(dirpath, name)
    with open(path, "wb") as f:
        f.write(data)
    return path


class Base(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.mkdtemp()
        self.downloads = tempfile.mkdtemp()
        self.calls = []
        self._mounted = mudfish_mgr.mounted
        mudfish_mgr.mounted = lambda mp, text=None: os.path.islink(mp)

        async def runner(cmd, timeout=15):
            self.calls.append(cmd)
            if cmd[0] == "mount":
                os.rmdir(cmd[-1])
                os.symlink(cmd[-2], cmd[-1])
            if "sh" in cmd:
                self.ran = cmd[-1]
                self.ran_mode = os.stat(cmd[-1]).st_mode & 0o111
                ver = os.path.basename(cmd[-1]).split("-")[1]
                exe_dir = os.path.join(self.mgr.store, ver, "bin")
                os.makedirs(exe_dir, exist_ok=True)
                with open(os.path.join(exe_dir, "mudrun-headless"), "w") as f:
                    f.write("#!/bin/sh\n")
            return 0, ""

        self.mgr = make(self.tmp, runner)

    def tearDown(self):
        mudfish_mgr.mounted = self._mounted


class BaseVersionTests(Base):
    def test_fresh_install_is_the_fixed_5x_base_and_needs_no_lookup(self):
        self.assertEqual(mudfish_mgr.BASE_VERSION, "5.11.0")
        asked = []

        async def fetch(cand, dest):
            asked.append(cand)
            with open(dest, "w") as f:
                f.write("#!/bin/sh\n")
            return ""

        self.mgr._fetch_installer = fetch
        self.mgr._fetch_latest = lambda: self.fail("não deve consultar a versão mais recente")
        r = run(self.mgr.install())
        self.assertTrue(r["ok"], r)
        self.assertEqual(asked, ["5.11.0"])
        self.assertEqual(self.mgr.installed()[0], "5.11.0")


class InstallLocalTests(Base):
    def test_installs_the_chosen_file_with_chmod_and_keeps_the_original(self):
        src = installer(self.downloads)
        with mock.patch.object(mudfish_mgr.urllib.request, "urlopen", side_effect=AssertionError("não baixa nada")):
            r = run(self.mgr.install_local(src))
        self.assertTrue(r["ok"], r)
        self.assertTrue(r["updated"])
        self.assertEqual(self.mgr.installed()[0], "6.7.1")
        self.assertTrue(self.ran_mode)  # a cópia recebeu permissão de execução antes de rodar
        self.assertNotEqual(os.path.realpath(self.ran), os.path.realpath(src))  # roda a cópia, nunca o original
        self.assertTrue(os.path.isfile(src))  # o arquivo baixado pelo usuário continua lá
        self.assertFalse(os.path.exists(self.ran))  # a cópia é apagada depois da instalação

    def test_old_version_folder_is_removed_after_update(self):
        os.makedirs(os.path.join(self.mgr.store, "5.11.0", "bin"))
        r = run(self.mgr.install_local(installer(self.downloads)))
        self.assertTrue(r["ok"], r)
        self.assertFalse(os.path.exists(os.path.join(self.mgr.store, "5.11.0")))

    def test_rejects_wrong_name(self):
        for name in ("mudfish-6.7.1-win.exe", "installer.sh", "mudfish-6.7-linux-x86_64.sh", "mudfish-6.7.1-linux-x86_64.sh.part"):
            r = run(self.mgr.install_local(installer(self.downloads, name)))
            self.assertEqual((r["ok"], r["error"]), (False, "bad_file"), name)

    def test_rejects_html_or_tiny_file(self):
        r = run(self.mgr.install_local(installer(self.downloads, data=b"<html>erro</html>")))
        self.assertEqual(r["error"], "bad_file")
        self.assertIn("arquivo inválido", r["detail"])

    def test_rejects_missing_or_empty_path(self):
        self.assertEqual(run(self.mgr.install_local(""))["error"], "bad_file")
        self.assertEqual(run(self.mgr.install_local(os.path.join(self.downloads, "mudfish-6.7.1-linux-x86_64.sh")))["error"], "bad_file")
        self.assertEqual(run(self.mgr.install_local(None))["error"], "bad_file")

    def test_refuses_an_older_version_than_the_installed_one(self):
        os.makedirs(os.path.join(self.mgr.store, "6.7.1", "bin"))
        with open(os.path.join(self.mgr.store, "6.7.1", "bin", "mudrun-headless"), "w") as f:
            f.write("#!/bin/sh\n")
        r = run(self.mgr.install_local(installer(self.downloads, "mudfish-5.11.0-linux-x86_64.sh")))
        self.assertEqual(r["error"], "older_version")
        self.assertEqual(self.mgr.installed()[0], "6.7.1")

    def test_failed_installer_reports_reason_and_keeps_original(self):
        src = installer(self.downloads)

        async def bad(cmd, timeout=15):
            if cmd[0] == "mount":
                os.rmdir(cmd[-1])
                os.symlink(cmd[-2], cmd[-1])
                return 0, ""
            if "sh" in cmd:
                return 1, "CRC checksum is wrong"
            return 0, ""

        mgr = make(tempfile.mkdtemp(), bad)
        r = run(mgr.install_local(src))
        self.assertEqual(r["error"], "install_failed")
        self.assertIn("CRC checksum is wrong", r["detail"])
        self.assertTrue(os.path.isfile(src))


class FindInstallersTests(Base):
    def _home(self):
        home = tempfile.mkdtemp()
        os.makedirs(os.path.join(home, "Downloads"))
        return home

    def test_finds_installers_newest_version_first_in_known_folders(self):
        home = self._home()
        installer(os.path.join(home, "Downloads"), "mudfish-6.7.1-linux-x86_64.sh")
        installer(os.path.join(home, "Downloads"), "mudfish-6.6.4-linux-x86_64.sh")
        installer(home, "mudfish-5.11.0-linux-x86_64.sh")
        found = mudfish_mgr.find_installers(home)
        self.assertEqual([f["version"] for f in found], ["6.7.1", "6.6.4", "5.11.0"])
        self.assertTrue(all(os.path.isabs(f["path"]) and f["mb"] > 0 for f in found))

    def test_ignores_partial_wrong_name_and_directories(self):
        home = self._home()
        d = os.path.join(home, "Downloads")
        installer(d, "mudfish-6.7.1-linux-x86_64.sh", data=b"#!/bin/sh\n")  # pequeno: download incompleto
        installer(d, "mudfish-6.7.1-linux-x86_64.sh.crdownload")
        installer(d, "mudfish-6.7.1-win.exe")
        os.makedirs(os.path.join(d, "mudfish-6.8.0-linux-x86_64.sh"))
        self.assertEqual(mudfish_mgr.find_installers(home), [])

    def test_missing_folders_are_fine_and_flatpak_downloads_are_searched(self):
        home = tempfile.mkdtemp()
        self.assertEqual(mudfish_mgr.find_installers(home), [])
        fp = os.path.join(home, ".var", "app", "org.mozilla.firefox", "Downloads")
        os.makedirs(fp)
        installer(fp, "mudfish-6.7.1-linux-x86_64.sh")
        self.assertEqual(len(mudfish_mgr.find_installers(home)), 1)

    def test_same_file_through_two_paths_is_listed_once_and_limit_applies(self):
        home = self._home()
        d = os.path.join(home, "Downloads")
        src = installer(d, "mudfish-6.7.1-linux-x86_64.sh")
        os.symlink(src, os.path.join(home, "mudfish-6.7.1-linux-x86_64.sh"))
        self.assertEqual(len(mudfish_mgr.find_installers(home)), 1)
        for i in range(12):
            installer(d, "mudfish-7.%d.0-linux-x86_64.sh" % i)
        self.assertEqual(len(mudfish_mgr.find_installers(home, limit=10)), 10)

    def test_manager_lists_with_its_home(self):
        home = self._home()
        installer(os.path.join(home, "Downloads"))
        with mock.patch.object(mudfish_mgr, "_home", lambda: home):
            self.assertEqual([f["name"] for f in self.mgr.list_installers()], ["mudfish-6.7.1-linux-x86_64.sh"])


if __name__ == "__main__":
    unittest.main()
