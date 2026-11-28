require("dotenv").config();

const express = require("express");
const path = require("path");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const cookieParser = require("cookie-parser");
const multer = require("multer");
const helmet = require("helmet");
const compression = require("compression");
const rateLimit = require("express-rate-limit");
const pool = require("./db");

const app = express();

const PORT = process.env.PORT || 10000;
const JWT_SECRET = process.env.JWT_SECRET;
const IS_PRODUCTION = process.env.NODE_ENV === "production";

// =========================================================
// CONFIGURACIÓN BASE Y PROXY (RENDER)
// =========================================================

app.disable("x-powered-by");
app.set("trust proxy", 1);

// =========================================================
// CATEGORÍAS
// =========================================================

const CATEGORIAS = [
    "Clásico",
    "Deportivo",
    "Lujo",
    "Smartwatch",
    "Vintage"
];

// =========================================================
// MULTER
// =========================================================

const upload = multer({
    storage: multer.memoryStorage(),

    limits: {
        fileSize: 5 * 1024 * 1024
    },

    fileFilter: (req, file, cb) => {
        const tiposPermitidos = [
            "image/png",
            "image/jpeg",
            "image/webp"
        ];

        if (tiposPermitidos.includes(file.mimetype)) {
            cb(null, true);
        } else {
            cb(
                new Error(
                    "Solo se permiten imágenes PNG, JPG, JPEG o WEBP."
                )
            );
        }
    }
});

// =========================================================
// SEGURIDAD Y RENDIMIENTO
// =========================================================

app.use(
    helmet({
        hsts: IS_PRODUCTION,
        contentSecurityPolicy: {
            directives: {
                defaultSrc: ["'self'"],
                scriptSrc: ["'self'"],
                scriptSrcAttr: ["'none'"],
                styleSrc: [
                    "'self'",
                    "'unsafe-inline'",
                    "https://fonts.googleapis.com"
                ],
                fontSrc: [
                    "'self'",
                    "https://fonts.gstatic.com",
                    "data:"
                ],
                imgSrc: ["'self'", "data:", "blob:"],
                connectSrc: ["'self'"],
                objectSrc: ["'none'"],
                baseUri: ["'self'"],
                frameAncestors: ["'none'"],
                formAction: ["'self'"],
                upgradeInsecureRequests: IS_PRODUCTION ? [] : null
            }
        },
        crossOriginResourcePolicy: { policy: "same-origin" }
    })
);

app.use(compression());

const loginLimiter = rateLimit({
    windowMs: 15 * 60 * 1000,
    max: 10,
    standardHeaders: true,
    legacyHeaders: false,
    message: {
        error: "Demasiados intentos de inicio de sesión. Intenta nuevamente en 15 minutos."
    }
});

// =========================================================
// MIDDLEWARE DE PARSEO Y ARCHIVOS ESTÁTICOS
// =========================================================

app.use(
    express.json({
        limit: "10mb"
    })
);

app.use(
    express.urlencoded({
        extended: true
    })
);

app.use(cookieParser());

app.use(
    express.static(
        path.join(__dirname, "public"),
        {
            etag: true,
            maxAge: IS_PRODUCTION ? "1h" : 0,
            setHeaders: (res, filePath) => {
                if (filePath.endsWith(".html")) {
                    res.setHeader("Cache-Control", "no-cache");
                }
            }
        }
    )
);

// =========================================================
// HELPERS DE VALIDACIÓN Y FORMATO
// =========================================================

function parseIdPositivo(valor) {
    const numero = Number(valor);
    return Number.isInteger(numero) && numero > 0 ? numero : null;
}

function categoriaValida(categoria) {
    if (!categoria || typeof categoria !== "string") {
        return false;
    }

    return CATEGORIAS.some(
        item => item.toLowerCase() === categoria.trim().toLowerCase()
    );
}

