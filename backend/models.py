from sqlalchemy import Column, Integer, String, Date, Boolean, DateTime, text
from .database import Base

class Pedido(Base):
    __tablename__ = "pedidos"

    id = Column(Integer, primary_key=True, index=True)
    pre_codigo = Column(String(20), unique=True, index=True, nullable=True)   # p.ej. PRE-0001
    codigo = Column(String(20), unique=True, index=True, nullable=True)       # p.ej. PED-1024
    celular = Column(String(32), nullable=False)
    estado = Column(String(32), nullable=False, server_default=text("'pre_pedido'"))
    entrega = Column(Date, nullable=True)

    # métricas simples (pueden recalcularse luego desde personalizados)
    tot = Column(Integer, nullable=False, server_default=text("0"))
    done = Column(Integer, nullable=False, server_default=text("0"))

    # flags de flujo
    design_sent = Column(Boolean, nullable=False, server_default=text("false"))
    mod_sent = Column(Boolean, nullable=False, server_default=text("false"))
    print_all_sent = Column(Boolean, nullable=False, server_default=text("false"))

    # timestamps
    created_at = Column(DateTime(timezone=True), server_default=text("CURRENT_TIMESTAMP"))
    updated_at = Column(
        DateTime(timezone=True),
        server_default=text("CURRENT_TIMESTAMP"),
        onupdate=text("CURRENT_TIMESTAMP"),
    )
