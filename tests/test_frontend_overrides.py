import os
from pathlib import Path
import shutil
import subprocess
import sys
import tempfile
import time
import unittest


ROOT = Path(__file__).resolve().parents[1]
SASS = ROOT / "node_modules" / ".bin" / "sass"
COMPILER = ROOT / "src" / "css" / "sass-compile.py"


class FrontendOverridesTest(unittest.TestCase):
    def compile(self, theme, directory, include_path=None):
        output = directory / (theme + ".css")
        depfile = directory / (theme + ".d")
        command = [
            sys.executable, str(COMPILER), str(SASS),
            str(ROOT / "src" / "css" / (theme + "-frontend.scss")),
            str(output), str(depfile),
        ]
        if include_path:
            command.append("--load-path=" + str(include_path))
        subprocess.run(command, cwd=ROOT, check=True)
        return output.read_text(), depfile.read_text()

    def test_default_and_custom_frontend_styles(self):
        with tempfile.TemporaryDirectory() as tmp:
            directory = Path(tmp)
            overrides = directory / "overrides space"
            overrides.mkdir()
            (overrides / "_variables.scss").write_text("$custom-color: #123456;")
            (overrides / "_light-variables.scss").write_text("$custom-color: #abcdef;")
            (overrides / "_hotdoc-frontend-overrides.scss").write_text(
                '@import "extra";\n'
            )
            extra = overrides / "_extra.scss"
            extra.write_text(".custom-frontend { color: $custom-color; }\n")

            for theme, color in (("dark", "#123456"), ("light", "#abcdef")):
                with self.subTest(theme=theme):
                    default_css, _ = self.compile(theme, directory)
                    self.assertNotIn(".custom-frontend", default_css)

                    custom_css, dependencies = self.compile(theme, directory, overrides)
                    self.assertIn(".custom-frontend {\n  color: " + color, custom_css)
                    self.assertGreater(
                        custom_css.index(".custom-frontend"), custom_css.index("#toc")
                    )
                    self.assertIn(str(extra).replace(" ", "\\ "), dependencies)
                    self.assertIn(
                        str(overrides / "_hotdoc-frontend-overrides.scss").replace(" ", "\\ "),
                        dependencies,
                    )

    def test_make_rebuilds_when_imported_override_changes(self):
        with tempfile.TemporaryDirectory() as tmp:
            directory = Path(tmp)
            (directory / "src").symlink_to(ROOT / "src", target_is_directory=True)
            (directory / "node_modules").symlink_to(ROOT / "node_modules", target_is_directory=True)
            overrides = directory / "overrides"
            overrides.mkdir()
            nested = overrides / "nested"
            nested.mkdir()
            (overrides / "_variables.scss").write_text("$custom-color: #123456;")
            (overrides / "_hotdoc-frontend-overrides.scss").write_text(
                '@import "nested/extra";\n'
            )
            extra = nested / "_extra.scss"
            extra.write_text(".custom-frontend { color: $custom-color; }\n")
            command = [
                "make", "-f", str(ROOT / "Makefile"),
                "dist/css/dark-frontend.css", "SASS_INCLUDE_PATH=overrides",
            ]
            subprocess.run(command, cwd=directory, check=True, stdout=subprocess.DEVNULL)
            output = directory / "dist/css/dark-frontend.css"
            self.assertIn(".custom-frontend {\n  color: #123456", output.read_text())
            output_mtime = output.stat().st_mtime_ns
            subprocess.run(command, cwd=directory, check=True, stdout=subprocess.DEVNULL)
            self.assertEqual(output_mtime, output.stat().st_mtime_ns)

            time.sleep(0.05)
            extra.write_text(".custom-frontend { color: #654321; }\n")
            subprocess.run(command, cwd=directory, check=True, stdout=subprocess.DEVNULL)
            self.assertIn(".custom-frontend {\n  color: #654321", output.read_text())

            other = directory / "other"
            other.mkdir()
            (other / "_hotdoc-frontend-overrides.scss").write_text(
                ".other-frontend { color: #abcdef; }\n"
            )
            os.utime(other / "_hotdoc-frontend-overrides.scss", (1, 1))
            command[-1] = "SASS_INCLUDE_PATH=other"
            subprocess.run(command, cwd=directory, check=True, stdout=subprocess.DEVNULL)
            self.assertIn(".other-frontend {\n  color: #abcdef", output.read_text())
            self.assertNotIn(".custom-frontend", output.read_text())

            (other / "_hotdoc-frontend-overrides.scss").unlink()
            subprocess.run(command, cwd=directory, check=True, stdout=subprocess.DEVNULL)
            self.assertNotIn(".other-frontend", output.read_text())

    @unittest.skipUnless(shutil.which("meson") and shutil.which("ninja"), "Meson and Ninja required")
    def test_meson_rebuilds_for_added_and_import_only_overrides(self):
        with tempfile.TemporaryDirectory() as tmp:
            directory = Path(tmp)
            overrides = directory / "overrides"
            overrides.mkdir()
            build = directory / "build"
            subprocess.run(
                ["meson", "setup", str(build), str(ROOT), "-Doffline=true",
                 "-Dsass_include_path=" + str(overrides)],
                check=True, stdout=subprocess.DEVNULL,
            )
            command = ["ninja", "-C", str(build), "src/css/dark-frontend.css"]
            subprocess.run(command, check=True, stdout=subprocess.DEVNULL)
            output = build / "src/css/dark-frontend.css"

            (overrides / "_first.scss").write_text(".custom-frontend { color: red; }\n")
            (overrides / "_second.scss").write_text(".custom-frontend { color: blue; }\n")
            override = overrides / "_hotdoc-frontend-overrides.scss"
            override.write_text('@import "first";\n')
            subprocess.run(command, check=True, stdout=subprocess.DEVNULL)
            self.assertIn(".custom-frontend {\n  color: red", output.read_text())

            output_mtime = output.stat().st_mtime_ns
            subprocess.run(command, check=True, stdout=subprocess.DEVNULL)
            self.assertEqual(output_mtime, output.stat().st_mtime_ns)
            time.sleep(0.05)
            override.write_text('@import "second";\n')
            subprocess.run(command, check=True, stdout=subprocess.DEVNULL)
            self.assertIn(".custom-frontend {\n  color: blue", output.read_text())

            override.unlink()
            subprocess.run(command, check=True, stdout=subprocess.DEVNULL)
            self.assertNotIn(".custom-frontend", output.read_text())


if __name__ == "__main__":
    unittest.main()
