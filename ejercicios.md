# Protocolos para la transmisión de audio y video en Internet
# Práctica 6. Proyecto final: sala de control de cámaras

**[Enunciado tentativo, aún puede sufrir cambios. Estate atento a lo que se comente en clase y en el foro de la asignatura al respecto]**

**Nota:** Esta práctica constituye el proyecto final de la asignatura (convocatoria de enero). Es preciso aprobarla para poder aprobar la asignatura. Para la evaluación de esta entrega se valorará su correcto funcionamiento según los requisitos y guías indicados. La puntuación del proyecto será como sigue:

* Funcionamiento correcto de la parte básica: 1.5 puntos.
* Funcionamiento correcto de la parte adicional: hasta 1.5 puntos, dependiendo de las opciones realizadas.
* Funcionamiento correcto de la parte colectiva: hasta 0.3 puntos, dependiendo de lo que se realice.

**Conocimientos previos necesarios:**

Todos los conocimientos necesarios para la realización de este proyecto se han trabajado en prácticas previas, y en los temas de teoría. Entre ellos, los más importantes son:

* Nociones de uso de Wireshark
* Nociones de JSON
* Nociones de UDP y asyncio
* Nociones de RTP, SDP, y protocolos de señalización
* Nociones de WebRTC y aiortc, tanto con canales de datos (práctica 4) como con canales de video (práctica 5)

**Tiempo estimado:** 20 horas

**Repositorio plantilla:** https://gitlab.eif.urjc.es/ptavi/2026-2027/06-final

**Fecha de entrega (partes básica, adicional y colectiva):** 21 de enero de 2027, 23:59 (convocatoria de enero)

**Entrevistas sobre prácticas:** 22 de enero de 2027 (convocatoria de enero), a continuación del examen.


## Introducción

Este proyecto tiene como objetivo implementar una **sala de control de cámaras** que funcione sobre WebRTC, como las que se usan en un sistema de videovigilancia o en la realización de un evento en directo.

En su parte más básica, el sistema estará compuesto por:

* Un conjunto de **cámaras**, programas Python que emiten video **en directo** mediante WebRTC. Como no tenemos cámaras reales, cada una emitirá en bucle un fichero de video, como si fuera lo que está grabando. Lo importante es que la emisión es en directo: todos los que vean una cámara la verán en el mismo punto, aunque hayan empezado a verla en momentos distintos.
* Un **servidor de señalización**, que mantendrá el directorio de cámaras disponibles.
* Una **sala de control**, un servidor web que ofrecerá a los navegadores una página con el listado de cámaras, y el programa JavaScript que permitirá verlas.
* Un **programa JavaScript** que funcionará en los navegadores, y que permitirá ver **varias cámaras a la vez**, en una cuadrícula, y **controlarlas**: pausar y reanudar su emisión, y consultar su estado. Para el control se usará un canal de datos WebRTC, junto al canal de video. **Este programa se proporciona ya hecho**, junto con la plantilla de la página principal, de forma que el trabajo del proyecto se centra en los programas Python.

En su parte adicional, se podrá añadir funcionalidad diversa: grabación en las cámaras, sobreimpresión de la hora en el video, detección de movimiento, información de vida, etc. En su parte colectiva, se trabajará fundamentalmente en la interoperabilidad entre soluciones realizadas por distintos alumnos.

## Comienzo

Con el navegador, dirígete al repositorio plantilla de este proyecto y realiza un fork, de manera que consigas tener una copia del repositorio en tu cuenta de GitLab. Clona el repositorio que acabas de crear a local para poder editar los archivos. Trabaja a partir de ahora en ese repositorio, sincronizando los cambios que vayas realizando según vayas avanzando en tu proyecto (haciendo commit y subiéndolo a tu repositorio en el GitLab de la EIF).

## Parte básica: requisitos

El sistema que constituye la parte básica estará formado por los siguientes programas:

* **Cámaras** (`camera.py`). Cada cámara emitirá en directo, mediante WebRTC, el video de un fichero indicado en la línea de comandos, en bucle. Tendrá un nombre, con el que se registrará en el servidor de señalización, y que se usará en los navegadores para elegir qué cámaras ver. Aceptará conexiones WebRTC de varios navegadores a la vez, y a todos les enviará la misma emisión. Recibirá órdenes por un canal de datos WebRTC.

