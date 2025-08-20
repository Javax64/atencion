import re
from sqlalchemy.orm import Session
from sqlalchemy import func
from .models import Pedido as Order


NUM_RE = re.compile(r"\d+")

def _next_code(db: Session, prefix: str, col):
    # Busca el máximo correlativo para el prefijo dado
    q = db.query(func.max(col)).filter(col.like(f"{prefix}-%")).scalar()
    # q es una cadena tipo 'PRE-0042' o None
    if not q:
        return f"{prefix}-0001"
    m = NUM_RE.search(q)
    n = int(m.group(0)) if m else 0
    return f"{prefix}-{n+1:04d}"

def next_pre_code(db: Session) -> str:
    return _next_code(db, "PRE", Order.pre_codigo)
