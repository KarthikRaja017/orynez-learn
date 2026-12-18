from fastapi import APIRouter, HTTPException
from ..db import get_conn, has_column, has_table

router = APIRouter(prefix="/api/public", tags=["public"])

@router.get("/certificates/verify/{certificate_id}")
def verify_certificate(certificate_id: str):
    """Public certificate verification — exposes only the certificate facts,
    never student account information (no email, no user id, no login data).
    Revoked certificates verify as invalid with status='revoked'."""
    with get_conn() as conn:
        if not has_table(conn, "certificates"):
            raise HTTPException(status_code=404, detail={"code": "NOT_FOUND", "message": "Certificate not found"})
        status_expr = "status" if has_column(conn, "certificates", "status") else "'issued' AS status"
        row = conn.execute(
            "SELECT certificate_id, student_name, course_title, completion_percent, issued_at, "
            + status_expr + " FROM certificates WHERE certificate_id=%s",
            (certificate_id.upper(),)).fetchone()
    if not row:
        raise HTTPException(status_code=404, detail={"code": "NOT_FOUND", "message": "Certificate not found"})
    data = {k: (str(v) if hasattr(v, 'isoformat') else v) for k, v in dict(row).items()}
    data["valid"] = data.get("status") != "revoked"
    return {"success": True, "data": data}

@router.get("/info")
def platform_info():
    return {"success": True, "data": {
        "name": "Orynez Learn", "tagline": "Learn. Grow. Achieve.", "powered_by": "Orynez",
        "description": "A modern learning management system by Orynez."}}
