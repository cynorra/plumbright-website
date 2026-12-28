"""Export the room-level data behind the flooring, tile and drywall guides."""
import csv
from pathlib import Path
from itertools import product
from math import ceil
from studies import ROOMS, EPS, drywall, planks_needed, tiles_needed

dest = Path(__file__).resolve().parents[2] / "public" / "studies"
dest.mkdir(parents=True, exist_ok=True)


def result(used, exact, allowance):
    order = ceil(exact * (1 + allowance / 100) - EPS)
    return used, round(100 * (used / exact - 1), 3), order, max(0, used - order)


def export():
    with (dest / "drywall.csv").open("w", newline="") as f:
        writer = csv.writer(f, lineterminator="\n")
        writer.writerow(["length_in", "width_in", "sheets_4x8", "sheets_4x12", "butt_joint_ft_4x8", "butt_joint_ft_4x12", "extra_sqft_4x12", "zero_loss_sheets_4x8", "zero_loss_sheets_4x12"])
        for length in range(96, 241, 6):
            for width in range(96, length + 1, 6):
                short, joints_short = drywall(length, width, 96)
                long, joints_long = drywall(length, width, 144)
                writer.writerow([length, width, short, long, joints_short, joints_long, 48 * long - 32 * short,
                                 drywall(length, width, 96, kerf=0)[0], drywall(length, width, 144, kerf=0)[0]])

    with (dest / "planks.csv").open("w", newline="") as f:
        writer = csv.writer(f, lineterminator="\n")
        writer.writerow(["length_in", "width_in", "planks_used", "excess_pct", "order_7pct", "short_by_planks"])
        for length, width in product(ROOMS, repeat=2):
            used = planks_needed(length, width)
            writer.writerow([length, width, *result(used, length * width / (48 * 7), 7)])

    with (dest / "tiles.csv").open("w", newline="") as f:
        writer = csv.writer(f, lineterminator="\n")
        writer.writerow(["length_in", "width_in", "tile_length_in", "tile_width_in", "tiles_used", "excess_pct", "order_10pct", "short_by_tiles"])
        for a, b in [(12, 12), (24, 12), (24, 24)]:
            for length, width in product(ROOMS, repeat=2):
                used = min(tiles_needed(length, width, a, b), tiles_needed(width, length, a, b))
                exact = length * width / ((a + .125) * (b + .125))
                writer.writerow([length, width, a, b, *result(used, exact, 10)])


if __name__ == "__main__":
    export()
