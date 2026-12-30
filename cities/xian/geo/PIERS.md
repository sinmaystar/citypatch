# Bridge and railway pier choices

The game estimates support positions from the surveyed ways, terrain and clearance around roads, tracks and buildings. The choices in `geo/piers.gz` reproduce that fit. They do not identify surveyed pier locations. The game still samples ground and deck heights and builds the collision shapes at startup.

## Check a change in a source checkout

Run the check after changing the survey, bridge profiles, terrain, stops, approaches, building reservations or other obstacles. Use the same Node version as the game.

```sh
node cities/xian/geo/bake-piers.mjs --check
```

The check builds the full layout with the solver and compares its choices with the uncompressed JSON. It also replays the choices and compares each tile and support in order. If an intended edit changes the fit, rebuild the affected building and road profiles first. Then run these commands.

```sh
node cities/xian/geo/bake-piers.mjs
node cities/xian/geo/bake-piers.mjs --check
node --test test/regional/xian-piers.test.mjs
```

The browser and Node builds both load `geo/piers.gz`. The layout uses the solver if a caller omits the plan or its survey, version or layout key differs. The key covers the ordered ways, bridge profiles, elevated stops, obstacle coordinates in the collision bins and lengths of the choice lists. It rounds coordinates to 1/1024 metre. If a selected support fails a placement check, the solver takes over at that site.

The key cannot detect every change. For example, changes to the terrain sampler or clearance rules can leave all inputs to the key unchanged. Run the full check even if the key matches.

## Read the data archive

In the extracted folder, use the Python standard library to inspect the gzip JSON.

```sh
python3 - <<'PY'
import gzip
import json

with gzip.open("geo/piers.gz", "rt") as source:
    plan = json.load(source)
print(plan["version"], plan["survey"], plan["key"])
print(len(plan["posts"]), len(plan["frames"]))
PY
```

Version 1 uses the survey digest in `survey.json`. The key is a compatibility check for this layout. These lists follow the solver's traversal order.

* Each digit in `posts` represents a candidate on a road, footbridge or railway. Zero skips the site. Digits 1 through 7 select longitudinal shifts of 0, −2.82, 2.82, −6.08, 6.08, −8.13 and 8.13 metres, respectively.
* Each entry in `frames` represents a placement attempt on an elevated rapid transit route. A split alignment can require a second attempt for the return track. A null entry means there was no feasible position. Array entries use zero-based indices. The first value selects a longitudinal shift of 0, −2.7, 2.7, −5.2, 5.2, −8.1 or 8.1 metres.
* A two-value entry selects one column. The second index selects the centre or successive offsets of ±0.54 metres up to ±4.86 metres, positive side first. A three-value entry selects a portal. The last two indices give the negative and positive side distances. Each starts at 5.06 metres and increases in steps of 0.65 metres.

## 桥墩位置

`geo/piers.gz` 是压缩的 JSON 文件，记录按道路、轨道、地形及周边净空推算的桥墩偏移量索引。实际高度和碰撞范围在载入时计算。文件不含实测墩位。修改路网、站点、地形、建筑或其他障碍物后，在源码目录运行 `node cities/xian/geo/bake-piers.mjs --check`。如需更新，去掉 `--check` 后运行，再复查。
