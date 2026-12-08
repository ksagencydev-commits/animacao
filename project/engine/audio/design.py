"""Generate the original, independently editable score and foley stems."""
import math
import random
import struct
import wave
from pathlib import Path

RATE = 24000
DEST = Path(__file__).resolve().parents[2] / 'assets' / 'audio'
pitch = lambda n: 440 * 2 ** ((n - 69) / 12)

def make(name, length, notes, noises=()):
    rng = random.Random(198)
    track = [0.0] * round(length * RATE)

    def mix(at, seconds, shape):
        for i in range(min(round(seconds * RATE), len(track) - round(at * RATE))):
            track[round(at * RATE) + i] += shape(i / RATE)

    for at, seconds, note, gain in notes:
        hz = pitch(note)
        def tone(t):
            attack = min(1, t / .019)
            end = min(1, (seconds - t) / .12)
            a = 2 * math.pi * hz * t
            return gain * attack * end * math.exp(-2.6 * t / seconds) * (
                math.sin(a) + .26 * math.sin(a * 2.003) + .08 * math.sin(a * 3.01))
        mix(at, seconds, tone)

    previous = 0
    for at, seconds, gain, damping in noises:
        def sound(t):
            nonlocal previous
            previous = damping * previous + (1-damping) * rng.uniform(-1, 1)
            return 2 * gain * previous * math.sin(math.pi * t / seconds) ** 1.15
        mix(at, seconds, sound)

    samples = [round(max(-1, min(1, x)) * 32767) for x in track]
    with wave.open(str(DEST / f'{name}.wav'), 'wb') as out:
        out.setparams((1, 2, RATE, len(samples), 'NONE', 'not compressed'))
        out.writeframes(struct.pack(f'<{len(samples)}h', *samples))

motif = [62, 69, 72, 76, 74, 69, 67, 64, 62, 65, 69, 74, 72, 69, 64, 62]
make('music', 14.9,
     [(i * .82, 2.1, n, .16) for i, n in enumerate(motif)] +
     [(i * 3.28, 3.6, n, .12) for i, n in enumerate([50, 48, 46, 50])])
make('ambience', 45, [], [(4, 8.9, .09, .993), (9.7, 2.3, .14, .986), (34, 4.9, .06, .993)])
make('impacts', 45, [(1.2, .17, 33, .23), (15.50, .31, 36, .38), (15.60, .12, 76, .1)],
     [(1.18, .19, .13, .63), (15.49, .15, .37, .48)])
make('transitions', 45, [(34.3+i*.16, .72, 81+i%4*3, .07) for i in range(12)] +
     [(39+i*.12, .5, 74+i, .07) for i in range(8)],
     [(3.5, .49, .25, .87), (13.75, .52, .28, .83), (22.5, .5, .08, .87)])
make('product', 45, [(t, duration, note, gain) for t, duration, note, gain in
     [(19.4,.07,81,.14),(24.3,.09,62,.17),(24.6,.10,70,.14),(29.1,.06,81,.07),(30.1,.17,84,.23)]])
