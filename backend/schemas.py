from datetime import date, datetime
from typing import Optional
from pydantic import BaseModel, Field, field_validator

# ====== INPUTS ======
class PedidoCreate(BaseModel):
    celular: str = Field(min_length=6, max_length=32, description="Ej: +591 700-12345")

    @field_validator("celular")
    @classmethod
    def _strip(cls, v: str) -> str:
        v = (v or "").strip()
        if len(v) < 6:
            raise ValueError("celular demasiado corto")
        return v

class PedidoApprove(BaseModel):
    codigo: str = Field(min_length=3, max_length=20)
    entrega: date

class PedidoUpdate(BaseModel):
    celular: Optional[str] = Field(default=None, min_length=6, max_length=32)
    estado: Optional[str] = None
    entrega: Optional[date] = None
    tot: Optional[int] = Field(default=None, ge=0)
    done: Optional[int] = Field(default=None, ge=0)
    design_sent: Optional[bool] = None
    mod_sent: Optional[bool] = None
    print_all_sent: Optional[bool] = None

    @field_validator("celular")
    @classmethod
    def _strip_opt(cls, v: Optional[str]) -> Optional[str]:
        return v.strip() if isinstance(v, str) else v

# ====== OUTPUT ======
class PedidoOut(BaseModel):
    id: int
    pre_codigo: Optional[str] = None
    codigo: Optional[str] = None
    celular: str
    estado: str
    entrega: Optional[date] = None
    tot: int
    done: int
    design_sent: bool
    mod_sent: bool
    print_all_sent: bool
    created_at: Optional[datetime] = None
    updated_at: Optional[datetime] = None

    class Config:
        from_attributes = True