function validarDatosReloj(body) {
    const {
        nombre,
        marca,
        categoria,
        precio,
        descripcion,
        stock
    } = body || {};

    if (!nombre || !nombre.trim()) {
        return { error: "El nombre del reloj es obligatorio." };
    }

    if (!marca || !marca.trim()) {
        return { error: "La marca es obligatoria." };
    }

    if (!categoria || !categoria.trim()) {
        return { error: "Debes seleccionar una categoría." };
    }

    if (!categoriaValida(categoria)) {
        return { error: "La categoría seleccionada no es válida." };
    }

    const precioNumero = Number(precio);
    if (!Number.isFinite(precioNumero) || precioNumero < 0) {
        return { error: "El precio no es válido." };
    }

    const stockNumero = Number(stock || 0);
    if (!Number.isInteger(stockNumero) || stockNumero < 0) {
        return { error: "El stock no es válido." };
    }

    return {
        datos: {
            nombre: nombre.trim(),
            marca: marca.trim(),
            categoria: categoria.trim(),
            precio: precioNumero,
            descripcion: descripcion ? descripcion.trim() : "",
            stock: stockNumero
        }
    };
}

function formatearRelojRespuesta(reloj) {
    const salida = { ...reloj };

    if (salida.imagen_mime) {
        const version = salida.actualizado_en
            ? new Date(salida.actualizado_en).getTime()
            : Date.now();

        salida.imagen = `/api/relojes/${salida.id}/imagen?v=${
            Number.isFinite(version) ? version : 1
        }`;
    }

    delete salida.imagen_mime;
    return salida;
}

// =========================================================
// AUTENTICACIÓN
// =========================================================

function crearToken(usuario) {
    return jwt.sign(
        {
            id: usuario.id,
            nombre: usuario.nombre,
            email: usuario.email,
            rol: usuario.rol
        },
        JWT_SECRET,
        {
            expiresIn: "7d"
        }
    );
}

function autenticar(req, res, next) {
    try {
        const token = req.cookies.token;

        if (!token) {
            return res.status(401).json({
                error: "No has iniciado sesión."
            });
        }

        const datos = jwt.verify(token, JWT_SECRET);
        req.usuario = datos;
        next();
    } catch (error) {
        console.error("❌ Error verificando token:", error.message);

        return res.status(401).json({
            error: "Sesión inválida o expirada."
        });
    }
}

function soloAdmin(req, res, next) {
    if (!req.usuario || req.usuario.rol !== "admin") {
        return res.status(403).json({
            error: "Solo el administrador puede realizar esta acción."
        });
    }

    next();
}

// =========================================================
// HEALTH CHECK
// =========================================================

app.get("/api/health", async (req, res) => {
    try {
        await pool.query("SELECT 1");
        return res.json({ ok: true, status: "healthy" });
    } catch (error) {
        console.error("❌ Error en /api/health:", error.message);
        return res.status(503).json({ ok: false, status: "unhealthy" });
    }
});

// =========================================================
// LOGIN / LOGOUT / SESIÓN
// =========================================================

app.post("/api/login", loginLimiter, async (req, res) => {
    try {
        const { email, password } = req.body || {};

        if (!email || !password) {
            return res.status(400).json({
                error: "Ingresa correo y contraseña."
            });
        }

        const resultado = await pool.query(
            `
            SELECT
                id,
                nombre,
                email,
                password,
                rol
            FROM usuarios
            WHERE LOWER(email) = LOWER($1)
            LIMIT 1
            `,
            [String(email).trim()]
        );

        if (resultado.rows.length === 0) {
            return res.status(401).json({
                error: "Correo o contraseña incorrectos."
            });
        }

        const usuario = resultado.rows[0];

        const passwordCorrecta = await bcrypt.compare(
            String(password),
            usuario.password
        );

        if (!passwordCorrecta) {
            return res.status(401).json({
                error: "Correo o contraseña incorrectos."
            });
        }

        if (usuario.rol !== "admin") {
            return res.status(403).json({
                error: "Este usuario no tiene permisos de administrador."
            });
        }

        const token = crearToken(usuario);

        res.cookie("token", token, {
            httpOnly: true,
            sameSite: "lax",
            secure: IS_PRODUCTION,
            maxAge: 7 * 24 * 60 * 60 * 1000
        });

        return res.json({
            ok: true,
            usuario: {
                id: usuario.id,
                nombre: usuario.nombre,
                email: usuario.email,
                rol: usuario.rol
            }
        });
    } catch (error) {
        console.error("❌ ERROR EN LOGIN:", error.message);

        return res.status(500).json({
            error: "Error interno del servidor."
        });
    }
});

