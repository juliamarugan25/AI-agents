# "Pregunta trampa" single-question cards + 3-question mini retos (Julia, 2026-12-17: "hazlos diferentes, algunas de solo 1 pregunta").
# Same vertical card as the reto-trampa videos, with A/B/C letters; every question is new to the channel (checked against
# content/catalog.csv and the other banks). Usage: python3 content/long/bank/unicas_bank.py <dir holding law3/{rgc,lsv,rgcond}.txt>
# Every check is a literal snippet of the consolidated BOE text; nothing is written if one fails.
import json, os, sys, random
HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, '..', '..', '..')
sys.path.insert(0, HERE)
import cards_bank  # reuses check() and order()

def R(q, opts, explain, ref, snippet, scene, law='rgc'):
    return dict(q=q, opts=opts, explain=explain, ref=ref, check=(law, snippet), scene=scene)

OVERTAKER = dict(road='carretera', car=[-3.5, 6], blink='izq')
SINGLE = dict(intro=1.6, read=3.5, tick=1, reveal=4.6, check=0, every=999, outro=3.2)
MINI = dict(intro=2.5, read=3, tick=1, reveal=3.8, check=0, every=999, outro=4)

# id -> (theme, hook (single only), correct positions or None for cards_bank.order, questions)
VIDEOS = {
 'trampa-1-te-adelantan-acelerar': ('Adelantamientos', 'Te están<br><b>adelantando</b>', [0], [
  R('Te está adelantando otro coche. ¿Puedes acelerar?', ['No, está prohibido', 'Sí, si no pasas del límite', 'Sí, para que acabe antes'],
    'Al que van a adelantar le está **prohibido aumentar la velocidad** o hacer maniobras que dificulten el adelantamiento.', 'Art. 86.2 RGC',
    'Se prohíbe al conductor del vehículo que va a ser adelantado aumentar la velocidad o efectuar maniobras que impidan o dificulten el adelantamiento.', OVERTAKER)]),
 'trampa-1-calle-estrecha': ('Calles estrechas', 'Calle<br><b>estrecha</b>', [2], [
  R('Dos turismos frente a frente, no caben los dos y no hay señales. ¿Quién pasa primero?', ['El que tendría que retroceder más', 'El que ha llegado antes', 'El que va más rápido'],
    'Si son del mismo tipo, pasa **el que tendría que dar marcha atrás mayor distancia**: retrocede el otro.', 'Art. 62.1 RGC',
    'la preferencia de paso se decidirá a favor del que tuviera que dar marcha atrás mayor distancia', dict(road='travesia', lanes=1, parked=True))]),
 'trampa-1-cuesta-estrecha': ('Cuestas', 'Cuesta<br><b>estrecha</b>', [1], [
  R('Tramo estrecho de gran pendiente: uno sube y otro baja. ¿Quién tiene preferencia?', ['El que sube', 'El que baja', 'El vehículo más grande'],
    'Pasa primero **el que sube**, salvo que pueda llegar antes a un apartadero.', 'Art. 63.1 RGC',
    'la preferencia de paso la tendrá el vehículo que circule en sentido ascendente, salvo si éste pudiera llegar antes a un apartadero', dict(road='carretera', lanes=1, hills=True, car=[0, 18]))]),
 'trampa-1-pasajeros-50': ('Pasajeros', '¿Cabe<br><b>uno más</b>?', [2], [
  R('Llevas un 50 % más de pasajeros de las plazas autorizadas. ¿Qué infracción es?', ['Grave', 'Muy grave', 'Leve'],
    'Es **grave**: superar en un 50 % las plazas autorizadas, sin contar al conductor.', 'Art. 76.u) LSV',
    'u) La ocupación excesiva del vehículo que suponga aumentar en un 50 por ciento el número de plazas autorizadas, excluida la del conductor.',
    dict(road='ciudad', lanes=1, dash=True), law='lsv')]),
 'trampa-1-obras-cola': ('Obras', 'Paso<br><b>alternativo</b>', [0], [
  R('Obras con paso alternativo y un coche esperando delante. ¿Qué haces?', ['Te pones detrás y lo sigues', 'Lo adelantas si cabes', 'Te pones a su lado'],
    'Te colocas **detrás**, arrimado a la derecha, y solo pasas siguiendo al que tienes delante.', 'Art. 60.4 RGC',
    'se colocará detrás de él, lo más arrimado que sea posible al borde de la derecha, y no intentará pasar sino siguiendo al que tiene delante', dict(road='carretera', sign='P-18', car=[0, 11]))]),
 'mini-reto-peatones-carretera': ('Peatones en carretera', None, None, [
  R('Carretera sin acera. ¿Por dónde tiene que ir un peatón?', ['Por el arcén izquierdo', 'Por el arcén derecho', 'Por el centro de la calzada'],
    'Por el **arcén izquierdo** en su sentido de marcha (o la calzada si no hay arcén), lo más lejos posible de los coches.', 'Art. 122.1 RGC',
    'los peatones deberán circular por el arcén izquierdo en el sentido de su marcha', dict(road='carretera', walkers=[[-5.6, 9]])),
  R('Un grupo de peatones dirigido por una persona. ¿Por qué lado van?', ['Por la derecha', 'Por la izquierda', 'Por donde quieran'],
    'Los grupos dirigidos por una persona van **siempre por la derecha**.', 'Art. 122.2 RGC',
    'b) Todo grupo de peatones dirigido por una persona.', dict(road='carretera', walkers=[[5.0, 9], [5.0, 11], [5.0, 13], [5.0, 15]])),
  R('De noche o con niebla, un peatón por el arcén de una carretera. ¿Qué debe llevar?', ['Un elemento luminoso o reflectante', 'Nada, si va por el arcén', 'Solo ropa clara'],
    'Un **elemento luminoso o reflectante** visible a 150 metros como mínimo.', 'Art. 123.1 RGC',
    'deberán hacer uso, al menos, de un elemento luminoso o reflectante conforme a la normativa de equipos de protección individual, que sea visible a una distancia mínima de 150 metros',
    dict(road='carretera', weather='niebla', walkers=[[-4.6, 5.5, True]])),
 ]),
 'mini-reto-cuando-te-adelantan': ('Cuando te adelantan', None, [0, 2, 1], [
  R('Ves que el de detrás quiere adelantarte. ¿Qué tienes que hacer?', ['Ceñirte al borde derecho', 'Acelerar un poco', 'Irte al centro del carril'],
    'Te **ciñes al borde derecho** de la calzada (salvo que vayas a girar o parar a la izquierda).', 'Art. 86.1 RGC',
    'estará obligado a ceñirse al borde derecho de la calzada', dict(road='carretera', car=[-3.5, 14], blink='izq')),
  R('Ya te están adelantando y aparece un peligro. ¿Qué haces?', ['Reducir la velocidad', 'Mantenerla, no es tu problema', 'Acelerar para dejarle hueco detrás'],
    'Si surge peligro durante el adelantamiento, el adelantado está obligado a **disminuir la velocidad**.', 'Art. 86.2 RGC',
    'También estará obligado a disminuir la velocidad de su vehículo cuando, una vez iniciada la maniobra de adelantamiento, se produzca alguna situación que entrañe peligro',
    dict(road='carretera', car=[-3.5, 8], truck=[-3.5, 34])),
  R('El que te adelantaba desiste y frena. ¿Qué haces tú?', ['Facilitarle que vuelva a su carril', 'Frenar siempre a la vez', 'Mantener el hueco cerrado'],
    'No tienes que frenar si eso es peligroso, pero sí **facilitarle volver a su carril**.', 'Art. 86.2 RGC',
    'aunque sí estará obligado a facilitar al conductor adelantante la vuelta a su carril', dict(road='carretera', car=[-3.5, 10])),
 ]),
}