* **Servidor de señalización** (`signaling.py`). Recibirá, mediante paquetes UDP, los registros de las cámaras y las peticiones de la lista de cámaras de la sala de control, y mantendrá el directorio de cámaras.

* **Sala de control** (`control.py`). Servidor web que ofrecerá a los navegadores la página con el listado de cámaras disponibles (que obtendrá del servidor de señalización) y el programa JavaScript. Recibirá las ofertas WebRTC de los navegadores (vía HTTP) y las reenviará a las cámaras (vía UDP), y devolverá a los navegadores las respuestas de las cámaras.

* **Cliente JavaScript** (`control.js`). **Se proporciona hecho** en la carpeta `06-final` del repositorio `code` de la asignatura, y no es necesario modificarlo para la parte básica. Funcionará en el navegador. Para cada cámara que se quiera ver establecerá una conexión WebRTC con ella, con un canal de video (solo de recepción) y un canal de datos llamado `control`. Mostrará el video de cada cámara en una cuadrícula, con botones para enviarle órdenes, y el último estado que haya recibido de ella.

La comunicación WebRTC será, por tanto, entre los navegadores y las cámaras. Para establecerla, el navegador enviará su oferta a la sala de control (mediante HTTP), que la reenviará a la cámara correspondiente (mediante UDP). La cámara enviará su respuesta a la sala de control (mediante UDP), que la devolverá al navegador como respuesta a su petición HTTP.

### Lanzamiento de los programas

El modo de funcionamiento normal será el siguiente:

* Se lanza el servidor de señalización, indicando en qué puerto UDP escuchará mensajes de señalización de las demás partes:

```commandline
python3 signaling.py <signal_port>
```

* Se lanzan varias cámaras. Cada una recibirá como argumentos el fichero de video que emitirá, su nombre, y la dirección IP y el puerto del servidor de señalización:

```commandline
python3 camera.py <file> <name> <signal_ip> <signal_port>
```

* Se lanza la sala de control, que recibirá como argumentos el puerto TCP donde atenderá peticiones HTTP, y la dirección IP y el puerto del servidor de señalización:

```commandline
python3 control.py <http_port> <signal_ip> <signal_port>
```

* Se abre en uno o varios navegadores la página principal de la sala de control (por ejemplo, `http://127.0.0.1:<http_port>/`), se eligen una o varias cámaras, y se empiezan a ver.

### Estructura de cada programa

Cada uno de los programas anteriores estará compuesto por tantas funciones, clases y otros elementos Python como sea conveniente. Pero todos ellos tendrán la misma estructura general:

```python
...

def main():
    ...

if __name__ == '__main__':
    main()
```

Los programas que hayan de utilizar comunicación mediante UDP lo harán usando las facilidades que proporciona el módulo `asyncio` de Python. Para comunicarse mediante WebRTC, usarán el módulo `aiortc`. Para servir páginas HTML a los navegadores, y atender sus peticiones HTTP, usarán el módulo `aiohttp`. Puede ser útil revisar, como punto de partida, los ficheros `front.py`, `index.html` y `viewer.js` de esta carpeta, que muestran cómo servir con `aiohttp` una página con un cliente WebRTC.

Se proporcionan, en la carpeta `06-final` del repositorio `code`, los siguientes ficheros, que habrá que copiar al repositorio del proyecto:

* `control.js`: el cliente JavaScript completo.
* `control.html`: la plantilla de la página principal que servirá `control.py`. Ya incluye el botón, la cuadrícula y la carga de `control.js`. La sala de control solo tendrá que sustituir la marca `<!--CAMARAS-->` por la lista de cámaras (ver más abajo).

### Mensajes de señalización

Todos los mensajes de señalización entre los programas Python serán documentos JSON enviados en paquetes UDP. Cada mensaje tendrá un campo `"type"` que indicará su tipo. Como mínimo, el sistema usará los siguientes mensajes (se pueden añadir campos y mensajes según las necesidades del sistema):

| Mensaje | De | A | Contenido mínimo |
|---|---|---|---|
| Registro | cámara | señalización | `{"type": "register", "name": <nombre>}` |
| Confirmación de registro | señalización | cámara | `{"type": "ok"}` |
| Petición de lista | sala de control | señalización | `{"type": "list"}` |
| Lista de cámaras | señalización | sala de control | `{"type": "cameras", "cameras": [{"name": ..., "ip": ..., "port": ...}, ...]}` |
| Oferta | sala de control | cámara | `{"type": "offer", "id": <id>, "sdp": <sdp>}` |
| Respuesta | cámara | sala de control | `{"type": "answer", "id": <id>, "sdp": <sdp>}` |

