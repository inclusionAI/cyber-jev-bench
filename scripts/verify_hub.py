"""Compare a built site or Space with a clean in-memory build, including the file list."""
import argparse
from pathlib import Path

if __package__:
    from . import stage_hub
else:
    import stage_hub


def verify(path, expected):
    if path.is_symlink() or not path.is_dir():
        raise ValueError("Expected an output directory")
    files = dict(expected)
    actual = set()
    for item in path.rglob("*"):
        if item.is_symlink():
            raise ValueError("Unexpected symlink")
        if item.is_dir():
            continue
        name = item.relative_to(path).as_posix()
        if not item.is_file() or name not in files:
            raise ValueError(f"Unexpected file: {name}")
        if item.read_bytes() != files[name]:
            raise ValueError(f"Content mismatch: {name}")
        actual.add(name)
    if actual != files.keys():
        raise ValueError(f"Missing files: {sorted(files.keys() - actual)}")
    return len(actual)


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("directory", type=Path)
    parser.add_argument("--site", action="store_true", help="Verify the multi-page website")
    args = parser.parse_args()
    expected = stage_hub.site.public_site if args.site else stage_hub.space
    try:
        print(f"Verified {verify(args.directory, expected())} files")
    except (KeyError, ValueError, OSError) as exc:
        parser.error(str(exc))
