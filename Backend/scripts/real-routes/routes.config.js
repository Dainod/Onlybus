// scripts/real-routes/routes.config.js
// Definición de las rutas reales cargadas en OnlyBus.
//
// Fuente: Moovit (PDF "Horario y mapa de la línea", consultado el 29/11/2026)
//   - C4-023: https://appassets.mvtdev.com/map/188/l/1642/355110651.pdf
//   - R1 1614: https://appassets.mvtdev.com/map/188/l/1642/768983.pdf
// Los datos pueden haber cambiado; verifícalos en la app de Moovit o con el AMVA.
//
// Cada parada tiene:
//   name   → nombre que ve el usuario en la app
//   query  → texto que se envía a Google para obtener las coordenadas
//   place  → true si es un lugar conocido (se busca con Places en vez de por dirección)
//   skipInPath → true si el punto obliga a Google a dar un rodeo (p. ej. queda en
//                el sentido contrario de una vía de un solo sentido). La parada se
//                guarda igual, pero el recorrido no se fuerza a pasar por ese punto.
//   coords     → [lat, lng] exactos (verificados); si está, no se consulta a Google
//   viaAfter   → puntos de paso [lat, lng] por donde debe ir el recorrido después de
//                esta parada (no son paradas; solo obligan a usar una calle).
//
// Las rutas son circulares: el bus vuelve a la primera parada al final, por eso
// la última parada del PDF (igual a la primera) no se repite aquí.

