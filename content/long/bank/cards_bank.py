# Card-style quiz videos ("test con fotos", Julia 2026-12-15): 3 vertical videos x 10 questions.
# Usage: python3 content/long/bank/cards_bank.py <dir holding law3/{rgc,lsv,rgcond}.txt>
# Every question carries a check that is matched literally against the consolidated BOE text
# (or against renderer/signs/es/catalog.json for signs); the script refuses to write specs if one fails.
import json, os, random, re, sys
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..', '..')
sys.path.insert(0, HERE)
from test100_bank import R  # verified rule questions (same checks)

def rule(prefix, scene, q=None):
    m = [r for r in R if r[0].startswith(prefix)]
    assert len(m) == 1, prefix
    qq, o, e, ref, c = m[0]
    return dict(q=q or qq, opts=o, explain=e, ref=ref, check=c, scene=scene)

def sign(code, opts, explain, snippet, scene):
    return dict(q='¿Qué significa esta señal?', opts=opts, explain=f'**{code}** · {explain}', ref='Catálogo de señales (RGC)',
                check=('cat', code, opts[0], snippet), scene=scene)

LANE_X = ('rgc', 'Una luz roja en forma de aspa determina la prohibición de ocupar el carril indicado')
LANE_OK = ('rgc', 'Una luz verde en forma de flecha apuntada hacia abajo indica que está permitido circular por el carril correspondiente')
LANE_OBL = ('rgc', 'indica a los usuarios del carril correspondiente la necesidad de irse incorporando en condiciones de seguridad al carril hacia el que apunta la flecha')

VIDEOS = {
 'test-fotos-ciudad-1': ('Ciudad y semáforos', [
  dict(q='Un semáforo de carril muestra un aspa roja. ¿Puedes circular por ese carril?', opts=['No, está prohibido ocuparlo', 'Sí, si no viene nadie', 'Sí, solo para adelantar'],
       explain='Aspa roja: prohibido ocupar ese carril. Si vas por él, abandónalo cuanto antes.', ref='Anexo I RGC (semáforos de carril)', check=LANE_X,
       scene=dict(road='autovia', gantry=['x', 'down', 'down'], car=[0, 24])),
  rule('¿Puedes adelantar justo en un paso', dict(road='ciudad', crosswalk=True, car=[0, 22])),
  rule('Semáforo en amarillo fijo', dict(road='ciudad', light='ambar')),
  sign('R-308', ['Estacionamiento prohibido', 'Parada y estacionamiento prohibido', 'Zona de estacionamiento limitado'],
       'Prohibido estacionar en el lado de la calzada donde está la señal.', 'Prohibición de estacionamiento en el lado de la calzada en que esté situada la señal',
       dict(road='ciudad', sign='R-308', parked=True)),
  rule('Calle con un solo carril por sentido', dict(road='ciudad', lanes=1, car=[0, 17])),
  rule('Oyes la sirena de una ambulancia', dict(road='ciudad', dash=True, mirror='ambulancia')),
  rule('¿Puedes estacionar en doble fila', dict(road='ciudad', parked=True, car=[0, 15])),
  sign('P-15a', ['Resalte', 'Badén', 'Perfil irregular'], 'Peligro: se acerca un resalte en la vía.', 'Peligro por la proximidad de un resalte en la vía.',
       dict(road='ciudad', sign='P-15a')),
  rule('Semáforo en amarillo intermitente', dict(road='ciudad', light='ambar-int')),
  rule('En ciudad, calle de dos carriles por sentido', dict(road='ciudad', lanes=2, car=[0, 15])),
 ]),
 'test-fotos-carretera-1': ('Carretera', [
  dict(q='Una señal lleva debajo un panel con una distancia. ¿Para qué sirve ese panel?', opts=['Distancia a la que empieza el peligro o la prescripción', 'Para indicar una velocidad mínima', 'Para anular la señal de arriba'],
       explain='**S-800** · Distancia desde la señal hasta donde empieza el peligro o la prescripción.', ref='Catálogo de señales (RGC)',
       check=('cat', 'S-800', None, 'Indica la distancia desde el lugar donde está la señal a aquel en que comienza el peligro o comienza a regir la prescripción'),
       scene=dict(road='carretera', sign='P-1', panel='150 m', dash=True)),
  rule('Turismo en carretera convencional', dict(road='carretera', dash=True)),
  rule('Adelantas a un ciclista. ¿Separación', dict(road='carretera', bike=[1.0, 9])),
  dict(q='Camión de más de 3.500 kg que no va a adelantar. ¿Separación mínima con el de delante?', opts=['50 metros', '25 metros', '100 metros'],
       explain='Debe dejar al menos 50 m para que le puedan adelantar con seguridad.', ref='Art. 54.2 RGC',
       check=('rgc', 'deberán guardar, a estos efectos, una separación mínima de 50 metros'), scene=dict(road='carretera', truck=[0, 19], hills=True)),
  sign('P-25', ['Circulación en los dos sentidos', 'Prioridad del sentido contrario', 'Trenzado'],
       'Peligro: tramo con circulación en ambos sentidos.', 'Peligro por la proximidad de un tramo con circulación en ambos sentidos.',
       dict(road='carretera', sign='P-25')),
  rule('El de delante señaliza que gira a la izquierda', dict(road='carretera', car=[0, 12], blink='izq')),
  rule('¿Cuándo enciendes la antiniebla trasera', dict(road='carretera', weather='niebla', car=[0, 15])),
  rule('Travesía. ¿Límite genérico', dict(road='travesia', car=[0, 18])),
  sign('R-5', ['Prioridad del sentido contrario', 'Calzada con prioridad', 'Circulación en los dos sentidos'],
       'No entres en el paso estrecho si obligas a parar a los que vienen de frente.', 'Prohibición de entrada en un paso estrecho mientras no sea posible atravesarlo sin obligar a los vehículos que circulen',
       dict(road='carretera', sign='R-5')),
  rule('Glorieta sin señales', dict(road='glorieta')),
 ]),
 'test-fotos-autovia-1': ('Autovía y túneles', [
  dict(q='Un semáforo de carril muestra una flecha verde hacia abajo. ¿Qué significa?', opts=['Puedes circular por ese carril', 'Debes salir de ese carril', 'Carril solo para camiones'],
       explain='Flecha verde hacia abajo: está permitido circular por ese carril.', ref='Anexo I RGC (semáforos de carril)', check=LANE_OK,
       scene=dict(road='autovia', gantry=['down', 'down', 'down'], car=[-3.5, 26])),
  rule('Turismo en autopista o autovía', dict(road='autovia', dash=True, car=[3.5, 30])),
  rule('¿Velocidad mínima en autopista', dict(road='autovia', truck=[3.5, 21])),
  rule('En un túnel, sin intención de adelantar', dict(road='tunel', car=[0, 18])),
  sign('R-413', ['Alumbrado de corto alcance', 'Uso obligatorio del cinturón de seguridad', 'Túnel'],
       'Obligatorio circular al menos con las luces de cruce.', 'Obligación para los conductores de circular con el alumbrado al menos de corto alcance',
       dict(road='autovia', sign='R-413')),
  rule('¿Puedes parar en el arcén de una autopista', dict(road='autovia', car=[3.5, 20])),
  dict(q='Un semáforo de carril muestra una flecha oblicua amarilla. ¿Qué te indica?', opts=['Ve pasando al carril que indica: el tuyo se cierra', 'Puedes adelantar por ese lado', 'Fin de la autovía'],
       explain='Flecha oblicua (blanca o amarilla): incorpórate con seguridad al carril que señala, el tuyo va a cerrarse.', ref='Anexo I RGC (semáforos de carril)', check=LANE_OBL,
       scene=dict(road='autovia', gantry=['down', 'down', 'obl'], car=[-3.5, 22])),
  rule('Te pasas la salida de la autovía', dict(road='autovia', dash=True)),
  sign('S-3', ['Vía reservada para automóviles', 'Autopista', 'Autovía'],
       'Empieza una vía reservada a la circulación de automóviles.', 'Indica el principio de una vía reservada a la circulación de automóviles.',
       dict(road='autovia', sign='S-3')),
  rule('Un coche de policía detrás pone luz roja', dict(road='autovia', dash=True, mirror='policia')),
 ]),
}

