-- Tabla temporal de la Etapa 0: solo para comprobar que el sitio lee y escribe en D1.
-- Se borra en la Etapa 2, cuando se arma el esquema real.
CREATE TABLE prueba_humo (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  creado_en TEXT NOT NULL DEFAULT (datetime('now'))
);