El campo `"id"` de ofertas y respuestas es un identificador único que pone la sala de control en cada oferta, y que la cámara copia en su respuesta. Como la sala de control puede tener varias peticiones de navegadores esperando a la vez, lo usará para saber a qué petición HTTP corresponde cada respuesta que llega de una cámara.

### Órdenes y estado: el canal de datos `control`

El navegador creará, en cada conexión con una cámara, un canal de datos llamado `control`. Por él enviará órdenes a la cámara, y la cámara le enviará su estado. Todos los mensajes serán documentos JSON:

* Órdenes (del navegador a la cámara): `{"type": "pausa"}`, `{"type": "reanuda"}`, `{"type": "estado"}`.
* Estado (de la cámara al navegador): `{"type": "estado", "camera": <nombre>, "paused": <true|false>, "viewers": <número de navegadores conectados>, "frames": <fotogramas emitidos>, "uptime": <segundos desde que arrancó>}`.

La cámara enviará su estado a **todos** los navegadores conectados cada 5 segundos, y además inmediatamente después de recibir cualquier orden. La orden `pausa` congela la imagen para todos los que estén viendo esa cámara (la cámara sigue enviando video, pero repite el último fotograma), y `reanuda` vuelve a emitir el directo, que mientras tanto ha seguido avanzando.

### Funcionamiento específico: signaling.py (servidor de señalización)

Al arrancar, el programa quedará esperando mensajes UDP en el puerto indicado. Cuando reciba un mensaje de registro, guardará en su directorio el nombre de la cámara junto con la dirección IP y el puerto desde los que le llega el mensaje (que será donde la cámara esperará los mensajes de señalización), y le contestará con una confirmación. Cuando reciba una petición de lista, contestará con la lista de cámaras de su directorio.

Mensajes históricos mínimos:

* Comienzo. Cuando comienza la ejecución del programa.
* Recepción de registro. Cuando se registra una cámara. Se mostrará también su nombre, y la dirección IP y el puerto desde los que se ha registrado.
* Recepción de petición de lista. Cuando se recibe una petición de lista.
* Envío de lista. Cuando se envía la lista de cámaras a una sala de control.

### Funcionamiento específico: camera.py (cámara)

Cuando el programa arranque enviará un mensaje de registro al servidor de señalización, desde el mismo puerto UDP en el que luego esperará las ofertas. A partir de ese momento, emitirá en directo el video del fichero indicado, en bucle, y quedará esperando ofertas.

Cuando reciba una oferta, creará una nueva conexión WebRTC (peer connection) para ese navegador, le añadirá el canal de video, y devolverá la respuesta a la dirección desde la que le llegó la oferta (la de la sala de control), con el mismo `id`. Cada navegador tendrá su propia conexión WebRTC, pero todas recibirán la misma emisión en directo. Para ello, se recomienda usar `MediaRelay`, de `aiortc.contrib.media`, que permite repartir un mismo canal de video a varias conexiones.

Cuando se abra el canal de datos `control` de una conexión, la cámara empezará a atender las órdenes que lleguen por él, y a enviar su estado como se ha descrito más arriba. Cuando una conexión se cierre o falle, dejará de contarla entre los navegadores conectados.

**Atención:** para emitir el video en bucle no es buena idea usar `MediaPlayer(fichero, loop=True)` de `aiortc`: en la versión actual, a partir de la segunda vuelta al video deja de respetar su velocidad y envía los fotogramas tan rápido como puede. Es mejor volver a abrir el fichero (creando un nuevo `MediaPlayer`) cada vez que se acaba, y controlar el ritmo de envío y las marcas de tiempo (`pts`) en un canal de video propio, una clase derivada de `MediaStreamTrack`, que es también donde se puede implementar la pausa.

Mensajes históricos mínimos:

* Comienzo. Cuando comienza la ejecución del programa.
* Envío de registro y recepción de la confirmación.
* Recepción de oferta. Cuando se ha recibido una oferta. Se mostrará también el documento SDP.
* Envío de respuesta. Cuando se envía la respuesta. Se mostrará también el documento SDP.
* Inicio de comunicación WebRTC. Cuando se ha establecido la conexión con un navegador.
* Recepción de orden. Cuando se recibe una orden por el canal de datos.

