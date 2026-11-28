# Riesgos y objeciones del jurado

Origen: informe de ataque y defensa, 2026-11-28. Rúbrica: C1, C3, C6.

**Regla de este documento (AGENTS.md §1.6).** Ninguna cifra ni afirmación externa se presenta como dato propio.
Cada una lleva su enlace y la etiqueta **«sin verificar»** hasta que alguien la compruebe en la fuente.
Los enlaces tampoco están comprobados. Nada marcado «sin verificar» se usa en el demo. Este documento no contiene cifras propias de mercado.

## Índice

1. [¿Quién paga y por qué?](#1-quién-paga-y-por-qué)
2. [Medio de pago poco usado](#2-medio-de-pago-poco-usado)
3. [Huevo y gallina: comercios y clientes](#3-huevo-y-gallina-comercios-y-clientes)
4. [Usuarios informales y rastro bancario](#4-usuarios-informales-y-rastro-bancario)
5. [Regulación](#5-regulación)
6. [Diez minutos de vigencia](#6-diez-minutos-de-vigencia)
7. [Cupones en el navegador](#7-cupones-en-el-navegador)
8. [Demo compartido](#8-demo-compartido)
9. [Lo que todavía no sabemos](#lo-que-todavía-no-sabemos)
10. [Limitaciones conocidas del demo](#limitaciones-conocidas-del-demo)

## 1. ¿Quién paga y por qué?

**Objeción:** si el cobro no deja comisión, ¿de qué vive el producto?

**Respuesta.** Los ingresos posibles son por **visibilidad**, por **página o menú** del negocio, o por un **paquete de aliados y cupones**. **Nunca por el QR**: el cobro por CoDi no lleva comisión de nuestra parte.
Es una hipótesis, no un modelo validado: ningún negocio ha pagado todavía (ver «Lo que todavía no sabemos»).

- «CoDi no cobra comisión al comercio»: afirmación externa, **sin verificar**. Fuente a revisar: <https://www.banxico.org.mx/sistemas-de-pago/codi-cobro-digital.html> (enlace sin comprobar).

## 2. Medio de pago poco usado

**Objeción:** CoDi tiene poca adopción.

**Respuesta.** Es verdad que no es el medio dominante; no usamos ninguna cifra de adopción como argumento. El producto no depende de que CoDi gane: es la capa de descubrimiento del negocio de barrio, y el cobro por QR es una de sus funciones.
- Cualquier dato de adopción: **sin verificar**, buscar en <https://www.banxico.org.mx/> (estadísticas de sistemas de pago, enlace sin comprobar). No lo citamos con número.

## 3. Huevo y gallina: comercios y clientes

**Objeción:** sin comercios no hay clientes, y al revés.

**Respuesta.** Se arranca por el lado del comercio con un **piloto de un barrio** (8 a 15 puestos, ver abajo) para que el cliente encuentre algo desde el primer día. El tamaño del piloto es una propuesta nuestra, **no validada** con ningún comerciante.
Sin comparativos externos: no citamos casos de otros marketplaces.

## 4. Usuarios informales y rastro bancario

**Objeción:** el comerciante informal no quiere dejar rastro bancario.

**Respuesta.** Es un riesgo real y no lo resolvemos con tecnología. El producto sigue siendo útil sin cobro por QR (página, menú, cupones). El cobro es opcional.
- Cualquier cifra de informalidad: **sin verificar**; fuente a revisar: <https://www.inegi.org.mx/temas/informal/> (enlace sin comprobar). No se cita número.

## 5. Regulación

**Objeción:** ¿es legal y quién certifica?

- **Certificación ante Banxico:** no sabemos si nuestro uso la exige ni cómo. **Pregunta abierta.** Fuente a revisar: <https://www.banxico.org.mx/sistemas-de-pago/codi-cobro-digital.html> — **sin verificar**.
- **CoDi para persona física:** no sabemos si un comerciante persona física puede cobrar con el flujo que mostramos. **Pregunta abierta** — **sin verificar**.
- **LFPDPPP (datos personales):** guardamos datos de comercios y de quien canjea cupones. Hay que revisar aviso de privacidad y la versión vigente de la ley. Fuente a revisar: <https://www.diputados.gob.mx/LeyesBiblio/> (buscar LFPDPPP; enlace sin comprobar) — **sin verificar**. No afirmamos cumplimiento.

## 6. Diez minutos de vigencia

**Objeción:** ¿por qué caduca el cobro a los diez minutos?

**Respuesta.** Es una decisión de diseño nuestra (limita el uso de un QR viejo o compartido). No la presentamos como requisito regulatorio.
Si la vigencia de un CoDi la fija Banxico, eso es un dato externo: **sin verificar** (<https://www.banxico.org.mx/sistemas-de-pago/codi-cobro-digital.html>, sin comprobar).

## 7. Cupones en el navegador

**Objeción:** si el cupón vive en el navegador, se puede falsificar.

**Respuesta.** En el navegador vive solo el **token**. **La verdad está en el servidor**: la validez, el canje y el saldo se deciden allí, y un token alterado no canjea nada. Detalle en `docs/COUPONS.md`.
Limitación: quien pierde el navegador o borra datos pierde el acceso al token.

## 8. Demo compartido

**Objeción:** ¿los datos que veo son reales?

**Respuesta.** No. Son datos de demostración (`demo_data: true`, ver `docs/DEMO-DATA.md`) y están **compartidos entre todos los visitantes**. Ningún negocio ni cifra del demo es real, y no se afirma lo contrario.

## Lo que todavía no sabemos

Preguntas abiertas para Dylan:

1. **Persona física con CoDi:** ¿puede un comerciante persona física cobrar con CoDi como lo mostramos?
2. **Certificación:** ¿hace falta certificarse ante Banxico y quién lo haría?
3. **Modelo de ingresos:** ¿qué de visibilidad, página/menú o paquete de aliados y cupones pagaría un negocio, y cuánto? Ninguna cifra es validada.
4. **Piloto de 8 a 15 puestos de un barrio:** ¿qué barrio, quién los convence y qué se mide para decir que funcionó?

## Limitaciones conocidas del demo

- **La base se reinicia en cada despliegue**: lo que se cree durante el demo se pierde al desplegar de nuevo.
- **Datos compartidos entre visitantes**: lo que uno crea o canjea lo ve el siguiente.
- **Render gratuito que se duerme**: la primera visita tras inactividad tarda **~1 minuto** (medición aproximada nuestra, no sistemática).
- Ninguna cifra externa de este documento se usa en el demo mientras esté **sin verificar**.
