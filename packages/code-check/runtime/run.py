"""Runs every unit in units.json and prints the failures as a JSON list."""

import contextlib
import io
import json
import sys
import traceback

from prelude import NAMES


def problem(name: str, error: BaseException) -> str:
    if isinstance(error, SyntaxError):
        return f"{name}, code line {error.lineno}: {error.msg}"
    frames = [f for f in traceback.extract_tb(error.__traceback__) if f.filename == "<unit>"]
    line = frames[0].lineno if frames else "?"
    return f"{name}, code line {line}: {type(error).__name__} {error}"


def main() -> None:
    with open(sys.argv[1]) as file:
        units = json.load(file)
    syntax_only = "--syntax-only" in sys.argv
    failures = []
    for unit in units:
        print(unit["name"], file=sys.stderr)  # names the culprit if a unit never ends
        try:
            compiled = compile(unit["code"], "<unit>", "exec")
            if not syntax_only:
                with contextlib.redirect_stdout(io.StringIO()):
                    exec(compiled, {"__name__": "unit", **NAMES})
        except Exception as error:
            failures.append(problem(unit["name"], error))
    print(json.dumps(failures))


main()