### Funcionamiento específico: control.py (sala de control)

La sala de control servirá, mediante HTTP `GET`, los siguientes recursos:

* `/`: la página principal. Cada vez que se pida, la sala de control pedirá la lista de cámaras al servidor de señalización, y con ella preparará la página a partir de la plantilla `control.html`, sustituyendo la marca `<!--CAMARAS-->` por un elemento de lista por cámara, con una casilla para marcarla cuyo valor sea el nombre de la cámara (es lo que espera `control.js`). Por ejemplo:

```html
<li><label><input type="checkbox" value="entrada"> entrada</label></li>
```

* `/control.js`: el programa JavaScript que actuará como cliente WebRTC en el navegador.

Además, atenderá peticiones HTTP `POST` en `/offer`. El cuerpo de la petición será un documento JSON con la oferta del navegador y el nombre de la cámara que quiere ver (`{"camera": <nombre>, "type": "offer", "sdp": <sdp>}`). La sala de control reenviará la oferta a esa cámara, con un `id` nuevo, esperará su respuesta, y la devolverá al navegador como respuesta a la petición `POST` (`{"type": "answer", "sdp": <sdp>}`). Si la cámara no existe o no responde en un tiempo razonable, devolverá un error HTTP (por ejemplo, 404 o 504) con un documento JSON que lo explique (`{"error": <texto>}`), que `control.js` mostrará en la cuadrícula.

Mensajes históricos mínimos:

* Comienzo. Cuando comienza la ejecución del programa.
* Petición de lista. Cuando se pide la lista de cámaras al servidor de señalización. Se mostrará su dirección IP y puerto UDP.
* Recepción de lista. Cuando se recibe la lista de cámaras. Se mostrarán sus nombres.
* Listado. Cuando se sirve la página principal a un navegador.
* Recepción de oferta. Cuando se recibe una oferta de un navegador. Se mostrará también el documento SDP.
* Envío de oferta. Cuando se envía la oferta a la cámara, con su `id`.
* Recepción de respuesta. Cuando se recibe la respuesta de una cámara. Se mostrará también el documento SDP.
* Envío de respuesta. Cuando se envía la respuesta al navegador que la estaba esperando.

### Funcionamiento específico: control.js (cliente JavaScript)

Este programa se proporciona hecho. Es importante leerlo y entenderlo, porque define lo que tienen que hacer la sala de control y las cámaras para que todo funcione, y porque algunas opciones de la parte adicional pueden requerir modificarlo. Su funcionamiento es el siguiente.

Cuando se pulse el botón de la página principal, el programa establecerá una conexión WebRTC con cada una de las cámaras marcadas. Para cada una:

* Creará una conexión (`RTCPeerConnection`), con un canal de video de solo recepción (con `addTransceiver('video', {direction: 'recvonly'})`) y un canal de datos llamado `control`.
* Creará la oferta, esperará a tener sus candidatos ICE, y la enviará con `POST` a `/offer`. Con la respuesta, configurará la parte remota de la conexión. Si la respuesta incluye un campo `error`, lo mostrará en lugar del video.
* Mostrará el video en un elemento `<video>` dentro de la cuadrícula, con el nombre de la cámara, botones para enviar las órdenes `pausa`, `reanuda` y `estado`, y el último estado recibido de la cámara (usando los campos `paused`, `viewers`, `frames` y `uptime` del mensaje de estado).

### Capturas y ficheros SDP a entregar

Se tendrán que ejecutar dos escenarios, y en cada uno de ellos se almacenarán capturas, y documentos SDP de las ofertas de los navegadores y de las respuestas de las cámaras. Los escenarios serán los siguientes:

* Escenario 1. Se lanzará el servidor de señalización, una cámara y la sala de control. Desde un navegador se cargará la página principal, se elegirá la cámara, y se verá. Desde el navegador se pausará y se reanudará la cámara. La captura terminará después de reanudarla.

* Escenario 2. Se lanzarán el servidor de señalización, dos cámaras (una con `video.webm` y otra con `video2.webm`) y la sala de control. Se abrirán dos navegadores (o dos pestañas): el primero verá las dos cámaras a la vez, y el segundo solo la primera. Desde el segundo navegador se pausará la primera cámara, y se comprobará que también queda en pausa en el primero.

