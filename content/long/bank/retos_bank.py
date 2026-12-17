# "Reto · preguntas trampa" card videos (Julia, 2026-12-17): same vertical card format as the
# test-con-fotos videos, but only questions never used on the channel before (checked against content/catalog.csv).
# Usage: python3 content/long/bank/retos_bank.py <dir holding law3/{rgc,lsv,rgcond}.txt>
# Every check is a literal snippet of the consolidated BOE text, or of the sign catalogue; nothing is written if one fails.
import json, os, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..', '..')
sys.path.insert(0, HERE)
import cards_bank  # reuses its check() and order()

def R(q, opts, explain, ref, snippet, scene):
    return dict(q=q, opts=opts, explain=explain, ref=ref, check=('rgc', snippet), scene=scene)

def S(code, opts, explain, snippet, scene, q='¿Qué significa esta señal?'):
    return dict(q=q, opts=opts, explain=f'**{code}** · {explain}', ref='Catálogo de señales (RGC)',
                check=('cat', code, opts[0] if q == '¿Qué significa esta señal?' else None, snippet), scene=scene)

VIDEOS = {
 'reto-trampa-ciudad-1': ('En ciudad', [
  R('Semáforo en verde, pero el cruce está atascado. ¿Entras?', ['No, si vas a quedarte parado dentro', 'Sí, tienes prioridad', 'Sí, con el claxon'],
    'Aunque tengas prioridad, no entres si puedes quedarte parado bloqueando el cruce.', 'Art. 59.1 RGC',
    'Aun cuando goce de prioridad de paso, ningún conductor deberá penetrar con su vehículo en una intersección', dict(road='ciudad', light='verde', car=[0, 13])),
  S('S-28', ['10 km/h', '20 km/h', '30 km/h'], 'Zona de estancia y juego: máximo 10 km/h y prioridad para los peatones.',
    'la velocidad máxima de los vehículos está fijada en 10 kilómetros por hora y los conductores deben conceder prioridad a los peatones',
    dict(road='ciudad', sign='S-28', lanes=1), q='Entras en esta zona. ¿Velocidad máxima?'),
  R('Un autobús quiere salir de su parada en la ciudad. ¿Qué haces?', ['Te apartas o frenas, incluso paras', 'Pitas y sigues', 'Aceleras para pasar antes'],
    'En poblado, apártate o reduce, llegando a detenerte si hace falta, para que salga de la parada.', 'Art. 73.2 RGC',
    'llegando a detenerse, si fuera preciso, para que los vehículos de transporte colectivo puedan efectuar la maniobra necesaria', dict(road='ciudad', truck=[1.2, 14], lanes=1)),
  R('Has aparcado y vas a abrir la puerta. ¿Qué tienes que hacer antes?', ['Comprobar que no viene nadie, sobre todo bicis', 'Nada, ya estás parado', 'Poner los warning'],
    'Prohibido abrir sin asegurarte de que no hay peligro, especialmente para ciclistas.', 'Art. 114.1 RGC',
    'abrirlas o apearse de aquél sin haberse cerciorado previamente de que ello no implica peligro o entorpecimiento para otros usuarios, especialmente cuando se refiere a conductores de bicicletas',
    dict(road='ciudad', parked=True, bike=[1.0, 11], lanes=1)),
  R('Como norma general, ¿por qué lado sales del coche?', ['Por el más cercano al borde de la vía', 'Por el del conductor siempre', 'Por el que quieras'],
    'Se entra y se sale por el lado más próximo al borde de la vía, y solo con el coche parado.', 'Art. 114.2 RGC',
    'se entrará y saldrá del vehículo por el lado más próximo al borde de la vía y sólo cuando aquél se halle parado', dict(road='ciudad', parked=True, lanes=1)),
  S('R-116', ['Entrada prohibida a peatones', 'Camino reservado y obligatorio para peatones', 'Situación de un paso para peatones'],
    'Prohibido el acceso a peatones.', 'Prohibición de acceso a peatones.', dict(road='ciudad', sign='R-116')),
  R('¿Puedes cambiar de sentido donde está prohibido adelantar?', ['No, salvo que esté autorizado', 'Sí, si no viene nadie', 'Sí, en poblado'],
    'Prohibido en todos los tramos donde no se puede adelantar, salvo que el cambio de sentido esté autorizado.', 'Art. 79.1 RGC',
    'en todos los tramos de la vía en que esté prohibido el adelantamiento, salvo que el cambio de sentido esté expresamente autorizado', dict(road='ciudad', lanes=1, car=[-3.5, 20])),
  R('Vas a echar gasolina. ¿Cómo tiene que estar el coche?', ['Motor parado, luces y radio apagadas', 'Con el motor en marcha, si es poco rato', 'Solo con el contacto quitado de noche'],
    'Motor parado y luces, radio y móviles apagados para cargar combustible.', 'Art. 115.3 RGC',
    'si no está parado el motor y apagadas las luces de los vehículos, los sistemas eléctricos como la radio y los dispositivos emisores de radiación electromagnética como los teléfonos móviles',
    dict(road='ciudad', lanes=1)),
  R('Llevas en el turismo una carga que sobresale por detrás. ¿Cuánto como máximo?', ['10 % de su longitud', '1 metro siempre', 'No puede sobresalir nada'],
    'Hasta un 10 % de la longitud del vehículo (15 % si la carga es indivisible).', 'Art. 15.3 RGC',
    'la carga podrá sobresalir por la parte posterior hasta un 10 por ciento de su longitud, y si fuera indivisible, un 15 por ciento', dict(road='ciudad', car=[0, 10], lanes=1)),
  S('S-15a', ['Calzada sin salida', 'Calzada con prioridad', 'Zona de estancia y juego'],
    'La calzada marcada con el recuadro rojo no tiene salida.', 'Indica que la calzada que figura en la señal con un recuadro en rojo no tiene salida.', dict(road='ciudad', sign='S-15a', lanes=1)),
 ]),
 'reto-trampa-carretera-1': ('En carretera', [
  R('Ciclistas en grupo por el arcén. ¿Pueden ir de dos en dos?', ['Sí, en columna de a dos', 'No, siempre en fila', 'Solo en poblado'],
    'Pueden ir en columna de a dos por el arcén.', 'Art. 36.2 RGC', 'los conductores de bicicletas podrán circular en columna de a dos por el arcén', dict(road='carretera', bike=[1.1, 10])),
  R('¿Cuándo tienen que ponerse en fila los ciclistas?', ['Sin visibilidad o de noche', 'Nunca', 'Solo si hay más de diez'],
    'En hilera en tramos sin visibilidad, si afectan a la fluidez, de noche o con poca visibilidad.', 'Art. 36.2 RGC',
    'deberán colocarse en hilera en los tramos sin visibilidad, cuando afecten a la fluidez de la circulación, o cuando circulen entre el ocaso y la salida del sol', dict(road='carretera', bike=[1.0, 9], weather='niebla')),
  R('Paso a nivel sin barreras ni semáforo. ¿Qué haces?', ['Cruzar solo si no viene ningún tren', 'Pasar rápido sin parar', 'Pitar y cruzar'],
    'No entres sin asegurarte antes de que no se acerca ningún tren.', 'Art. 96.2 RGC',
    'Ningún usuario de la vía deberá penetrar en un paso a nivel desprovisto de barreras, semibarreras o semáforos, sin antes haberse cerciorado de que no se acerca ningún vehículo que circule sobre raíles',
    dict(road='carretera', sign='P-8')),
  R('Las semibarreras del paso a nivel están subiendo. ¿Puedes pasar ya?', ['No, hasta que acaben de subir', 'Sí, ya ha pasado el tren', 'Sí, si vas despacio'],
    'Prohibido entrar con las barreras atravesadas o en movimiento.', 'Art. 96.1 RGC',
    'cuyas barreras o semibarreras estén atravesadas en la vía o en movimiento para levantarse o colocarse atravesadas', dict(road='carretera', sign='P-7')),
  S('R-306', ['A camiones de más de 3.500 kg', 'A todos los vehículos', 'A turismos con remolque'],
    'Prohibido adelantar a los camiones de más de 3.500 kg.', 'Prohibición a los camiones cuya masa máxima autorizada exceda de 3.500 kilogramos de adelantar',
    dict(road='carretera', sign='R-306', truck=[0, 22]), q='¿A quién prohíbe adelantar esta señal?'),
  R('Te quedas parado dentro de un paso a nivel. ¿Qué es lo primero?', ['Sacar a todos y dejar el paso libre', 'Esperar dentro con el cinturón', 'Buscar el triángulo'],
    'Desalojar rápido a los ocupantes y dejar el paso libre cuanto antes.', 'Art. 97.1 RGC',
    'el conductor estará obligado a adoptar las medidas adecuadas para el rápido desalojo de los ocupantes del vehículo y para dejar el paso expedito en el menor tiempo posible',
    dict(road='carretera', dash=True)),
  S('P-12', ['Aeropuerto', 'Paso de animales en libertad', 'Obras'],
    'Aviones a baja altura sobre la vía: pueden dar ruidos imprevistos.', 'Peligro por la proximidad de un lugar donde frecuentemente vuelan aeronaves a baja altura sobre la vía',
    dict(road='carretera', sign='P-12', hills=True)),
  R('¿Puedes cambiar de sentido en un paso a nivel?', ['No, nunca', 'Sí, si no viene el tren', 'Sí, con las barreras subidas'],
    'Prohibido cambiar de sentido en los pasos a nivel.', 'Art. 79.1 RGC',
    'Se prohíbe efectuar el cambio de sentido en toda situación que impida comprobar las circunstancias a que alude el artículo anterior, en los pasos a nivel', dict(road='carretera', sign='P-7', dash=True)),
  S('P-23', ['Paso de animales domésticos o ganado', 'Paso de animales en libertad', 'Aeropuerto'],
    'Cerca hay un lugar donde suelen cruzar animales domésticos o ganado.', 'Peligro por la proximidad de un lugar donde frecuentemente la vía puede ser atravesada por animales domésticos o ganado.',
    dict(road='carretera', sign='P-23', hills=True)),
  R('Ciclistas en columna de a dos y no hay arcén. ¿Pueden ir por la calzada?', ['Sí, por la parte imprescindible', 'No, deben bajarse', 'Sí, ocupando todo el carril'],
    'Si no hay arcén suficiente, en columna de a dos por la parte imprescindible de la calzada.', 'Art. 36.2 RGC',
    'podrán circular en columna de a dos por la parte imprescindible de la calzada', dict(road='carretera', bike=[0.8, 8])),
 ]),
 'reto-trampa-autovia-1': ('Autovía y túnel', [
  R('Atasco dentro de un túnel: llevas más de 2 minutos parado. ¿Qué haces?', ['Apagas el motor y dejas las de posición', 'Apagas todas las luces', 'Nada, esperas con el motor'],
    'Más de dos minutos parado en un túnel: motor apagado y luces de posición encendidas.', 'Art. 115.2 RGC',
    'por un período de tiempo superior a dos minutos, deberá interrumpir el funcionamiento del motor hasta que pueda proseguir la marcha, conservando encendido el alumbrado de posición',
    dict(road='tunel', car=[0, 11])),
  R('El semáforo de la boca del túnel está en rojo y no ves ningún peligro. ¿Entras?', ['No', 'Sí, despacio', 'Sí, con las largas'],
    'Prohibido entrar si el semáforo de la boca no permite el paso.', 'Art. 96.3 RGC',
    'Ningún usuario deberá penetrar en un túnel o paso inferior si en la boca de éste un semáforo no le permite el paso', dict(road='tunel', car=[0, 25])),
  R('¿Puedes cambiar de sentido por la mediana de la autovía?', ['No, salvo en lugares habilitados', 'Sí, si no viene nadie', 'Sí, de noche'],
    'Prohibido en autopistas y autovías, salvo en los lugares habilitados.', 'Art. 79.1 RGC',
    'así como en las autopistas y autovías, salvo en los lugares habilitados al efecto', dict(road='autovia', car=[-3.5, 24])),
  R('Vas a salir de la autovía. ¿Cuándo te pones en el carril derecho?', ['Con antelación', 'Justo en la salida', 'Da igual el carril'],
    'Con suficiente antelación, y entras lo antes posible en el carril de deceleración.', 'Art. 77 RGC',
    'los conductores deberán circular con suficiente antelación por el carril más próximo a la salida y penetrar lo antes posible en el carril de deceleración', dict(road='autovia', truck=[3.5, 26])),
  S('S-16', ['Zona de frenado de emergencia', 'Calzada sin salida', 'Estacionamiento'],
    'Zona de escape para detener un vehículo si le fallan los frenos.', 'Indica la situación de una zona de escape de la calzada acondicionada para que un vehículo pueda ser detenido en caso de fallo de su sistema de frenado.',
    dict(road='autovia', sign='S-16')),
  R('Una ambulancia en servicio urgente por la autovía. ¿Puede dar media vuelta?', ['Sí, si no pone en peligro a nadie', 'No, nunca', 'Solo con la policía delante'],
    'Excepcionalmente puede dar media vuelta o marcha atrás si no compromete la seguridad de nadie.', 'Art. 68 RGC',
    'cuando circulen por autopista o autovía en servicio urgente y no comprometan la seguridad de ningún usuario, dar media vuelta o marcha atrás', dict(road='autovia', dash=True, mirror='ambulancia')),
  S('R-200', ['Prohibición de pasar sin detenerse', 'Detención obligatoria o stop', 'Entrada prohibida'],
    'Tienes que parar (peaje, aduana, policía…) y no seguir hasta cumplir lo que indica.', 'el conductor así detenido no podrá reanudar su marcha hasta haber cumplido la prescripción que la señal establece',
    dict(road='autovia', sign='R-200')),
  R('Paras en el túnel solo un momento por el tráfico. ¿Tienes que apagar el motor?', ['Sí, si estás detenido', 'No, nunca en túnel', 'Solo si eres camión'],
    'Detenido en el interior de un túnel o lugar cerrado, el motor se para aunque no te bajes.', 'Art. 115.1 RGC',
    'Aun cuando el conductor no abandone su puesto, deberá parar el motor siempre que el vehículo se encuentre detenido en el interior de un túnel', dict(road='tunel', car=[0, 9])),
  S('R-416', ['Vehículos con mercancías explosivas o inflamables', 'Solo autobuses y camiones', 'Vehículos de más de 3.500 kg'],
    'Calzada obligatoria para vehículos con mercancías explosivas o inflamables.', 'Obligación para los conductores de toda clase de vehículos que transporten mercancías explosivas o fácilmente inflamables',
    dict(road='autovia', sign='R-416'), q='¿Para quién es obligatoria esta calzada?'),
  R('Una ambulancia urgente circula por el arcén de la autovía en sentido contrario. ¿Puede?', ['Sí, si no pone en peligro a nadie', 'No, es kamikaze', 'Solo de noche'],
    'En servicio urgente, excepcionalmente, puede ir en sentido contrario por el arcén.', 'Art. 68 RGC',
    'circular en sentido contrario al correspondiente a la calzada, siempre que lo hagan por el arcén', dict(road='autovia', car=[3.5, 22])),
 ]),
}

