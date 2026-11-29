# Actividad 4: Tejiendo redes

Mini proyecto individual de la Unidad 2 de Arquitectura de Software. La propuesta modela un flujo de solicitudes para Alquimia Circular con Proxy, Mediator, Observer y un pool de consumidores.

## Ejecución

Requiere Node.js 20 o superior. Desde la raíz del repositorio:

```bash
npm run activity4
npm run activity4 -- 120 4
```

El simulador crea trabajos, coordina Worker threads como nodos lógicos, inyecta errores transitorios repetibles y escribe un resumen JSON a stdout. La corrida documentada de 60 trabajos en tres nodos completó 60 de 60; registró seis reintentos, concurrencia máxima de tres, throughput de 91.68 trabajos por segundo y latencia p95 de 215.53 ms. Estos son datos de una sola simulación en una máquina local; no representan mediciones de red o nube.

## UML

- `uml/componentes.puml` y su PNG: componentes y canales.
- `uml/secuencia.puml` y su PNG: mensajes, ejecución y reintento.
- `uml/despliegue.puml` y su PNG: despliegue objetivo.

## Entregables

- `Informe_Actividad_4_Tejiendo_Redes.pdf`: informe con índice, UML, evaluación y referencias APA 7.
- `Presentacion_Actividad_4_Tejiendo_Redes.pdf`: diapositivas pastel con enlace al repositorio.
- `Presentacion_Actividad_4_Tejiendo_Redes.pptx`: editable; cada diapositiva incluye notas del orador.
- `Guion_Actividad_4_por_slide.pdf`: guion de grabación por diapositiva.
- El enlace del video se debe pegar luego de grabarlo y publicarlo como no listado.

La institución académica no aparece nombrada en la consigna recibida, por eso está identificada para completar en la portada antes de entregar.
