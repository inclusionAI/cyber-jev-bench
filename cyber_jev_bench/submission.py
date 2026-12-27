"""Offline syntax checks for public model evaluation requests."""

import json
import re
from typing import TextIO

_NAME = re.compile(r"[A-Za-z0-9_](?:[A-Za-z0-9_.-]{0,94}[A-Za-z0-9_])?")


def _unique_fields(pairs):
    result = {}
    for key, value in pairs:
        if key in result:
            raise ValueError("duplicate field in request")
        result[key] = value
    return result


def check_submission(stream: TextIO) -> None:
    """Validate metadata without resolving a model or contacting any service."""
    try:
        request = json.load(stream, object_pairs_hook=_unique_fields)
    except RecursionError as error:
        raise ValueError("request is nested too deeply") from error
    if not isinstance(request, dict) or request.keys() not in (
        {"track", "model"}, {"track", "model", "revision"}
    ):
        raise ValueError("expected a JSON object with track, model and optionally revision")
    if request["track"] not in ("text", "vision", ["text", "vision"], ["vision", "text"]):
        raise ValueError('track must be "text", "vision" or an array containing both exactly once')
    model = request["model"]
    if (
        not isinstance(model, str)
        or model.count("/") != 1
        or any(not _NAME.fullmatch(part) for part in model.split("/"))
        or ".." in model
        or "--" in model
        or model.lower().endswith(".git")
    ):
        raise ValueError("expected a public model ID in owner/model format")
    if "revision" in request:
        revision = request["revision"]
        if not isinstance(revision, str) or not re.fullmatch(r"[0-9a-fA-F]{40}", revision):
            raise ValueError("revision must be a full 40-digit hexadecimal Git commit ID")
