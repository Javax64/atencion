from sqlalchemy import select, func, case, desc
from sqlalchemy.orm import Session
from . import models, schemas
import re

STATUS_ORDER = ['pre_pedido','aprobado','en_diseno','en_impresion','listo_para_entrega','terminado']

def get_status_order_case(col):
    # ORDER BY la secuencia definida arriba
    whens = {status: i for i, status in enumerate(STATUS_ORDER)}
    return case(whens, value=col, else_=len(STATUS_ORDER))

def next_pre_code(db: Session) -> str:
    """
    Calcula el siguiente PRE-XXXX buscando el max nro en pre_codigo.
    """
    q = db.execute(
        select(models.Pedido.pre_codigo)
        .where(models.Pedido.pre_codigo.isnot(None))
        .order_by(desc(models.Pedido.id))
        .limit(200)
    ).scalars().all()

    nums = []
    for s in q:
        if not s:
            continue
        m = re.search(r'(\d+)$', s)
        if m:
            nums.append(int(m.group(1)))
    nxt = (max(nums) if nums else 0) + 1
    return f"PRE-{nxt:04d}"

def list_pedidos(db: Session):
    stmt = (
        select(models.Pedido)
        .order_by(get_status_order_case(models.Pedido.estado), desc(models.Pedido.id))
    )
    return db.execute(stmt).scalars().all()

def create_prepedido(db: Session, data: schemas.PedidoCreate):
    pre = next_pre_code(db)
    obj = models.Pedido(
        pre_codigo=pre,
        celular=data.celular,
        estado="pre_pedido",
        tot=0,
        done=0,
    )
    db.add(obj)
    db.commit()
    db.refresh(obj)
    return obj

def get_pedido(db: Session, pid: int):
    return db.get(models.Pedido, pid)

def approve_pedido(db: Session, pid: int, payload: schemas.PedidoApprove):
    obj = get_pedido(db, pid)
    if not obj:
        return None
    obj.codigo = payload.codigo
    obj.entrega = payload.entrega
    obj.estado = "aprobado"
    db.commit()
    db.refresh(obj)
    return obj

def update_pedido(db: Session, pid: int, patch: schemas.PedidoUpdate):
    obj = get_pedido(db, pid)
    if not obj:
        return None
    for k, v in patch.model_dump(exclude_unset=True).items():
        setattr(obj, k, v)
    db.commit()
    db.refresh(obj)
    return obj

def delete_pedido(db: Session, pid: int) -> bool:
    obj = get_pedido(db, pid)
    if not obj:
        return False
    db.delete(obj)
    db.commit()
    return True
