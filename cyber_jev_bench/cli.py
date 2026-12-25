"""Command-line interface for the offline scoring tools."""

import argparse
import csv
import json
import sys
from collections.abc import Iterable, Iterator
from io import TextIOWrapper
from itertools import chain

from .metrics import Row, chance_adjusted, evaluate, security_index
from .submission import check_submission


def _rows(stream: Iterable[str]) -> Iterator[Row]:
    reader = csv.reader(stream, strict=True)
    if next(reader, None) != ["label", "prediction", "classes"]:
        raise ValueError("expected CSV header label,prediction,classes")
    for i, row in enumerate(reader, 1):
        if len(row) != 3:
            raise ValueError(f"row {i}: expected three CSV fields")
        label, prediction, classes = row
        for field in (label, classes, prediction or "0"):
            if not field.isascii() or not field.isdecimal():
                raise ValueError(f"row {i}: expected unsigned integers or an empty prediction")
        yield int(label), int(prediction) if prediction else None, int(classes)


def main(argv: list[str] | None = None) -> int:
    parser = argparse.ArgumentParser(
        prog="cjb",
        description="Compute local scores or validate a model request offline."
    )
    commands = parser.add_subparsers(dest="command", required=True)

    score = commands.add_parser("score", help="evaluate one local task")
    score.add_argument("file", help="CSV with label,prediction,classes columns, or - for stdin")
    score.add_argument("--metric", choices=("accuracy", "macro-f1"), default="accuracy")

    adjust = commands.add_parser("adjust", help="apply chance adjustment to a score")
    adjust.add_argument("--score", type=float, required=True, help="primary score, 0 to 100")
    adjust.add_argument("--baseline", type=float, required=True, help="random score, 0 to <100")

    index = commands.add_parser("index", help="calculate a local Security Index")
    index.add_argument("--core", type=float, required=True, help="core score, 0 to 100")
    index.add_argument("--new", type=float, required=True, help="new domains score, 0 to 100")

    check = commands.add_parser("check-submission", help="check a model request locally")
    check.add_argument("file", help="UTF-8 JSON request file")

    args = parser.parse_args(argv)
    try:
        if args.command == "check-submission":
            with open(args.file, encoding="utf-8-sig") as stream:
                check_submission(stream)
            result = {"valid": True, "submitted": False}
        elif args.command == "score":
            if args.file == "-" and not hasattr(sys.stdin, "buffer"):
                # Text-only stdin, e.g. a redirected StringIO.
                first = sys.stdin.readline().removeprefix("\ufeff")
                result = evaluate(_rows(chain((first,), sys.stdin)), args.metric)
            elif args.file == "-":
                # Match the file decoder regardless of the terminal's locale.
                stream = TextIOWrapper(sys.stdin.buffer, encoding="utf-8-sig", newline="")
                try:
                    result = evaluate(_rows(stream), args.metric)
                finally:
                    stream.detach()  # Leave stdin open for callers of main().
            else:
                with open(args.file, encoding="utf-8-sig", newline="") as stream:
                    result = evaluate(_rows(stream), args.metric)
        elif args.command == "adjust":
            result = {
                "primary": args.score,
                "random_primary": args.baseline,
                "adjusted": chance_adjusted(args.score, args.baseline),
            }
        else:
            result = {
                "core": args.core,
                "new": args.new,
                "security_index": security_index(args.core, args.new),
            }
    except (OSError, ValueError, csv.Error) as error:
        parser.error(str(error))
    print(json.dumps({"official": False, **result}, allow_nan=False, indent=2))
    return 0
