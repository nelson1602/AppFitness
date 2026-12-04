# Rediseño AppFitnessRD

Este diseño es la referencia del rediseño de la app móvil: el código se adapta a él. Está hecho como página web (React + Tailwind) para revisarlo; en la app se implementa con React Native.

- `appfitnessrd-prototipo.html`: prototipo interactivo. Ábrelo en el navegador junto a las imágenes de esta carpeta.
- `muneco.webp`: arte original del muñeco con el logo (fondo azul). También en `mobile/assets/images/muneco.webp`.
- `muneco-solo.webp`: el muñeco recortado, sin fondo. También en `mobile/assets/images/muneco-solo.webp`.
- Prototipo publicado (cuenta de Claude): https://claude.ai/artifact/Vv5K9nEJhyz5ur2Bc9sveN

## Flujo

Login → (vincular biometría) → Evaluación física → el iCoach crea el plan → "Tu meta te espera" → Panel con pestañas.

## Reglas generales

- **El muñeco de la marca** se usa en todo lo relacionado con AppFitnessRD. No se inventan otras mascotas.
- **Textos:** "Entrenamientos", nunca "Entrenos". "Tu meta te espera" sustituye el concepto de racha.
- **Idiomas:** Español e English.
- **Estilo:** fondo azul marino oscuro con el resplandor azul del arte original, tarjetas de cristal translúcido, botones en degradado azul a celeste, acentos cian y naranja, pulso cardíaco animado. Tipografías: Sora (títulos) e Inter (texto).
- **Agua (decisión del dueño, 2026-12-03; ADR-P048 enmienda 3):** tarjeta propia en Inicio, siempre visible, con o sin reloj: anillo, el conteo en la unidad elegida ("3 de 8 vasos", "750 de 2000 ml" o "25 de 67,5 oz"), "(750 ml)" fuera de la unidad ml, el botón rápido de la unidad ("+1 vaso", "+250 ml" o "+8 oz"), "−1" y "Registros de hoy". "Agua de hoy" lista cada registro con su hora y cantidad, permite editar o eliminar cualquiera y "Agregar otra cantidad". Meta sugerida: 8 vasos (hombres) o 7 (mujeres), 2 más los días de entrenamiento, con la nota "Sugerida según recomendaciones generales de hidratación (EFSA). Puedes ajustarla."; en Perfil → Agua la persona elige la unidad (vasos de 250 ml, ml u oz EE. UU.), ajusta la meta en esa unidad o vuelve a "Usar la sugerida". Todo se guarda en la cuenta y se sincroniza (un teléfono nuevo lo recupera). El agua de Health Connect se suma sin guardarse, así nunca cuenta dos veces. En solo lectura se ven el total y los registros, sin botones.
- **Ritmo cardíaco:** actualización futura con reloj inteligente. Hoy aparece como "Próximamente".
  - **Health Connect (ADR-P048, Android):** con Health Connect en el teléfono (y la función activada), "Tu reloj" sustituye a "Próximamente" en Inicio y "Reloj y Health Connect" en Perfil, ambos con el subtítulo "Reloj y teléfono vía Health Connect". Muestra los pasos y las kcal activas de hoy (el agua está en su propia tarjeta). Las frases dicen qué se registró, nunca qué dispositivo lo registró (decisión del dueño, 2026-11-19). Si las sesiones de ejercicio están compartidas, el pie dice: "Entrena con tu reloj y el iCoach descuenta esas sesiones del cardio extra." Si está conectado pero aún no hay datos de hoy, dice: "Conecta tu reloj a Health Connect para ver aquí tu actividad." Solo lectura y en el teléfono. El ritmo cardíaco sigue fuera de esta fase. Sin Health Connect, o con la función apagada, todo queda como antes.

## Pantallas

### Login (aprobado)
- El arte del muñeco se desvanece sin línea divisoria hacia el fondo oscuro, con el pulso animado debajo y "Cada latido cuenta."
- Formulario en tarjeta de cristal: correo, contraseña con botón de mostrar, "¿La olvidaste?", "Crea una cuenta".
- Texto de biometría: "Podrás activar Face ID o Huella al iniciar sesión."
- Después de entrar con contraseña se ofrece vincular Face ID o Huella según el hardware. Ya vinculada, aparece el botón para entrar con biometría.