app.post("/api/logout", (req, res) => {
    res.clearCookie("token", {
        httpOnly: true,
        sameSite: "lax",
        secure: IS_PRODUCTION
    });

    return res.json({ ok: true });
});

app.get("/api/me", autenticar, (req, res) => {
    return res.json({
        usuario: req.usuario
    });
});

// =========================================================
// CATEGORÍAS
// =========================================================

app.get("/api/categorias", (req, res) => {
    return res.json(
        CATEGORIAS.map((nombre, index) => ({
            id: index + 1,
            nombre
        }))
    );
});

// =========================================================
// GET TODOS LOS RELOJES
// =========================================================

app.get("/api/relojes", async (req, res) => {
    try {
        const {
            buscar = "",
            marca = "",
            categoria = "",
            ordenar = ""
        } = req.query;

        const condiciones = [];
        const valores = [];
        let numeroParametro = 1;

        if (buscar && buscar.trim()) {
            condiciones.push(`
                (
                    LOWER(nombre) LIKE LOWER($${numeroParametro})
                    OR LOWER(marca) LIKE LOWER($${numeroParametro})
                    OR LOWER(descripcion) LIKE LOWER($${numeroParametro})
                )
            `);
            valores.push(`%${buscar.trim()}%`);
            numeroParametro++;
        }

        if (marca && marca.trim()) {
            condiciones.push(`LOWER(marca) = LOWER($${numeroParametro})`);
            valores.push(marca.trim());
            numeroParametro++;
        }

        if (categoria && categoria.trim()) {
            condiciones.push(`LOWER(categoria) = LOWER($${numeroParametro})`);
            valores.push(categoria.trim());
            numeroParametro++;
        }

        let query = `
            SELECT
                id,
                nombre,
                marca,
                categoria,
                precio,
                descripcion,
                stock,
                imagen,
                imagen_mime,
                creado_en,
                actualizado_en
            FROM relojes
        `;

        if (condiciones.length > 0) {
            query += ` WHERE ${condiciones.join(" AND ")}`;
        }

        const ordenSql = {
            "precio-asc": "ORDER BY precio ASC",
            "precio-desc": "ORDER BY precio DESC",
            "nombre": "ORDER BY nombre ASC",
            "recientes": "ORDER BY creado_en DESC"
        };

        query += ` ${ordenSql[ordenar] || "ORDER BY id DESC"}`;

        const resultado = await pool.query(query, valores);
        const relojes = resultado.rows.map(formatearRelojRespuesta);

        return res.json(relojes);
    } catch (error) {
        console.error("❌ ERROR EN GET /api/relojes:", error.message);

        return res.status(500).json({
            error: "No se pudieron obtener los relojes."
        });
    }
});

// =========================================================
// GET UN RELOJ
// =========================================================

app.get("/api/relojes/:id", async (req, res) => {
    try {
        const id = parseIdPositivo(req.params.id);

        if (!id) {
            return res.status(400).json({
                error: "ID de reloj no válido."
            });
        }

        const resultado = await pool.query(
            `
            SELECT
                id,
                nombre,
                marca,
                categoria,
                precio,
                descripcion,
                stock,
                imagen,
                imagen_mime,
                creado_en,
                actualizado_en
            FROM relojes
            WHERE id = $1
            `,
            [id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).json({
                error: "Reloj no encontrado."
            });
        }

        return res.json(formatearRelojRespuesta(resultado.rows[0]));
    } catch (error) {
        console.error("❌ ERROR GET RELOJ:", error.message);

        return res.status(500).json({
            error: "Error interno del servidor."
        });
    }
});

// =========================================================
// IMAGEN DE RELOJ
// =========================================================

