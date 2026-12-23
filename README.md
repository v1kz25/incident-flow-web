# IncidentFlow Web

Interfaz Angular 22 de IncidentFlow. Consume la API de `incident-flow-api` con JWT (`Authorization: Bearer`). Consulta [la guía](docs/engineering-guide.md) y las issues.

## Inicio local

Necesitas Node.js compatible con Angular 22: ^22.22.3, ^24.15.0 o ^26.0.0, y npm. Arranca antes la API en el puerto 8080.

Ejecuta `npm ci` y después `npm start`; abre http://localhost:4200. El servidor de desarrollo reenvía `/api` a `http://localhost:8080`. Usa `npm run build` para compilar y `npm test -- --watch=false` para ejecutar las pruebas.

Cuentas de demostración de la API:

- nora@incidentflow.local / requester123 (REQUESTER)
- alex@incidentflow.local / agent123 (AGENT)
- admin@incidentflow.local / admin123 (ADMIN)

Un REQUESTER solo ve y consulta sus incidentes. AGENT y ADMIN ven todos, cambian el estado (`OPEN` → `INVESTIGATING` → `RESOLVED`) y asignan responsable y equipo. La interfaz oculta acciones según el rol, pero la autorización real la aplica la API. Toda mutación envía el campo `version`. Si otra persona guardó antes, la API responde 409 y la web muestra el incidente actual sin pisar ese cambio. Un incidente `RESOLVED` no se edita.