### Evaluación física (6 pasos)
El usuario registra los resultados de su evaluación con el médico.
1. **Medidas:** peso, estatura, edad, sexo y fecha de la evaluación. IMC calculado al momento.
   - La edad se pide como **fecha de nacimiento** con una rueda de tres columnas (Día / Mes / Año) en una hoja inferior con "Listo", no con un calendario mes a mes: de 16 a 100 años, empieza 30 años atrás, y el lector de pantalla entra por la columna del año. La misma rueda se usa en Editar perfil (decisión del dueño 2026-11-02, v8.1; ADR-P043).
2. **Salud:**
   - Condiciones: Hipertensión, Diabetes, Asma, Condición cardíaca, Otros (abre un cuadro de texto).
   - Botón **Lesiones** que despliega: Hombro, Rodilla, Espalda baja, Muñeca, Codo, Tobillo, Cadera o pelvis, Cuello, Desgarre muscular, Periostitis tibial, Fascitis plantar, Otra lesión (abre un cuadro de texto).
   - Presión sistólica y diastólica, pulso en reposo, medicamentos.
3. **Alimentación:** grupos desplegables con los alimentos a excluir. Texto de ayuda: "Marca lo que no quieres en tu plan. El iCoach solo cambia lo que marques." Cada alimento marcado se indica como **Alergia** (no se puede registrar) o **Prefiero evitar** (solo avisa al registrarlo).
   - Frutas: guineo, manzana, fresas, arándanos, piña, lechosa, mango, naranja, sandía, kiwi, uvas, chinola.
   - Verduras y vegetales: brócoli, espinaca, lechuga, tomate, ajíes, zanahoria, pepino, coliflor, berenjena, cebolla, auyama.
   - Carnes, huevo y pescado: pollo, pavo, res, cerdo, pescado, atún, salmón, huevo.
   - Mariscos: camarones, langosta, cangrejo, pulpo, lambí, almejas y mejillones.
   - Lácteos: leche, yogur, queso, proteína whey, mantequilla.
   - Granos y cereales: trigo y pan, pasta, avena, cebada, centeno, arroz, quinoa, maíz.
   - Legumbres: habichuelas, lentejas, garbanzos, guandules, soya, maní.
   - Frutos secos y semillas: almendras, nueces, cajuil, pistachos, ajonjolí, chía, linaza.
   - Víveres: plátano, yuca, batata, papa, ñame, yautía.
   - Otras restricciones: alto en sodio, alto en purinas, azúcares añadidos, alcohol, cafeína, frituras.
4. **Estilo de vida:** nivel de actividad (5), estrés (5), horas de sueño, días para entrenar (2 a 6), equipo disponible.
5. **Meta:** tipo de meta (7), peso meta y fecha meta.
6. **Revisión:** resumen editable por sección y vista previa del iCoach (calorías, macros, ajustes por salud).