app.get("/api/relojes/:id/imagen", async (req, res) => {
    try {
        const id = parseIdPositivo(req.params.id);

        if (!id) {
            return res.status(400).send("ID de reloj no válido.");
        }

        const resultado = await pool.query(
            `
            SELECT
                imagen_data,
                imagen_mime
            FROM relojes
            WHERE id = $1
            `,
            [id]
        );

        if (resultado.rows.length === 0) {
            return res.status(404).send("Imagen no encontrada.");
        }

        const reloj = resultado.rows[0];

        if (!reloj.imagen_data) {
            return res.status(404).send("Este reloj no tiene imagen.");
        }

        res.setHeader(
            "Content-Type",
            reloj.imagen_mime || "image/jpeg"
        );

        res.setHeader(
            "Cache-Control",
            "public, max-age=86400"
        );

        return res.send(reloj.imagen_data);
    } catch (error) {
        console.error("❌ ERROR OBTENIENDO IMAGEN:", error.message);
        return res.status(500).send("No se pudo cargar la imagen.");
    }
});

// =========================================================
// AGREGAR RELOJ
// =========================================================

app.post(
    "/api/relojes",
    autenticar,
    soloAdmin,
    upload.single("imagen"),
    async (req, res) => {
        try {
            const validacion = validarDatosReloj(req.body);

            if (validacion.error) {
                return res.status(400).json({ error: validacion.error });
            }

            const {
                nombre,
                marca,
                categoria,
                precio,
                descripcion,
                stock
            } = validacion.datos;

            const imagenData = req.file ? req.file.buffer : null;
            const imagenMime = req.file ? req.file.mimetype : null;

            const resultado = await pool.query(
                `
                INSERT INTO relojes
                (
                    nombre,
                    marca,
                    categoria,
                    precio,
                    descripcion,
                    stock,
                    imagen,
                    imagen_data,
                    imagen_mime
                )
                VALUES ($1, $2, $3, $4, $5, $6, NULL, $7, $8)
                RETURNING
                    id,
                    nombre,
                    marca,
                    categoria,
                    precio,
                    descripcion,
                    stock,
                    imagen,
                    imagen_mime,
                    creado_en,
                    actualizado_en
                `,
                [
                    nombre,
                    marca,
                    categoria,
                    precio,
                    descripcion,
                    stock,
                    imagenData,
                    imagenMime
                ]
            );

            const reloj = formatearRelojRespuesta(resultado.rows[0]);

            return res.status(201).json({
                ok: true,
                mensaje: "Reloj agregado correctamente.",
                reloj
            });
        } catch (error) {
            console.error("❌ ERROR EN POST /api/relojes:", error.message);

            return res.status(500).json({
                error: "No se pudo agregar el reloj."
            });
        }
    }
);

// =========================================================
// EDITAR RELOJ
// =========================================================