En ambos casos, la captura deberá incluir solo paquetes generados por los programas del sistema, incluido el navegador (en lo que tenga que ver con el funcionamiento del sistema): los mensajes de señalización UDP, las peticiones HTTP, y el tráfico WebRTC (STUN, DTLS y SRTP; el canal de datos viaja como SCTP dentro de DTLS).

Los ficheros de las capturas se nombrarán `captura1.pcap` y `captura2.pcap`. Los ficheros con los documentos SDP del primer escenario se nombrarán `1_navegador.sdp` y `1_camara.sdp`, y los del segundo escenario `2_navegador<n>-<camara>.sdp` y `2_camara-<camara>-navegador<n>.sdp`, donde `<n>` será 1 o 2 según el navegador, y `<camara>` el nombre de la cámara (en total, seis ficheros en el segundo escenario).

### Formato de ficheros históricos (logs)

Para los mensajes históricos de ejecución de un programa se utilizará un formato similar al siguiente, donde el primer elemento de cada línea es la fecha, hora, minuto, segundo y milisegundo, y luego el mensaje relevante a lo que está haciendo el programa, según lo indicado más arriba, en la descripción de cada programa.

```
20270115152045123 Comenzando
20270115153012456 Registro de la cámara entrada recibido de 127.0.0.1 2354
20270115153012457 Confirmación enviada a 127.0.0.1 2354
20270115153036789 Oferta 6f1c0e recibida de 127.0.0.1 4567
```

Los mensajes históricos se escribirán en la salida de error (`sys.stderr`) del programa.

## Parte adicional

* **Grabación en la cámara.** Dos nuevas órdenes, `graba` y `para`, harán que la cámara guarde lo que emite en un fichero de video, cuyo nombre incluirá el de la cámara y la fecha y hora de comienzo. El estado de la cámara indicará si está grabando. (Recuerda parar el grabador para que el fichero se escriba completo.)

* **Sobreimpresión.** La cámara sobreimprimirá en cada fotograma su nombre y la fecha y hora actuales, como hacen las cámaras de videovigilancia. Para ello habrá que modificar los fotogramas en el método `recv()` del canal de video propio de la cámara, antes de devolverlos. La forma más sencilla es convertir cada fotograma en una imagen (una matriz de NumPy), escribir el texto sobre ella con OpenCV, y convertirla de nuevo en fotograma, conservando sus marcas de tiempo. Por ejemplo:

```python
import datetime

import cv2
from av import VideoFrame


def sobreimprime(frame, nombre):
    """Devuelve una copia del fotograma con el nombre y la hora escritos"""
    imagen = frame.to_ndarray(format='bgr24')
    hora = datetime.datetime.now().strftime('%Y-%m-%d %H:%M:%S')
    cv2.putText(imagen, f'{nombre} {hora}', (20, 50),
                cv2.FONT_HERSHEY_SIMPLEX, 1.5, (255, 255, 255), 3)
    nuevo = VideoFrame.from_ndarray(imagen, format='bgr24')
    nuevo.pts = frame.pts
    nuevo.time_base = frame.time_base
    return nuevo
```

Hace falta instalar `opencv-python` (que ya se usó en la práctica 5), e incluirlo en `requirements.txt`. Como la conversión se hace en cada fotograma, conviene hacerla una sola vez, en el canal propio de la cámara, y no una vez por cada navegador conectado.

* **Detección de movimiento.** La cámara comparará cada fotograma con el anterior, y cuando la diferencia supere un umbral enviará por el canal de datos un aviso (`{"type": "movimiento", ...}`) a todos los navegadores, que lo destacarán en la cuadrícula (por ejemplo, con un borde de color durante unos segundos).

* **Información de vida.** El sistema tendrá algún mecanismo para detectar que las cámaras siguen vivas, y las quitará del directorio cuando no sea así. La página principal lo reflejará, y el cliente JavaScript indicará qué cámaras que se estaban viendo se han perdido.

* **Lista actualizada sin recargar.** La página principal se actualizará sola cuando aparezcan o desaparezcan cámaras, sin tener que recargarla (por ejemplo, consultando periódicamente un recurso `/cameras` en JSON, o usando WebSockets con `aiohttp`).