def check(law):
    T = {k: open(os.path.join(law, k + '.txt'), encoding='utf-8').read() for k in ('rgc', 'lsv', 'rgcond')}
    cat = {x['code']: x for x in json.load(open(os.path.join(ROOT, 'renderer/signs/es/catalog.json')))}
    names = {x['name'] for x in cat.values()}
    bad = 0
    for vid, (_, qs) in VIDEOS.items():
        for x in qs:
            c = x['check']
            if c[0] == 'cat':
                s = cat.get(c[1])
                if not s or c[3] not in s['definition'] or (c[2] and s['name'] != c[2]): print('BAD sign', vid, c); bad += 1
                if c[2]:
                    for w in x['opts'][1:]:
                        if w not in names: print('distractor not a sign name', w); bad += 1
            elif c[0] == 'pts':
                i = T['lsv'].find(c[1]); after = [l.strip() for l in T['lsv'][i:].split('\n')[1:4] if l.strip()]
                if i < 0 or after[0] != str(c[2]): print('BAD pts', x['q']); bad += 1
            elif c[1] not in T[c[0]]:
                print('BAD', vid, x['q'], '|', c[1][:60]); bad += 1
    return bad

def order(n, seed):
    rnd = random.Random(seed)
    while True:
        a = [i % 3 for i in range(n)]; rnd.shuffle(a)
        if all(not (a[i] == a[i + 1] == a[i + 2]) for i in range(n - 2)) and a[0] != 1: return a

if __name__ == '__main__':
    bad = check(os.path.join(sys.argv[1], 'law3'))
    print('checked', sum(len(v[1]) for v in VIDEOS.values()), 'questions, bad', bad)
    if bad: sys.exit(1)
    for k, (vid, (theme, qs)) in enumerate(VIDEOS.items()):
        pos = order(len(qs), 2026 + k)
        out = []
        for x, p in zip(qs, pos):
            opts = x['opts'][1:]; random.Random(vid + x['q']).shuffle(opts); opts.insert(p, x['opts'][0])
            out.append(dict(q=x['q'], options=opts, correct=p, explain=x['explain'], ref=x['ref'], scene=x['scene']))
        spec = dict(id=vid, title=f'Test DGT con fotos · {theme}', format='test-tarjeta', layout='card', theme=theme,
                    timing=dict(intro=2.5, read=2.5, tick=1, reveal=3.2, check=0, every=999, outro=4.5), questions=out)
        json.dump(spec, open(os.path.join(ROOT, 'content/long', vid + '.json'), 'w'), ensure_ascii=False, indent=1)
        print(vid, ' '.join(f'{i+1}{"ABC"[p]}' for i, p in enumerate(pos)))
