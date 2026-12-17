import json
import os
import subprocess
import sys
from pathlib import Path

sass, input_file, output, depfile, *options = sys.argv[1:]
make_depfile = "--make-depfile" in options
options = [option for option in options if option != "--make-depfile"]

# Fallback (empty) variable files, searched after any user-provided load path
stubs = os.path.join(os.path.dirname(os.path.abspath(__file__)), "stubs")

subprocess.run(
    [
        sass, "--quiet-deps", "--no-charset", "--no-source-map",
        "--silence-deprecation=import,global-builtin,slash-div,color-functions,if-function",
        *options, "--load-path=" + stubs,
        input_file, output,
    ],
    check=True,
)

load_paths = [option[len("--load-path="):] for option in options
              if option.startswith("--load-path=")]
helper = Path(__file__).with_name("sass-dependencies.js")
deps = json.loads(subprocess.check_output(
    ["node", str(helper), input_file, *load_paths, stubs], text=True,
))

# Watch load directories as well as loaded files so a new override takes
# precedence over a previously selected fallback.
for load_path in load_paths:
    directory = Path(load_path).absolute()
    while not directory.is_dir() and directory != directory.parent:
        directory = directory.parent
    deps.append(str(directory))
deps = list(dict.fromkeys(deps))


def escape_depfile(path):
    return (path.replace("\\", "\\\\").replace("$", "$$")
            .replace("#", "\\#").replace(" ", "\\ ").replace(":", "\\:"))

with open(depfile, "w", encoding="utf-8") as f:
    f.write(escape_depfile(output) + ": " + " ".join(map(escape_depfile, deps)) + "\n")
    if make_depfile:
        for dependency in deps:
            f.write(escape_depfile(dependency) + ":\n")