* **Persistencia.** El servidor de señalización guardará su directorio en un fichero `directory.json`, y lo leerá al arrancar.

* **Uso de SIP.** Para los mensajes de señalización se usará un subconjunto de SIP (o al menos, algo parecido a SIP), de forma que Wireshark reconozca, al menos parcialmente, los mensajes utilizados como mensajes SIP.

* **Audio.** Las cámaras emitirán también el audio del fichero (si lo tiene), y el navegador permitirá activarlo o silenciarlo para cada cámara.

* **Funcionamiento entre distintas máquinas.** Cada uno de los componentes del sistema (los tres programas y el navegador) estará en una máquina diferente (de forma que no se utilizará 127.0.0.1 como dirección, sino la real de la máquina). En caso de proponer esta opción como parte adicional, es fundamental incluir los ficheros de captura correspondientes a la prueba de ejecución.

## Parte colectiva

La parte colectiva consistirá en probar el funcionamiento de alguno o algunos de los programas del proyecto en un sistema donde también participen programas del proyecto de otro estudiante. Por ejemplo, la sala de control de un estudiante, con el servidor de señalización y las cámaras de otro. Como los mensajes de señalización y del canal de datos están definidos en este enunciado, si se respeta su formato los programas de distintos estudiantes deberían poder interoperar sin cambios.

En caso de que se presente esta parte, es muy importante que el código de los programas no sea igual, y se valorará que sea lo más diferente posible (dentro de lo razonable) entre los proyectos de los estudiantes que presenten la parte colectiva.

La parte colectiva se presentará siempre como interoperación con el proyecto de otro estudiante. Si un estudiante A presenta una parte colectiva con el proyecto de otro estudiante B, no es preciso que ese otro estudiante B presente parte colectiva con el estudiante A. Puede presentarla con cualquier otro estudiante, si así lo prefiere, o no presentar parte colectiva.

La parte colectiva no tiene por qué funcionar con la versión final de otro proyecto: puede funcionar con un commit concreto: en ese caso se indicará con qué commit interopera.

Para mostrar que se entrega la parte colectiva habrá que especificar qué programas de qué proyecto se han lanzado, y con qué opciones. Además, habrá que aportar una captura del funcionamiento conjunto, y ficheros con los documentos SDP de navegadores y cámaras (ver apartado de entrega, más abajo).

## Entrega de la práctica

La práctica se entregará en el repositorio del alumno en el GitLab de la EIF, que habrá sido derivado (haciendo "fork", como se indica al comienzo de este enunciado) del repositorio plantilla del proyecto final.

El repositorio deberá incluir los ficheros que había en el repositorio plantilla, más:

* Ficheros con los programas principales `signaling.py`, `camera.py` y `control.py`, el cliente `control.js` y la plantilla `control.html` (los proporcionados, o modificados si alguna opción de la parte adicional lo requiere), y los ficheros auxiliares que sean necesarios para que funcionen.

* Capturas indicadas en el apartado "Capturas y ficheros SDP a entregar", más arriba.

* Los ficheros correspondientes a los documentos SDP indicados en el apartado "Capturas y ficheros SDP a entregar", más arriba (en total, ocho ficheros).

* Un fichero `requirements.txt`, con un nombre de paquete Python por línea, para indicar cualquier biblioteca Python que pueda hacer falta para que la aplicación funcione, incluyendo `aiortc` y `aiohttp`, en el formato que entiende `pip install -r requirements.txt`.

* Cualquier fichero auxiliar que pueda hacer falta para que funcione la práctica, si es que fuera el caso.

* **No debe incluirse ningún fichero de video** en el repositorio de entrega. Para su corrección, la práctica se probará con los videos `video.webm` y `video2.webm`, disponibles en la carpeta `06-final` del repositorio `code` de la asignatura.

