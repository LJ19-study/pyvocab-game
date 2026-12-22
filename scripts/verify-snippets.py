import json
import subprocess
import sys
from pathlib import Path

ROOT = Path.cwd()
CORE_PATH = ROOT / "src" / "data" / "coreVocab.json"
EXT_PATH = ROOT / "src" / "data" / "extendedVocab.json"

def main():
    core = json.loads(CORE_PATH.read_text(encoding="utf-8"))
    ext = json.loads(EXT_PATH.read_text(encoding="utf-8"))

    assert len(core) == 384, f"Expected 384 core items, got {len(core)}"
    assert len(ext) == 1257, f"Expected 1257 extended items, got {len(ext)}"

    core_terms_lower = {item["term"].lower() for item in core}

    # Check relatedTerms integrity
    bad_refs = []
    for item in core:
        for rel in item.get("relatedTerms", []):
            if rel.lower() not in core_terms_lower:
                bad_refs.append((item["term"], rel))
    assert not bad_refs, f"Invalid relatedTerms found: {bad_refs[:10]}"

    # Check extended cleaning fixes
    by_row = {item["rowNum"]: item for item in ext}
    assert by_row[846]["term"] == "false", f"Row 846 not fixed: {by_row[846]}"
    expected_861_870 = {
        861: "initial", 862: "www", 863: "corrupt", 864: "increase", 865: "host",
        866: "local", 867: "sample", 868: "pending", 869: "divide", 870: "boot",
    }
    for r, expected_term in expected_861_870.items():
        assert by_row[r]["term"] == expected_term, f"Row {r} mismatch: {by_row[r]}"
        assert "供应" not in by_row[r]["meaning"] and "查询语言" not in by_row[r]["meaning"], \
            f"Row {r} meaning still shifted: {by_row[r]}"

    empty_ext = [item for item in ext if not item["term"].strip() or not item["meaning"].strip()]
    assert not empty_ext, f"Empty extended items: {empty_ext[:5]}"

    # Execute every single Python codeExample in coreVocab.json
    failures = []
    empty_outputs = []
    for item in core:
        code = item.get("codeExample", "")
        if not code.strip():
            failures.append((item["id"], item["term"], "EMPTY CODE"))
            continue
        try:
            proc = subprocess.run(
                [sys.executable, "-X", "utf8", "-c", code],
                capture_output=True,
                text=True,
                encoding="utf-8",
                errors="replace",
                timeout=3,
            )
            if proc.returncode != 0:
                failures.append((item["id"], item["term"], proc.stderr.strip()))
            elif not proc.stdout.strip():
                empty_outputs.append((item["id"], item["term"]))
        except subprocess.TimeoutExpired:
            failures.append((item["id"], item["term"], "TIMEOUT (>3s)"))

    print(f"Core items checked: {len(core)}")
    print(f"Extended items checked: {len(ext)}")
    print(f"Failures: {len(failures)}, Empty outputs: {len(empty_outputs)}")

    if failures:
        print("\n--- FAILURES ---")
        for fid, term, err in failures[:20]:
            print(f"[{fid}] {term}: {err}")
    if empty_outputs:
        print("\n--- EMPTY OUTPUTS ---")
        for fid, term in empty_outputs[:20]:
            print(f"[{fid}] {term}")

    if failures or empty_outputs:
        sys.exit(1)
    print("\nALL 384 SNIPPETS AND EXTENDED VOCAB CHECKS PASSED!")

if __name__ == "__main__":
    main()