### iCoach
- Calcula calorías y macros (Mifflin-St Jeor × actividad ± ajuste por meta) y arma la semana de entrenamientos según los días disponibles.
- **Lesiones:** rodilla quita saltos y sentadilla profunda; espalda baja quita cargas pesadas sobre la espalda; hombro cambia el press militar por rotación externa con banda; tobillo, periostitis y fascitis cambian el trote por bicicleta; las demás bajan las cargas.
- **Otras reglas:** hipertensión o condición cardíaca → intensidad moderada; diabetes → carbohidratos repartidos; estrés alto → respiración al final; sueño corto → descansos más largos.
- **Días de entrenamiento:** el nivel limita los días (Principiante 3, Intermedio 5, Avanzado 6). Si las dos semanas anteriores se planificaron con los días actuales y en cada una se cumplió al menos el 80 % de los entrenamientos, el plan del lunes propone **un día más** con "¿Actualizar tu plan de esta semana?". Nunca pasa de los días que la persona eligió (ni de 6). Si elige más días de los que permite su nivel, Revisión lo explica (ADR-P040 D11).
- **Porciones realistas:** aceites, frutos secos, semillas y mantequillas de maní se quedan en una porción (por ejemplo, 2 cucharadas de chía); la merienda, en dos porciones como máximo; en desayuno, almuerzo y cena ningún alimento pasa de ~40 % de las calorías de la comida. Las pantallas muestran cantidades ("150 g"), nunca un multiplicador ("1,3×").
- **Merienda mínima:** una merienda tiene al menos 100 kcal. Si es más pequeña, sube a la porción más pequeña que llega a 100 kcal y las otras comidas se recortan alrededor de ella. Si el día no tiene espacio (pasaría de 1,05 veces su meta) o el alimento no llega a 100 kcal en dos porciones, la merienda se quita y sus calorías pasan a desayuno, almuerzo y cena (ADR-P040).
- **Verduras:** una verdura nunca pasa de tres porciones (unas tres tazas); el plan no completa el día con verduras.
- **Cantidades redondeadas:** gramos y mililitros sin decimales ("271 g"); cucharadas, tazas, unidades y rebanadas a la media más cercana ("2 cda.", "½ unidad", "1½ tazas"), nunca cero. La unidad concuerda con la cantidad ("1 taza", "2 tazas"; las abreviaturas no cambian). Los totales de calorías y macros usan los valores exactos.
- **Alimentos excluidos:** solo se quita el alimento marcado, nunca el plato completo ni el grupo. El iCoach lo cambia por otro del mismo tipo (proteína por proteína, víveres por víveres, fruta por fruta…) y si no hay sustituto lo quita. El plato muestra "Ajustado por iCoach: huevo → pechuga de pollo".
- **Otras restricciones** (sodio, purinas, azúcares, alcohol, cafeína, frituras) sí excluyen los productos que las tienen.
- **Comida fuera del plan:** recalcula. Si se pasó de calorías, el día siguiente reparte hasta un 10 % menos entre las comidas y el resto pasa a cardio suave en el próximo entrenamiento (30 min como máximo, "Añadido por el iCoach", se puede quitar). Si se quedó por debajo en un día completo (al menos la mitad de su meta en dos comidas o más), sube hasta un 10 % por día. El iCoach no da consejos de entrenamiento por alcohol (ADR-P040, adenda v11-B).

### Panel (pestañas Inicio, Entrenamientos, Nutrición, Progreso, Perfil)
La pestaña activa muestra su nombre; las demás, solo el ícono.
- **Navegación horizontal:** en Android e iOS se puede deslizar a izquierda o derecha
  en el cuerpo de una pestaña para ir a la pestaña anterior o siguiente; la página
  sigue el dedo y la píldora activa acompaña el cambio. Los controles horizontales
  internos conservan su propio gesto. Con lector de pantalla o reducción de
  movimiento no hay paginación animada. Web conserva únicamente la barra de
  pestañas. Las pantallas que se abren encima del Panel mantienen el gesto normal
  de volver.
- **Encabezado:** fecha, saludo y campanita con el número de notificaciones sin leer. Al tocarla se abre la lista; cada notificación lleva a su pantalla y hay "Marcar todo como leído".
- **Inicio:**
  - **Reporte semanal (Pro, ADR-P052):** del domingo al martes, arriba de todo, "Tu reporte semanal está listo" con "Ver reporte" (el domingo, la semana en curso; lunes y martes, la semana pasada) hasta que se abre ese reporte. Sin Pro, el domingo muestra "Los reportes semanales son parte de Pro" con "Activar Pro".
  - Tarjeta "Tu meta te espera" con anillo de entrenamientos de la semana (naranja; **verde al completar la semana**) y avance de peso hacia la meta.
  - iCoach: recomendación del día con los ajustes por salud. Botón "Empezar"; al terminar el de hoy, "Entrenamiento de hoy completado"; al completar la semana, **"Entrenamientos de esta semana completados"**.
  - **Pregúntale al Coach (Pro, ADR-P053):** botón en la tarjeta del Coach que abre preguntas guiadas, sin texto libre. Cada respuesta dice qué hacer con números de tu día, tiene "¿Por qué?" (la razón y la regla) y un botón que lo aplica:
    - "¿Qué como con las kcal que me quedan?": hasta 3 platos del catálogo que caben en tu próxima comida, sin tus alimentos excluidos; "Registrar".
    - "Cambia este plato": para una comida de hoy, hasta 3 platos equivalentes (calorías parecidas, ±10 %, y al menos el 80 % de su proteína); "Cambiar" la reemplaza solo hoy y las otras comidas se ajustan; "Volver al plato del plan" la deshace. También se abre con "Cambiar plato" → "Elegir otro plato" en cada comida pendiente de hoy en Nutrición; la comida muestra "Cambiado hoy".
    - **"Registrar lo que comí" (ADR-P053 Amendment 1):** la otra opción de "Cambiar plato". Agregas cada alimento que comiste (búsqueda del catálogo con nombres en español, "Más alimentos" o uno propio), cada uno en gramos, ml o su medida casera (unidad, taza, cda., rebanada, guineos); los 14 alimentos sin peso en gramos documentado solo ofrecen su medida casera. Arriba ves lo que sugería el Coach y abajo el total en vivo (kcal, proteína, carbohidratos, grasa). "Guardar comida" cierra la comida como "Registrado", se sincroniza y las comidas pendientes de hoy se reajustan al momento; la pantalla dice qué ajustó el Coach. Si era la última comida, la diferencia pasa a los próximos días solo cuando conviene (un día pasado siempre; uno corto solo si el día está completo; cerca de la meta, nada). "Ver / editar" en una comida registrada o comida la reabre para cambiar porciones, quitar o agregar alimentos; sin alimentos vuelve a quedar pendiente. Sin Pro, los alimentos guardados se ven bloqueados.
    - "Me salté una comida o un entreno": cómo queda el día si omites una comida ("Omitir"; no se ofrece si quedarías por debajo de tu mínimo seguro) y adónde pasó un entrenamiento no hecho ("Ver entrenamientos").
    - **"Omitir" y "Cambia este plato" se guardan en tu cuenta (ADR-P053 Amendment 2):** al reinstalar o en otro teléfono vuelven tal cual. Una comida omitida hoy muestra **"Deshacer"**: vuelve a quedar pendiente y las comidas de hoy se reajustan al momento. Lo que antes quedaba solo en el teléfono pasa a tu cuenta una vez.
    - Sin Pro (solo lectura) las preguntas se ven pero están desactivadas, con un único "Activar Pro".
  - Resumen de entrenamiento y calorías, evaluación del día (IMC, presión, macros), accesos rápidos y "Próximamente".