if __name__ == '__main__':
    cards_bank.VIDEOS = {k: (v[0], v[3]) for k, v in VIDEOS.items()}
    bad = cards_bank.check(os.path.join(sys.argv[1], 'law3'))
    print('checked', sum(len(v[3]) for v in VIDEOS.values()), 'questions, bad', bad)
    if bad: sys.exit(1)
    for k, (vid, (theme, hook, pos, qs)) in enumerate(VIDEOS.items()):
        pos = pos or cards_bank.order(len(qs), 4040 + k)
        out = []
        for x, p in zip(qs, pos):
            opts = x['opts'][1:]; random.Random(vid + x['q']).shuffle(opts); opts.insert(p, x['opts'][0])
            out.append(dict(q=x['q'], options=opts, correct=p, explain=x['explain'], ref=x['ref'], scene=x['scene']))
        one = len(qs) == 1
        spec = dict(id=vid, title=(f'Pregunta trampa · {theme}' if one else f'Mini reto · 3 preguntas trampa · {theme}'), format='test-tarjeta',
                    layout='card', reto=True, letters=True, theme=theme, timing=SINGLE if one else MINI, questions=out)
        if hook: spec['hook'] = hook
        json.dump(spec, open(os.path.join(ROOT, 'content/long', vid + '.json'), 'w'), ensure_ascii=False, indent=1)
        print(vid, ' '.join(f'{i+1}{"ABC"[p]}' for i, p in enumerate(pos)))
