type LogLevel = "info" | "warn" | "error";

function emit(level: LogLevel, message: string, meta?: Record<string, unknown>) {
  const line = JSON.stringify({
    timestamp: new Date().toISOString(),
    level,
    message,
    ...meta,
  });
  if (level === "error") console.error(line);
  else if (level === "warn") console.warn(line);
  else console.log(line);
}

/**
 * Logging estructurado (JSON por línea) para que se pueda filtrar/consultar
 * en cualquier agregador de logs (Docker logs, CloudWatch, Loki, etc.).
 * No manda nada a un servicio externo — si más adelante se conecta un APM
 * como Sentry, este es el punto donde enganchar captureException().
 */
export function logError(
  message: string,
  error: unknown,
  meta?: Record<string, unknown>,
) {
  const errorMeta =
    error instanceof Error
      ? { errorName: error.name, errorMessage: error.message, stack: error.stack }
      : { errorValue: error };
  emit("error", message, { ...meta, ...errorMeta });
}

export function logWarn(message: string, meta?: Record<string, unknown>) {
  emit("warn", message, meta);
}

export function logInfo(message: string, meta?: Record<string, unknown>) {
  emit("info", message, meta);
}
