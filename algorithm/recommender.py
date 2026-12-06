"""Small, dependency-free scoring service. Reads JSON on stdin and writes JSON to stdout."""
import json
import math
import sys


def cosine_similarity(left, right):
    left_set, right_set = set(left or []), set(right or [])
    if not left_set or not right_set:
        return 0.0
    return len(left_set & right_set) / math.sqrt(len(left_set) * len(right_set))


def recommend(payload):
    preferences = payload.get("preferences") or {}
    output = []
    for major in payload.get("majors", []):
        subjects = [item for item in major.get("subjects", []) if item.get("score") is not None]
        weight_total = sum(float(item["weight"]) for item in subjects)
        if not weight_total:
            continue
        academic = 10 * sum(float(item["score"]) * float(item["weight"]) for item in subjects) / weight_total
        interest = cosine_similarity(preferences.get("interest_tags"), major.get("interest_tags"))
        skill = cosine_similarity(preferences.get("skill_tags"), major.get("skill_tags"))
        preference = (interest * .6 + skill * .4) * 100
        final = academic * .6 + preference * .4
        output.append({
            "major_id": major["major_id"], "major_code": major["major_code"],
            "major_name": major["major_name"], "major_group": major.get("major_group"),
            "description": major.get("description"), "academic_score": round(academic, 2),
            "preference_score": round(preference, 2), "final_score": round(final, 2),
        })
    return sorted(output, key=lambda item: item["final_score"], reverse=True)[:5]


if __name__ == "__main__":
    if hasattr(sys.stdin, "reconfigure"):
        sys.stdin.reconfigure(encoding="utf-8")
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8")
    try:
        print(json.dumps({"success": True, "data": recommend(json.load(sys.stdin))}))
    except Exception as error:  # Return a structured error to the Node caller.
        print(json.dumps({"success": False, "message": str(error)}))
        sys.exit(1)