- **Entrenamientos:** semana del iCoach, series que se marcan una por una con descanso de 90 s, y al tocar un ejercicio se despliega la demostración del muñeco con 3 pasos de técnica.
  - **Biblioteca de ejercicios (FEATURE-033):** búsqueda por nombre (español o inglés, sin importar tildes) y tres desplegables compactos en una fila bajo la búsqueda: Tipo (Fuerza, Cardio, Resistencia, Movilidad/Flexibilidad, Core), Músculo y Equipo. Cada uno dice "Todos" hasta elegir, muestra el valor elegido y se quita con un toque en su ✕; se combinan, con "Quitar filtros" y el número de resultados. Cada ejercicio del catálogo tiene un tipo; tus ejercicios usan su categoría.
- **Nutrición:**
  - Calorías y macros del día, plan de 15 días con barra deslizable y flechas (también fila de días con barra visible).
  - Cada plato muestra sus ingredientes sueltos con cantidad y calorías.
  - **Registrar comida:** botones de comida centrados; categorías Frecuentes, Todos, Bebidas, Dulces, Comida rápida, Frituras, Básicos, Platos y Mis alimentos con barra deslizable visible; búsqueda; porciones; favoritos con estrella; veces registrado; **"¿No lo encuentras? Crear alimento"** (nombre, porción, calorías) que se guarda en la base del usuario.
  - La base de alimentos crece con estas fuentes: una base de alimentos dominicanos (cada uno con su fuente documentada y nombre en español e inglés), los alimentos creados por el usuario, Open Food Facts (nombre en español cuando lo tiene; ADR-P045) y USDA FoodData Central (importación fijada según ADR-P013 y búsqueda en el servidor). Lo que más registra el usuario aparece primero.
  - **Resultados de búsqueda en español (BUG-059):** primero los alimentos de la app y los del usuario, luego Open Food Facts y al final USDA. Con la app en español, los nombres de USDA se muestran en español cuando cada palabra es conocida (por ejemplo, "Plátano maduro, crudo"); si no, se deja el nombre original. Los productos de marca de USDA quedan detrás de "Ver más productos (N)", salvo que sean los únicos resultados o que la búsqueda nombre la marca.
