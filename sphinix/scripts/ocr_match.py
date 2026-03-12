#!/usr/bin/env python3
"""
Fallback AI matching: OCR on parcel image + fuzzy match against registered users.
Input: JSON on stdin with image_base64, mime_type, users[]
Output: AiIdentifyResult-shaped JSON on stdout.
"""

import json
import sys
import base64
import re
from difflib import SequenceMatcher

# Optional: OCR and image handling
try:
    import pytesseract
    from PIL import Image
    import io
    HAS_OCR = True
except ImportError:
    HAS_OCR = False


def normalize(s: str) -> str:
    if not s:
        return ""
    return " ".join(re.split(r"\s+", str(s).strip().lower()))


def score_match(extracted: str, user: dict) -> tuple[float, str]:
    """Return (score 0..1, reason)."""
    name = normalize(user.get("name") or "")
    roll = normalize(str(user.get("rollNumber") or ""))
    dept = normalize(user.get("department") or "")
    if not extracted:
        return 0.0, "No text extracted"
    ex = normalize(extracted)
    reasons = []
    best = 0.0
    if name and name in ex:
        best = max(best, 0.9)
        reasons.append("name match")
    elif name:
        r = SequenceMatcher(None, ex, name).ratio()
        if r > 0.5:
            best = max(best, r * 0.85)
            reasons.append("name similar")
    if roll and roll in ex:
        best = max(best, 0.85)
        reasons.append("roll match")
    if dept and dept in ex:
        best = max(best, 0.7)
        reasons.append("department match")
    return best, "; ".join(reasons) if reasons else "no match"


def run_ocr(image_b64: str, mime: str) -> str:
    if not HAS_OCR:
        return ""
    try:
        raw = base64.b64decode(image_b64)
        img = Image.open(io.BytesIO(raw))
        if img.mode not in ("L", "RGB"):
            img = img.convert("RGB")
        return pytesseract.image_to_string(img) or ""
    except Exception:
        return ""


def main() -> None:
    try:
        payload = json.load(sys.stdin)
    except Exception as e:
        sys.stderr.write(f"Invalid JSON: {e}\n")
        sys.exit(1)

    image_b64 = payload.get("image_base64") or ""
    mime = payload.get("mime_type") or "image/png"
    users = payload.get("users") or []

    extracted_text = run_ocr(image_b64, mime) if image_b64 else ""

    extracted_name = None
    extracted_department = None
    extracted_address = None
    extracted_pincode = None
    if extracted_text:
        lines = [l.strip() for l in extracted_text.splitlines() if l.strip()]
        for line in lines:
            if re.search(r"\d{6}", line):
                extracted_pincode = re.search(r"\d{6}", line).group()
            if not extracted_name and len(line) < 80 and not re.match(r"^\d", line):
                extracted_name = line[:80] if line else None
        if lines and not extracted_department:
            extracted_department = lines[-1][:100] if lines else None
        extracted_address = extracted_text[:500] if extracted_text else None

    matched_user = None
    confidence = "none"
    suggestions = []

    if users and extracted_text:
        scored = []
        for u in users:
            sc, reason = score_match(extracted_text, u)
            scored.append((sc, reason, u))
        scored.sort(key=lambda x: -x[0])

        if scored and scored[0][0] >= 0.6:
            _, _, best = scored[0]
            matched_user = {
                "id": best["id"],
                "name": best.get("name") or "",
                "rollNumber": best.get("rollNumber"),
                "department": best.get("department"),
            }
            if scored[0][0] >= 0.85:
                confidence = "high"
            elif scored[0][0] >= 0.7:
                confidence = "medium"
            else:
                confidence = "low"

        for sc, reason, u in scored[:4]:
            if u.get("id") == (matched_user or {}).get("id"):
                continue
            if sc < 0.3:
                break
            suggestions.append({
                "userId": u["id"],
                "name": u.get("name") or "",
                "rollNumber": u.get("rollNumber"),
                "department": u.get("department"),
                "reason": reason,
            })
            if len(suggestions) >= 3:
                break

    out = {
        "extractedName": extracted_name,
        "extractedAddress": extracted_address,
        "extractedDepartment": extracted_department,
        "extractedPincode": extracted_pincode,
        "matchedUser": matched_user,
        "confidence": confidence,
        "suggestions": suggestions,
    }
    print(json.dumps(out))


if __name__ == "__main__":
    main()