* Fichero de entrega, `entrega.md`, en formato Markdown, con la siguiente información:

  - La primera línea del fichero ha de ser `# ENTREGA CONVOCATORIA ENERO`. La segunda, el nombre completo del estudiante, y su dirección de correo de la Universidad.

  - Sección sobre la parte básica (`## Parte básica`). Incluirá cualquier comentario relevante sobre la parte básica de la práctica, incluyendo cualquier aspecto que no funcione como se indica en el enunciado.

  - Sección sobre la parte adicional (`## Parte adicional`). Incluirá el listado de las opciones que se han realizado (una por línea, comenzando por `* `, con el mismo nombre que el apartado correspondiente de este enunciado), y para cada una una explicación sobre cómo probarla: qué programas hay que lanzar, con qué argumentos, y cómo se puede comprobar que funciona. Por ejemplo:

    ```markdown
    * Grabación en la cámara

        Explicación

    * Información de vida

        Explicación
    ```

    Es conveniente entregar también ficheros de captura y (si es relevante) ficheros SDP obtenidos de la ejecución. En esos casos, estos ficheros se nombrarán `opcion<numero>-<fichero>`, donde `<numero>` es un número secuencial para cada opción entregada, y `<fichero>` es el nombre de fichero, siguiendo más o menos la nomenclatura utilizada para los ficheros entregados como parte básica. Si se ha realizado cualquier parte adicional que no venga indicada específicamente en el enunciado, puede indicarse en este listado como `Otra:`, seguido de una descripción de la mejora (una entrada `Otra` por cada mejora).

  - Sección sobre la parte colectiva (`## Parte colectiva`), explicando en detalle con qué programas de qué proyecto se ha probado, y las líneas de lanzamiento de todos los programas en el escenario de interoperación. Además, se almacenarán los ficheros de captura y de documento SDP del escenario, nombrados como `colectiva-<fichero>`, donde `<fichero>` es el nombre del fichero de entrega de la práctica individual, tal y como se explica más arriba.

  - Enlace al video de demostración del proyecto. El video será de una duración máxima de 2:00 minutos si se presenta solo la parte básica, de 3:00 minutos si también se presenta la parte adicional, y de 4:00 minutos si se presenta también la parte colectiva. El video constará de una captura de pantalla que muestre cómo se lanzan las aplicaciones, cómo se ven las cámaras desde el navegador y cómo se controlan, y en general que muestre lo mejor posible la funcionalidad del proyecto en el escenario 2. Siempre que sea posible, el alumno comentará en el audio del video lo que vaya ocurriendo en él. El video se subirá a algún servicio de subida de videos en Internet (por ejemplo, Vimeo, Twitch, o YouTube). Para grabarlo puede usarse, por ejemplo, OBS (disponible para GNU/Linux, Windows y macOS). Si se edita (por ejemplo, para eliminar tiempos de espera), deberá indicarse en el propio video.

  - Comentarios. Cualquier otro comentario que se quiera realizar sobre la práctica entregada.

Es importante comprobar que este documento se ve correctamente desde la interfaz web de GitLab (esto es, que el marcado Markdown se interpreta correctamente).

**Si este fichero no está correctamente en el repositorio, no se corregirá la práctica.**

## Entrevista sobre prácticas

Es importante recordar que para poder aprobar el proyecto final, y para que las prácticas de evaluación continua sean evaluadas, habrá que presentarse a la entrevista sobre prácticas. El objetivo de esta entrevista es asegurarse de que el estudiante comprende el código que ha entregado, y sabe cómo hacer modificaciones sencillas sobre él.

La entrevista consistirá en una conversación presencial en la que se pedirán explicaciones sobre el funcionamiento de las prácticas entregadas (y especialmente del proyecto final), su código fuente, y otros materiales entregados con ellas (como capturas de paquetes, por ejemplo). Como parte de esta entrevista se podrá pedir también la realización de cambios sencillos al código de cualquiera de las prácticas, para aclarar cualquier duda sobre el conocimiento del estudiante sobre ellas. El objetivo de la entrevista es comprobar un conocimiento detallado y profundo sobre la práctica, las técnicas utilizadas en ella, los protocolos y formatos de mensaje implicados, etc.

Es posible que, como parte de la entrevista, se pida a todos los estudiantes que realicen una modificación sencilla sobre el funcionamiento de su proyecto final, que se les indicará en ese momento, y que tendrán que implementar en un tiempo limitado (por ejemplo, 30 minutos) en un ordenador del laboratorio en modo examen. En ese caso, la conversación posterior podría limitarse a los estudiantes sobre cuyo trabajo haya dudas.

La entrevista se realizará en un laboratorio de la EIF, que se anunciará oportunamente, y el estudiante tendrá que tener todas sus prácticas, tal y como han sido entregadas, y listas para ser ejecutadas y explicadas.