if __name__ == '__main__':
    cards_bank.VIDEOS = VIDEOS
    bad = cards_bank.check(os.path.join(sys.argv[1], 'law3'))
    print('checked', sum(len(v[1]) for v in VIDEOS.values()), 'questions, bad', bad)
    if bad: sys.exit(1)
    import random
    for k, (vid, (theme, qs)) in enumerate(VIDEOS.items()):
        pos = cards_bank.order(len(qs), 3030 + k)
        out = []
        for x, p in zip(qs, pos):
            opts = x['opts'][1:]; random.Random(vid + x['q']).shuffle(opts); opts.insert(p, x['opts'][0])
            out.append(dict(q=x['q'], options=opts, correct=p, explain=x['explain'], ref=x['ref'], scene=x['scene']))
        spec = dict(id=vid, title=f'Reto · preguntas trampa · {theme}', format='test-tarjeta', layout='card', reto=True, theme=theme,
                    timing=dict(intro=2.5, read=2.5, tick=1, reveal=3.4, check=0, every=999, outro=4.5), questions=out)
        json.dump(spec, open(os.path.join(ROOT, 'content/long', vid + '.json'), 'w'), ensure_ascii=False, indent=1)
        print(vid, ' '.join(f'{i+1}{"ABC"[p]}' for i, p in enumerate(pos)))
