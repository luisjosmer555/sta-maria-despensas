"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { BrowserQRCodeReader, IScannerControls } from "@zxing/browser";
import styles from "./Despensa.module.css";

type QrData = {
  id: number;
  nombre: string;
  apellidos: string;
  fecha_nacimiento: string;
};

export default function DespensaPage() {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const controlsRef = useRef<IScannerControls | null>(null);

  const [open, setOpen] = useState(false);
  const [devices, setDevices] = useState<MediaDeviceInfo[]>([]);
  const [deviceId, setDeviceId] = useState<string>("");

  const [raw, setRaw] = useState("");
  const [data, setData] = useState<QrData | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<string>("Listo");

  const reader = useMemo(() => new BrowserQRCodeReader(), []);

  const loadCameras = async () => {
    setError(null);
    setStatus("Listando cámaras…");
    try {
      const list = await BrowserQRCodeReader.listVideoInputDevices();
      setDevices(list);

      if (!list.length) {
        setError("No se encontraron cámaras.");
        setStatus("Sin cámaras");
        return;
      }

      const pick = list[list.length - 1]?.deviceId || list[0]?.deviceId || "";
      setDeviceId(pick);
      setStatus("Listo para escanear");
    } catch {
      setError("No pude listar cámaras. Revisa permisos del navegador.");
      setStatus("Error");
    }
  };

const start = async () => {
  setRaw("");
  setData(null);
  setError(null);
  setOpen(true);

  try {
    // ✅ fuerza el prompt de permisos (esto hace que aparezca el video en Windows)
    const stream = await navigator.mediaDevices.getUserMedia({ video: true });
    stream.getTracks().forEach((t) => t.stop());
  } catch {
    setError("Permiso de cámara denegado o no disponible.");
    setOpen(false);
    return;
  }

  await loadCameras();
};

  const stop = () => {
    try {
      controlsRef.current?.stop();
    } catch {}
    controlsRef.current = null;
    setOpen(false);
    setStatus("Detenido");
  };

  const reset = () => {
    setRaw("");
    setData(null);
    setError(null);
    setStatus("Listo");
  };

  useEffect(() => {
    const run = async () => {
      if (!open || !deviceId || !videoRef.current) return;

      setError(null);
      setStatus("Escaneando…");

      try {
        controlsRef.current?.stop();
      } catch {}
      controlsRef.current = null;

      try {
        const controls = await reader.decodeFromVideoDevice(
          deviceId,
          videoRef.current,
          (result) => {
            if (!result) return;

            const text = result.getText().trim();
            setRaw(text);

            try {
              const parsed = JSON.parse(text);

              if (
                typeof parsed?.id === "number" &&
                typeof parsed?.nombre === "string" &&
                typeof parsed?.apellidos === "string" &&
                typeof parsed?.fecha_nacimiento === "string"
              ) {
                setData(parsed);
                setError(null);
                setStatus("QR leído ✅");
                controls.stop();
                controlsRef.current = null;
                setOpen(false);
              } else {
                setStatus("QR leído, formato no esperado");
                setError("El QR es JSON pero no tiene el formato esperado.");
              }
            } catch {
              setStatus("QR leído, pero no es JSON");
              setError("Detecté un QR, pero no es JSON válido.");
            }
          }
        );

        controlsRef.current = controls;
      } catch {
        setStatus("Error");
        setError(
          "No pude iniciar la cámara. Revisa permisos o si otra app está usando la webcam."
        );
      }
    };

    run();

    return () => {
      try {
        controlsRef.current?.stop();
      } catch {}
      controlsRef.current = null;
    };
  }, [open, deviceId, reader]);

  return (
    <div className={styles.page}>
      <div className={styles.card}>
        <h1 className={styles.title}>Despensa</h1>
        <p className={styles.subtitle}>Escanea el QR y muestra el JSON.</p>

        <div className={styles.status}>
          <span className={styles.statusLabel}>Estado:</span>
          <span className={styles.statusValue}>{status}</span>
        </div>

        <div className={styles.actions}>
          <button className={styles.primaryBtn} onClick={start}>
            Abrir cámara
          </button>

          <button className={styles.secondaryBtn} onClick={stop} disabled={!open}>
            Cerrar cámara
          </button>

          <button className={styles.ghostBtn} onClick={reset}>
            Limpiar
          </button>
        </div>

        {error && <div className={styles.error}>{error}</div>}

        {/* “Modal”/panel estilo registro */}
        {open && (
          <div className={styles.cameraPanel}>
            <div className={styles.cameraHeader}>
              <h2 className={styles.sectionTitle}>Escanear QR</h2>
              <button className={styles.closeBtn} onClick={stop} aria-label="Cerrar">
                ✕
              </button>
            </div>

            <div className={styles.field}>
              <label className={styles.label}>Cámara</label>
              <select
                className={styles.select}
                value={deviceId}
                onChange={(e) => setDeviceId(e.target.value)}
              >
                {devices.map((d, i) => (
                  <option key={`${d.deviceId || "noid"}-${i}`} value={d.deviceId}>
                    {d.label || `Video device ${i + 1}`}
                  </option>
                ))}
              </select>
            </div>

            <div className={styles.videoWrap}>
              <video ref={videoRef} className={styles.video} muted autoPlay playsInline />
            </div>

            <div className={styles.hint}>
              Tip webcam: pon el QR bien iluminado y que ocupe ~1/3 del video.
            </div>
          </div>
        )}

        <div className={styles.results}>
          <h2 className={styles.sectionTitle}>Resultado</h2>

          <div className={styles.field}>
            <label className={styles.label}>Texto leído</label>
            <pre className={styles.pre}>{raw || "—"}</pre>
          </div>

          <div className={styles.field}>
            <label className={styles.label}>JSON parseado</label>
            <pre className={styles.pre}>{data ? JSON.stringify(data, null, 2) : "—"}</pre>
          </div>

          {data && (
            <div className={styles.userCard}>
              <div className={styles.userTop}>
                <strong className={styles.userName}>
                  {data.nombre} {data.apellidos}
                </strong>
                <span className={styles.badge}>ID: {data.id}</span>
              </div>
              <div className={styles.userRow}>
                <span>Fecha nacimiento:</span> {data.fecha_nacimiento}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
