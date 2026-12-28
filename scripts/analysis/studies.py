"""Computed studies behind the guide drafts. Run: python scripts/analysis/studies.py
All results are simulations of stated cutting rules, not site measurements."""
import math, statistics as st
EPS = 1e-9
ROOMS = [60 + 3 * i for i in range(61)]          # 5 ft to 20 ft in 3 in steps, inches
KERF = 0.125

def pct(a, b): return 100 * a / b
def q(xs, p): xs = sorted(xs); return xs[int(p * (len(xs) - 1))]

# 1. Tile, straight grid started in one corner
def tiles_needed(L, W, tl, tw, g=0.125):
    nx, rx = divmod(L + g, tl + g); ny, ry = divmod(W + g, tw + g)
    nx, ny = int(nx), int(ny); rx = max(rx - g, 0); ry = max(ry - g, 0)
    n = nx * ny
    for count, r, size in ((ny, rx, tl), (nx, ry, tw)):
        if r > 0.25: n += math.ceil(count / int((size + KERF) // (r + KERF)) - EPS)
    if rx > 0.25 and ry > 0.25: n += 1
    return n

def tile_study():
    print("\n## tile")
    for name, a, b in (("12x12", 12, 12), ("12x24", 24, 12), ("24x24", 24, 24)):
        waste, over = [], 0
        for L in ROOMS:
            for W in ROOMS:
                n = min(tiles_needed(L, W, a, b), tiles_needed(W, L, a, b))
                exact = L * W / ((a + .125) * (b + .125))
                waste.append(pct(n - exact, exact)); over += n > math.ceil(1.1 * exact - EPS)
        print(name, "rooms", len(waste), "median %.1f" % st.median(waste), "p90 %.1f" % q(waste, .9),
              "max %.1f" % max(waste), "short with 10pct: %.1f%%" % pct(over, len(waste)))

# 2. Plank floor, rows run along L
def planks_needed(L, W, P=48.0, width=7.0, mn=8.0, stagger=8.0):
    rows = math.ceil(W / width - EPS); starters, enders = [], []; used = 0; prev = None
    for _ in range(rows):
        fit = lambda s: prev is None or abs(s - prev) >= stagger
        cand = sorted(o for o in starters if mn <= o <= L and fit(o))
        if cand:
            s = cand[-1]; starters.remove(s)
        else:
            s = next((c for c in (P, P * 2 / 3, P / 3) if fit(c)), P)
            s = min(s, L); used += 1
            if P - s - KERF >= mn: enders.append(P - s - KERF)
        rem = L - s; full = int((rem + EPS) // P); end = rem - full * P
        if EPS < end < mn and s - (mn - end) >= mn:
            s -= mn - end; end = mn
        used += full; prev = s
        if end > EPS:
            ok = sorted(o for o in enders if o >= end)
            if ok:
                o = ok[0]; enders.remove(o)
            else:
                used += 1; left = P - end - KERF
                if left >= mn: starters.append(left)
    return used

def plank_study():
    print("\n## plank (48 x 7 in)")
    waste = {}
    for L in ROOMS:
        for W in ROOMS:
            n = planks_needed(L, W); exact = L * W / (48 * 7)
            waste[(L, W)] = (pct(n - exact, exact), n > math.ceil(1.07 * exact - EPS), n > math.ceil(1.1 * exact - EPS))
    for lo, hi in ((60, 96), (99, 144), (147, 240)):
        s = [v for (L, W), v in waste.items() if lo <= min(L, W) <= hi]
        print("shorter side %d-%d ft" % (lo // 12, hi // 12), "rooms", len(s), "median %.1f" % st.median([v[0] for v in s]),
              "p90 %.1f" % q([v[0] for v in s], .9), "over 7pct %.1f%%" % pct(sum(v[1] for v in s), len(s)),
              "over 10pct %.1f%%" % pct(sum(v[2] for v in s), len(s)))

# shared: first-fit decreasing
def pack(pieces, stock, kerf=KERF):
    bins = []
    for p in sorted(pieces, reverse=True):
        for i, free in enumerate(bins):
            if p <= free + EPS: bins[i] = free - p - kerf; break
        else: bins.append(stock - p - kerf)
    return len(bins)

def course(length, S):
    full = int((length + EPS) // S); r = length - full * S
    return full, ([r] if r > EPS else [])

# 3. Drywall: 8 ft walls hung horizontally plus ceiling, openings ignored
def drywall(L, W, S, kerf=KERF):
    pieces, sheets, joints = [], 0, 0
    runs = [L, L, W, W] * 2 + [L] * math.ceil(W / 48 - EPS)
    for run in runs:
        f, r = course(run, S); sheets += f; pieces += r
        joints += math.ceil(run / S - EPS) - 1
    return sheets + pack(pieces, S, kerf), joints * 4

def drywall_study():
    print("\n## drywall")
    rooms = [(L, W) for L in range(96, 241, 6) for W in range(96, 241, 6) if W <= L]
    less = same = more = 0; j8 = []; j12 = []; extra = []
    for L, W in rooms:
        n8, a = drywall(L, W, 96); n12, b = drywall(L, W, 144)
        d = n12 * 48 - n8 * 32; less += d < 0; same += d == 0; more += d > 0
        j8.append(a); j12.append(b); extra.append(d)
    print("rooms", len(rooms), "4x12 uses less board %.1f%% same %.1f%% more %.1f%%" % (pct(less, len(rooms)), pct(same, len(rooms)), pct(more, len(rooms))),
          "median extra sqft", st.median(extra), "median butt joint ft 4x8", st.median(j8), "4x12", st.median(j12))

# 5. Deck boards: one stock length, butt joints on joists at 16 in, staggered two joists row to row
def deck(D, S, rows=26):
    pieces = []
    for row in range(rows):
        left = D
        if left > S + EPS:
            first = row % 2
            while left > S + EPS:
                cut = int(S // 16) * 16
                if left - cut < 32: cut -= 32          # no end piece shorter than three joists
                if first: cut -= 32; first = 0         # stagger alternate rows
                pieces.append(cut); left -= cut
        pieces.append(left)
    return pack(pieces, S)

def deck_study():
    print("\n## deck (26 rows)")
    for ft in range(8, 21):
        D = ft * 12
        res = {S: pct(deck(D, S * 12) * S * 12 - 26 * D, 26 * D) for S in (8, 10, 12, 16, 20)}
        best = min(res, key=lambda s: (round(res[s], 1), s))
        short = min((s for s in res if s >= ft), default=None)
        print(ft, "ft best", best, "ft %.1f%%" % res[best], "| shortest covering", short, "%.1f%%" % res[short])

if __name__ == "__main__":
    tile_study()
    plank_study()
    drywall_study()
    deck_study()
