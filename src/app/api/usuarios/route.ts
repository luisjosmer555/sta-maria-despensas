import { NextResponse } from "next/server";
import { query } from "@/libs/mysql";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      nombre,
      apellidos,
      telefono,
      edad,
      sexo,
      fecha_nacimiento,
      necesidades,
    } = body;

    // Validación mínima
    if (!nombre || !apellidos) {
      return NextResponse.json(
        { error: "Nombre y apellidos son obligatorios" },
        { status: 400 }
      );
    }

    const result: any = await query(
      `
      INSERT INTO usuarios (
        nombre,
        apellidos,
        telefono,
        edad,
        sexo,
        fecha_nacimiento,
        necesidades_especiales,
        activo,
        sancionado,
        fecha_registro
      )
      VALUES (?, ?, ?, ?, ?, ?, ?, 1, 0, NOW())
      `,
      [
        nombre,
        apellidos,
        telefono || null,
        edad || null,
        sexo || null,
        fecha_nacimiento || null,
        necesidades || null,
      ]
    );

    return NextResponse.json(
      { id: result.insertId, message: "Usuario registrado correctamente" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Error al insertar usuario:", error);
    return NextResponse.json(
      { error: "Error interno del servidor" },
      { status: 500 }
    );
  }
}

export async function GET(req: Request) {
  try {
    const { searchParams } = new URL(req.url);

    // /api/usuarios?id=123
    const idParam = searchParams.get("id");
    if (idParam && /^\d+$/.test(idParam)) {
      const rows: any[] = await query(
        "SELECT * FROM usuarios WHERE id = ? LIMIT 1",
        [Number(idParam)]
      );

      return NextResponse.json({ usuario: rows[0] ?? null });
    }

    // /api/usuarios?query=...
    const q = (searchParams.get("query") || "").trim();
    if (!q) return NextResponse.json({ usuarios: [] });

    if (/^\d+$/.test(q)) {
      const rows: any[] = await query(
        "SELECT * FROM usuarios WHERE id = ? LIMIT 1",
        [Number(q)]
      );
      return NextResponse.json({ usuarios: rows });
    }

    const rows: any[] = await query(
      `
      SELECT * FROM usuarios
      WHERE nombre LIKE ? OR apellidos LIKE ? OR telefono LIKE ?
      ORDER BY id DESC
      LIMIT 20
      `,
      [`%${q}%`, `%${q}%`, `%${q}%`]
    );

    return NextResponse.json({ usuarios: rows });
  } catch (e) {
    console.error(e);
    return NextResponse.json({ error: "Error al buscar" }, { status: 500 });
  }
}