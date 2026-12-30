import json
from pathlib import Path

from app.main import app


def export_openapi() -> None:
    root_dir = Path(__file__).resolve().parents[2]
    out_path = root_dir / "shared" / "generated" / "openapi.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    schema = app.openapi()
    out_path.write_text(json.dumps(schema, indent=2), encoding="utf-8")
    print(f"Exported OpenAPI schema to {out_path}")


if __name__ == "__main__":
    export_openapi()
