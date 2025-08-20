from fastapi import FastAPI, Depends, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from sqlalchemy.orm import Session
from fastapi.staticfiles import StaticFiles
from .database import Base, engine, get_db
from . import crud, models, schemas
from pathlib import Path
from fastapi.responses import FileResponse, HTMLResponse
app = FastAPI(title="Atención API")

# CORS abierto para dev
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

Base.metadata.create_all(bind=engine)
BASE_DIR = Path(__file__).parent
FRONTEND_DIR = BASE_DIR / "frontend"
PAGES_DIR    = FRONTEND_DIR / "pages"
STATIC_DIR   = FRONTEND_DIR / "static"

# sirve /static/** -> frontend/static/**
app.mount("/static", StaticFiles(directory=STATIC_DIR), name="static")

# página raíz -> busca index.html dentro de frontend/pages/
@app.get("/", include_in_schema=False)
def serve_index():
    idx = PAGES_DIR / "atencion.html"
    if idx.exists():
        return FileResponse(idx)
    # fallback por si aún no está el index
    return HTMLResponse(
        "<h3>No encuentro frontend/pages/atencion.html</h3>"
        "<p>Colócalo ahí o cambia la ruta en main.py</p>", status_code=200
    )

# ===== Rutas que usa tu atencion.js =====
@app.get("/orders", response_model=list[schemas.PedidoOut])
def list_orders(db: Session = Depends(get_db)):
    return crud.list_pedidos(db)

@app.post("/preorders", response_model=schemas.PedidoOut, status_code=201)
def create_preorder(payload: schemas.PedidoCreate, db: Session = Depends(get_db)):
    return crud.create_prepedido(db, payload)

@app.put("/orders/{order_id}/approve", response_model=schemas.PedidoOut)
def approve_order(order_id: int, payload: schemas.PedidoApprove, db: Session = Depends(get_db)):
    obj = crud.approve_pedido(db, order_id, payload)
    if not obj:
        raise HTTPException(status_code=404, detail="order not found")
    return obj

@app.patch("/orders/{order_id}", response_model=schemas.PedidoOut)
def patch_order(order_id: int, payload: schemas.PedidoUpdate, db: Session = Depends(get_db)):
    obj = crud.update_pedido(db, order_id, payload)
    if not obj:
        raise HTTPException(status_code=404, detail="order not found")
    return obj