- **Progreso:** gráfica de peso con línea de meta, registrar peso, medidas y resumen semanal.
  - **Semanas anteriores (plan vs. lo cumplido):** lista de las semanas pasadas, cada una con un anillo de cumplimiento (verde ≥ 85 %, cian ≥ 65 %, naranja menos), "X de Y entrenamientos · N % de las comidas". El domingo encabeza la lista la semana en curso con "Provisional". Al tocar una semana se abre su **reporte semanal del Coach** (Pro, ADR-P052):
    - **Comidas del plan:** % total y por comida (Desayuno, Almuerzo, Merienda, Cena: "X de Y · N %").
    - **Entrenamientos:** cada sesión que el Coach planificó (día y nombre) con "Cumplido" o "No realizado", y "+N entrenamientos extra".
    - **Calorías:** promedio diario contra la meta, días registrados y días dentro de la meta (de 7).
    - **Peso:** cambio en la semana, si te acercaste o te alejaste de tu meta, y cuánto falta.
    - **Lo que ajustó el Coach:** "Durante la semana" (plan actualizado, sesión movida) y "Para la semana siguiente" (carga, calorías, días). Cada línea es una frase con el cambio y su razón; "¿Por qué?" muestra la regla.
    - El reporte de la semana en curso se abre el domingo y es provisional hasta la medianoche; las semanas terminadas quedan guardadas tal como se cerraron.
    - Sin Pro (solo lectura) los reportes anteriores se siguen viendo, con un único "Activar Pro"; no se crean reportes nuevos.
    - Cumplimiento = 50 % entrenamientos realizados / planificados + 50 % comidas del plan cumplidas.

### Plan semanal guardado
- El iCoach **guarda el plan de cada semana** (entrenamientos por día y plan de comidas) en el teléfono y lo sincroniza con la cuenta. Se muestra "Se renueva el lunes" en "Plan de la semana".
- El plan **no cambia a mitad de semana**. Se genera de nuevo el lunes con los datos de ese momento, o antes solo si el usuario cambia algo importante (meta, días para entrenar, equipo, lesiones o alimentos excluidos); en ese caso se le avisa y confirma.
- Registrar comidas, entrenamientos o peso no cambia el plan; solo actualiza el cumplimiento. La excepción es la comida fuera del plan, que puede ajustar el entrenamiento siguiente y la meta del día siguiente, como se describe en iCoach.
- Cada entrenamiento registrado queda ligado a la sesión del plan que cumple, para poder decir qué se cumplió.
- El historial (lo planificado y lo cumplido) se conserva para "Semanas anteriores" y se borra solo al eliminar la cuenta.
- **Perfil:** resumen de la evaluación con "Actualizar evaluación", meta, interruptor de Face ID o Huella, "Próximamente" y cerrar sesión.

## Animaciones del muñeco por ejercicio

Formato: video MP4 (o Lottie/GIF) cuadrado de 768 × 768, fondo negro liso (en la app se funde con "screen"), vista de lado, cuerpo completo, cámara fija, una repetición completa que empieza y termina en la misma postura, 3 a 6 s. Cada clip se revisa antes de conectarlo: si no muestra exactamente el movimiento, no se usa. Mientras no exista el clip, se muestra la figura dibujada.

Nombre del archivo = nombre del ejercicio (ej. `sentadilla-goblet.mp4`). ★ = los que la app usa hoy.

- **Piernas y glúteos:** ★Sentadilla goblet, Sentadilla con barra, Prensa de piernas, ★Zancadas, Sentadilla búlgara, ★Peso muerto rumano, ★Puente de glúteo, Hip thrust, Extensión de cuádriceps, Curl femoral, ★Abducción con banda, ★Elevación de talones, Subida al cajón.
- **Pecho:** ★Press de pecho con mancuernas, Press de banca con barra, Press inclinado, Aperturas con mancuernas, Flexiones, ★Flexiones inclinadas.
- **Espalda:** ★Remo con mancuerna, Remo con barra, Jalón al pecho en polea, ★Jalón con banda, Dominadas asistidas, Remo en polea baja.
- **Hombros:** ★Press militar sentado, Elevaciones laterales, Face pull, ★Rotación externa con banda.
- **Brazos:** Curl de bíceps, Curl martillo, Extensión de tríceps en polea, Fondos en banco.
- **Abdomen:** ★Plancha, ★Plancha lateral, ★Bird dog, ★Dead bug, Crunch abdominal, Elevación de piernas.
- **Cardio y recuperación:** ★Trote suave y caminata, ★Bicicleta estática, Elíptica, Saltar cuerda, Estiramiento de isquiotibiales, Respiración guiada.