export const ROUTES = [
  {
    key: 'C4-023',
    name: 'C4-023 Estación Itagüí – Estación Ayurá',
    description:
      'Circular por Simón Bolívar. Todos los días 05:00–21:00, ~23 min por vuelta. Fuente: Moovit.',
    circular: true,
    buses: ['C4-023-01'], // código interno de flota (no es una placa real)
    stops: [
      { name: 'Estación Ayurá', query: 'Calle 85 #42-79, Itagüí, Antioquia' },
      { name: 'Centro de la Moda', query: 'Centro de la Moda Itagüí', place: true },
      { name: 'Calle 77A # 50-24', query: 'Calle 77A #50-24, Itagüí, Antioquia' },
      { name: 'Carrera 50 # 75-1', query: 'Carrera 50 #75-1, Itagüí, Antioquia' },
      { name: 'Calle 72', query: 'Carrera 50 con Calle 72, Itagüí, Antioquia' },
      { name: 'Canalización', query: 'Carrera 48 #72-15, Itagüí, Antioquia' },
      { name: 'I.E. Simón Bolívar', coords: [6.178833, -75.599083] }, // verificada: 6°10'43.8"N 75°35'56.7"W // paradero sobre la Cra 45A, antes de la Calle 65 (orden de paradas de Moovit)
      { name: 'C.C. Itagüí (Calle 55)', query: 'Calle 55 #50, Itagüí, Antioquia' },
      { name: 'Secretaría de Tránsito de Itagüí', query: 'Secretaría de Movilidad Tránsito Itagüí', place: true },
      { name: 'Estación Itagüí', query: 'Estación Itagüí Metro de Medellín', place: true },
      { name: 'Carrera 49 # 52-2', query: 'Carrera 49 #52-2, Itagüí, Antioquia' },
      { name: 'Calle 65 con Carrera 45A', query: 'Calle 65 #45A, Itagüí, Antioquia' },
      { name: 'Capricentro', query: 'Centro Comercial Capricentro Itagüí', place: true },
      { name: 'Canalización (regreso)', query: 'Carrera 48 #72-15, Itagüí, Antioquia' },
      { name: 'Calle 72 (regreso)', query: 'Carrera 50 con Calle 72, Itagüí, Antioquia' },
      { name: 'Carrera 50 # 75-1 (regreso)', query: 'Carrera 50 #75-1, Itagüí, Antioquia' },
      { name: 'Central Mayorista', query: 'Calle 85 #50-1, Itagüí, Antioquia' },
    ],
  },
  {
    key: 'R1-1614',
    name: 'R1 1614 Itagüí – Envigado',
    description:
      'Circular por Estadio de Itagüí, Parque de Envigado, Zúñiga y Viva Envigado. Todos los días 05:00–22:00, ~49 min por vuelta. Fuente: Moovit.',
    circular: true,
    buses: ['R1-1614-01'], // código interno de flota (no es una placa real)
    stops: [
      { name: 'Carrera 64 (San Gabriel)', query: 'Carrera 64 #25, Itagüí, Antioquia' },
      { name: 'Carrera 70 # 28-1', query: 'Carrera 70 #28-1, Itagüí, Antioquia' },
      { name: 'Calle 36 con Carrera 66', query: 'Calle 36 #66, Itagüí, Antioquia' },
      { name: 'Calle 36 # 61-45', query: 'Calle 36 #61-45, Itagüí, Antioquia' },
      { name: 'Estadio de Itagüí', query: 'Estadio Metropolitano Ciudad de Itagüí', place: true },
      { name: 'Calle 33 # 47-1', query: 'Calle 33 #47-1, Itagüí, Antioquia' },
      { name: 'C.C. Plaza Arrayanes', query: 'Centro Comercial Plaza Arrayanes Itagüí', place: true },
      { name: 'Éxito Itagüí', query: 'Éxito Itagüí Calle 39', place: true },
      { name: 'Carrera 49 # 42-4', query: 'Carrera 49 #42-4, Itagüí, Antioquia' },
      { name: 'Carrera 49 # 44-2', query: 'Carrera 49 #44-2, Itagüí, Antioquia' },
      { name: 'Carrera 49 con Calle 48', query: 'Carrera 49 #48, Itagüí, Antioquia' },
      { name: 'Carrera 49 # 52-2', query: 'Carrera 49 #52-2, Itagüí, Antioquia' },
      { name: 'Av. Simón Bolívar # 45-21', query: 'Avenida Simón Bolívar #45-21, Itagüí, Antioquia' },
      { name: 'Calle 37 Sur # 48A (Viva Envigado)', query: 'Calle 37 Sur #48A-1, Envigado, Antioquia' },
      { name: 'Parque Cultural Débora Arango', query: 'Parque Cultural Débora Arango Envigado', place: true },
      { name: 'Parque de Envigado', query: 'Parque Principal Marceliano Vélez Envigado', place: true },
      { name: 'Calle 37 Sur # 31-36', query: 'Calle 37 Sur #31-36, Envigado, Antioquia' },
      { name: 'Clínica Santa Gertrudis', query: 'Clínica Santa Gertrudis Envigado', place: true },
      { name: 'Iglesia San Mateo', query: 'Parroquia San Mateo Envigado', place: true },
      { name: 'Torres de Santa Bárbara', query: 'Torres de Santa Bárbara Envigado', place: true },
      { name: 'Diagonal 31C con Transversal 32C', query: 'Diagonal 31C #32C, Envigado, Antioquia' },
      { name: 'Calle 25 Sur (Quebrada Ayurá)', query: 'Calle 25 Sur #46-230, Envigado, Antioquia' },
      { name: 'Calle 25A Sur # 44-1', query: 'Calle 25A Sur #44-1, Envigado, Antioquia' },
      { name: 'Colegio Teresiano', query: 'Colegio Teresiano Envigado', place: true },
      { name: 'Santa Teresa', query: 'Carrera 43A #26 Sur-50, Envigado, Antioquia', skipInPath: true },
      { name: 'Otraparte', query: 'Casa Museo Otraparte Envigado', place: true },
      { name: 'Comfama Envigado (Av. El Poblado)', query: 'Comfama Envigado Avenida El Poblado', place: true },
      { name: 'Calle 37 Sur # 42-26', query: 'Calle 37 Sur #42-26, Envigado, Antioquia' },
      { name: 'Éxito Envigado', query: 'Éxito Envigado', place: true },
      { name: 'Calle 37 Sur # 46A-22 (Viva Envigado)', query: 'Calle 37 Sur #46A-22, Envigado, Antioquia' },
      { name: 'Carrera 52 # 53-1', query: 'Carrera 52 #53-1, Itagüí, Antioquia' },
      { name: 'Carrera 50A # 41-51', query: 'Carrera 50A #41-51, Itagüí, Antioquia' },
      { name: 'Carrera 50A # 34-99', query: 'Carrera 50A #34-99, Itagüí, Antioquia' },
      { name: 'Carrera 50A # 31-26', query: 'Carrera 50A #31-26, Itagüí, Antioquia' },
      { name: 'Estadio de Itagüí (Cl 36 Kr 57)', query: 'Calle 36 #57, Itagüí, Antioquia' },
      { name: 'Estadio de Itagüí (Cl 36 Kr 59)', query: 'Calle 36 #59, Itagüí, Antioquia', skipInPath: true },
      { name: 'Calle 36 con Carrera 66 (regreso)', query: 'Calle 36 #66, Itagüí, Antioquia' },
      { name: 'Carrera 70 # 28-1 (regreso)', query: 'Carrera 70 #28-1, Itagüí, Antioquia' },
    ],
  },
];