app.put(
    "/api/relojes/:id",
    autenticar,
    soloAdmin,
    upload.single("imagen"),
    async (req, res) => {
        try {
            const id = parseIdPositivo(req.params.id);

            if (!id) {
                return res.status(400).json({
                    error: "ID de reloj no válido."
                });
            }

            const validacion = validarDatosReloj(req.body);

            if (validacion.error) {
                return res.status(400).json({ error: validacion.error });
            }

            const {
                nombre,
                marca,
                categoria,
                precio,
                descripcion,
                stock
            } = validacion.datos;

            const existe = await pool.query(
                "SELECT id FROM relojes WHERE id = $1",
                [id]
            );

            if (existe.rows.length === 0) {
                return res.status(404).json({
                    error: "Reloj no encontrado."
                });
            }

            let resultado;

            if (req.file) {
                resultado = await pool.query(
                    `
                    UPDATE relojes
                    SET
                        nombre = $1,
                        marca = $2,
                        categoria = $3,
                        precio = $4,
                        descripcion = $5,
                        stock = $6,
                        imagen = NULL,
                        imagen_data = $7,
                        imagen_mime = $8,
                        actualizado_en = NOW()
                    WHERE id = $9
                    RETURNING
                        id,
                        nombre,
                        marca,
                        categoria,
                        precio,
                        descripcion,
                        stock,
                        imagen,
                        imagen_mime,
                        creado_en,
                        actualizado_en
                    `,
                    [
                        nombre,
                        marca,
                        categoria,
                        precio,
                        descripcion,
                        stock,
                        req.file.buffer,
                        req.file.mimetype,
                        id
                    ]
                );
            } else {
                resultado = await pool.query(
                    `
                    UPDATE relojes
                    SET
                        nombre = $1,
                        marca = $2,
                        categoria = $3,
                        precio = $4,
                        descripcion = $5,
                        stock = $6,
                        actualizado_en = NOW()
                    WHERE id = $7
                    RETURNING
                        id,
                        nombre,
                        marca,
                        categoria,
                        precio,
                        descripcion,
                        stock,
                        imagen,
                        imagen_mime,
                        creado_en,
                        actualizado_en
                    `,
                    [
                        nombre,
                        marca,
                        categoria,
                        precio,
                        descripcion,
                        stock,
                        id
                    ]
                );
            }

            const reloj = formatearRelojRespuesta(resultado.rows[0]);

            return res.json({
                ok: true,
                mensaje: "Reloj actualizado correctamente.",
                reloj
            });
        } catch (error) {
            console.error("❌ ERROR AL EDITAR RELOJ:", error.message);

            return res.status(500).json({
                error: "No se pudo actualizar el reloj."
            });
        }
    }
);

// =========================================================
// ELIMINAR RELOJ
// =========================================================

app.delete(
    "/api/relojes/:id",
    autenticar,
    soloAdmin,
    async (req, res) => {
        try {
            const id = parseIdPositivo(req.params.id);

            if (!id) {
                return res.status(400).json({
                    error: "ID de reloj no válido."
                });
            }

            const resultado = await pool.query(
                `
                DELETE FROM relojes
                WHERE id = $1
                RETURNING id
                `,
                [id]
            );

            if (resultado.rows.length === 0) {
                return res.status(404).json({
                    error: "Reloj no encontrado."
                });
            }

            return res.json({
                ok: true,
                mensaje: "Reloj eliminado correctamente."
            });
        } catch (error) {
            console.error("❌ ERROR ELIMINANDO RELOJ:", error.message);

            return res.status(500).json({
                error: "No se pudo eliminar el reloj."
            });
        }
    }
);

// =========================================================
// MANEJO DE ERRORES DE MULTER / MIDDLEWARE
// =========================================================

app.use((error, req, res, next) => {
    console.error("❌ ERROR DE MIDDLEWARE:", error?.message);

    if (error instanceof multer.MulterError) {
        if (error.code === "LIMIT_FILE_SIZE") {
            return res.status(400).json({
                error: "La imagen no puede pesar más de 5 MB."
            });
        }

        return res.status(400).json({
            error: error.message
        });
    }

    if (error) {
        return res.status(400).json({
            error: error.message || "Solicitud no válida."
        });
    }

    next();
});

// =========================================================
// 404 PARA RUTAS /api NO EXISTENTES Y RUTA PRINCIPAL SPA
// =========================================================

app.use("/api", (req, res) => {
    return res.status(404).json({
        error: "Ruta de API no encontrada."
    });
});

app.use((req, res) => {
    return res.sendFile(
        path.join(__dirname, "public", "index.html")
    );
});

// =========================================================
// INICIAR SERVIDOR
// =========================================================

async function iniciarServidor() {
    if (!JWT_SECRET) {
        console.error("❌ JWT_SECRET no está configurado en las variables de entorno.");
        process.exit(1);
    }

    try {
        await pool.query("SELECT NOW()");
        console.log("✅ Conexión con PostgreSQL correcta.");

        app.listen(PORT, () => {
            console.log(`🚀 CyberTimeLima funcionando en puerto ${PORT}`);
        });
    } catch (error) {
        console.error("❌ NO SE PUDO CONECTAR CON POSTGRESQL:", error.message);
        process.exit(1);
    }
}

iniciarServidor();
