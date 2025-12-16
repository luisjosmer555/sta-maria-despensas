"use client";
import React, { useState } from "react";
import "./RegistroPage.css";

const RegistroPage: React.FC = () => {
  const [form, setForm] = useState({
    nombre: "",
    apellidos: "",
    telefono: "",
    edad: "",
    sexo: "",
    fecha_nacimiento: "",
    necesidades: "",
  });

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setForm({ ...form, [name]: value });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const res = await fetch("/api/usuarios", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error("Error al registrar");

      alert("Usuario registrado correctamente");
      setForm({
        nombre: "",
        apellidos: "",
        telefono: "",
        edad: "",
        sexo: "",
        fecha_nacimiento: "",
        necesidades: "",
      });
    } catch (error) {
      alert("Ocurrió un error al registrar el usuario");
    }
  };

  return (
    <div className="registro-container">
      <h1>Registro de Usuario</h1>

      <form className="registro-form" onSubmit={handleSubmit}>
        <input
          type="text"
          name="nombre"
          placeholder="Nombre"
          value={form.nombre}
          onChange={handleChange}
          required
        />

        <input
          type="text"
          name="apellidos"
          placeholder="Apellidos"
          value={form.apellidos}
          onChange={handleChange}
          required
        />

        <input
          type="tel"
          name="telefono"
          placeholder="Teléfono"
          value={form.telefono}
          onChange={handleChange}
        />

        <input
          type="number"
          name="edad"
          placeholder="Edad"
          value={form.edad}
          onChange={handleChange}
        />

        <select
          name="sexo"
          value={form.sexo}
          onChange={handleChange}
          required
        >
          <option value="">Seleccione sexo</option>
          <option value="M">Masculino</option>
          <option value="F">Femenino</option>
        </select>

        <input
          type="date"
          name="fecha_nacimiento"
          value={form.fecha_nacimiento}
          onChange={handleChange}
        />

        <textarea
          name="necesidades"
          placeholder="Necesidades especiales"
          value={form.necesidades}
          onChange={handleChange}
        />

        <button type="submit">Registrar</button>
      </form>
    </div>
  );
};

export default RegistroPage;
