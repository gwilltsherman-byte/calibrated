/* Shared vocabulary: muscles, equipment, movement types. Strict JSON inside, so tools/build_exercises.py can read it too. */
window.TAX = {
"muscles": {
 "uch": ["Upper chest", "chest", "f"], "mch": ["Mid and lower chest", "chest", "f"],
 "lat": ["Lats", "lat", "b"], "ubk": ["Upper back", "ubk", "b"], "utr": ["Upper traps", "utr", "b"], "lbk": ["Lower back", "lbk", "b"],
 "fde": ["Front delts", "fde", "f"], "sde": ["Side delts", "sde", "f"], "rde": ["Rear delts", "rde", "b"], "rot": ["Rotator cuff", "rot", "b"], "ser": ["Serratus", "ser", "f"],
 "bic": ["Biceps", "bic", "f"], "tri": ["Triceps", "tri", "b"], "for": ["Forearms", "for", "f"],
 "abs": ["Abs", "abs", "f"], "obl": ["Obliques", "obl", "f"], "hfl": ["Hip flexors", "hfl", "f"],
 "qua": ["Quads", "qua", "f"], "ham": ["Hamstrings", "ham", "b"], "glu": ["Glutes", "glu", "b"], "abd": ["Hip abductors", "abd", "b"], "add": ["Adductors", "add", "f"],
 "cal": ["Calves", "cal", "b"], "tib": ["Shins", "tib", "f"], "nec": ["Neck", "nec", "f"]
},
"groups": {
 "chest": ["Chest", ["uch", "mch"]], "lat": ["Lats", ["lat"]], "ubk": ["Upper back", ["ubk"]], "fde": ["Front delts", ["fde"]], "sde": ["Side delts", ["sde"]], "rde": ["Rear delts", ["rde"]],
 "bic": ["Biceps", ["bic"]], "tri": ["Triceps", ["tri"]], "qua": ["Quads", ["qua"]], "ham": ["Hamstrings", ["ham"]], "glu": ["Glutes", ["glu"]], "cal": ["Calves", ["cal"]], "abs": ["Abs", ["abs"]],
 "utr": ["Upper traps", ["utr"]], "lbk": ["Lower back", ["lbk"]], "for": ["Forearms", ["for"]], "obl": ["Obliques", ["obl"]], "add": ["Adductors", ["add"]], "abd": ["Hip abductors", ["abd"]],
 "hfl": ["Hip flexors", ["hfl"]], "rot": ["Rotator cuff", ["rot"]], "ser": ["Serratus", ["ser"]], "tib": ["Shins", ["tib"]], "nec": ["Neck", ["nec"]]
},
"tracked": ["chest", "lat", "ubk", "fde", "sde", "rde", "bic", "tri", "qua", "ham", "glu", "cal", "abs"],
"parts": {
 "chest": ["Chest", ["chest"]], "back": ["Back", ["lat", "ubk", "utr", "lbk"]], "shoulders": ["Shoulders", ["fde", "sde", "rde", "rot", "ser"]], "arms": ["Arms", ["bic", "tri", "for"]],
 "legs": ["Legs", ["qua", "ham", "glu", "cal", "add", "abd", "hfl", "tib"]], "core": ["Core", ["abs", "obl"]], "neck": ["Neck", ["nec"]]
},
"equip": {
 "bb": "Barbell", "db": "Dumbbell", "kb": "Kettlebell", "cb": "Cable", "mc": "Machine", "sm": "Smith machine", "bw": "Body weight", "bd": "Band", "ez": "EZ bar", "tb": "Trap bar", "lm": "Landmine",
 "rg": "Rings or straps", "pl": "Weight plate", "mb": "Medicine ball", "sb": "Sandbag", "sg": "Strongman", "cd": "Cardio machine", "fr": "Roller or ball", "ot": "Other"
},
"items": {
 "bb": ["Barbell and plates", "Free weights"], "db": ["Dumbbells", "Free weights"], "kb": ["Kettlebells", "Free weights"], "ez": ["EZ curl bar", "Free weights"], "pl": ["Loose weight plates", "Free weights"], "tb": ["Trap bar", "Free weights"], "lm": ["Landmine", "Free weights"],
 "bench": ["Flat bench", "Benches and racks"], "incline": ["Adjustable bench", "Benches and racks"], "decline": ["Decline bench", "Benches and racks"], "rack": ["Squat rack", "Benches and racks"], "pullup": ["Pull-up bar", "Benches and racks"], "dips": ["Dip bars", "Benches and racks"], "box": ["Box or step", "Benches and racks"], "preacher": ["Preacher bench", "Benches and racks"], "hyper": ["Back extension bench", "Benches and racks"], "ghd": ["Nordic or GHD bench", "Benches and racks"], "chair": ["Captain’s chair", "Benches and racks"], "sealbench": ["Seal row bench", "Benches and racks"],
 "cb": ["Cable station", "Cables and Smith"], "pulldown": ["Lat pulldown", "Cables and Smith"], "cablerow": ["Seated cable row", "Cables and Smith"], "sm": ["Smith machine", "Cables and Smith"],
 "mchest": ["Chest press", "Upper-body machines"], "mincline": ["Incline press", "Upper-body machines"], "mdecline": ["Decline press", "Upper-body machines"], "pecdeck": ["Pec deck", "Upper-body machines"], "mshoulder": ["Shoulder press", "Upper-body machines"], "mlateral": ["Lateral raise", "Upper-body machines"], "mrow": ["Row", "Upper-body machines"], "mtbar": ["T-bar row with pad", "Upper-body machines"], "mpulldown": ["Plate-loaded pulldown", "Upper-body machines"], "mpullover": ["Pullover", "Upper-body machines"], "assist": ["Assisted pull-up and dip", "Upper-body machines"], "mdip": ["Seated dip", "Upper-body machines"], "mcurl": ["Biceps curl", "Upper-body machines"], "mtri": ["Triceps extension", "Upper-body machines"], "mshrug": ["Shrug", "Upper-body machines"], "mneck": ["Neck", "Upper-body machines"],
 "legpress": ["Leg press", "Lower-body machines"], "hack": ["Hack squat", "Lower-body machines"], "pendulum": ["Pendulum squat", "Lower-body machines"], "vsquat": ["V-squat or lever squat", "Lower-body machines"], "beltsquat": ["Belt squat", "Lower-body machines"], "legext": ["Leg extension", "Lower-body machines"], "seatcurl": ["Seated leg curl", "Lower-body machines"], "legcurl": ["Lying leg curl", "Lower-body machines"], "standcurl": ["Standing leg curl", "Lower-body machines"], "kneelcurl": ["Kneeling leg curl", "Lower-body machines"], "mthrust": ["Hip thrust", "Lower-body machines"], "mkick": ["Glute kickback", "Lower-body machines"], "abductor": ["Hip abduction", "Lower-body machines"], "adductor": ["Hip adduction", "Lower-body machines"], "multihip": ["Standing multi-hip", "Lower-body machines"], "calfstand": ["Standing calf raise", "Lower-body machines"], "calfseat": ["Seated calf raise", "Lower-body machines"], "calfdonkey": ["Donkey calf raise", "Lower-body machines"], "mtib": ["Shin raise", "Lower-body machines"], "revhyper": ["Reverse hyper", "Lower-body machines"], "sissybench": ["Sissy squat bench", "Lower-body machines"],
 "mcrunch": ["Ab crunch", "Core machines"], "mtwist": ["Torso rotation", "Core machines"], "mback": ["Seated back extension", "Core machines"],
 "bd": ["Resistance bands", "Small kit"], "rg": ["Rings or suspension trainer", "Small kit"], "ball": ["Stability ball", "Small kit"], "bosu": ["Bosu", "Small kit"], "mb": ["Medicine ball", "Small kit"], "sl": ["Sliders", "Small kit"], "wheel": ["Ab wheel", "Small kit"], "abmat": ["Ab mat", "Small kit"], "straps": ["Hanging ab straps", "Small kit"], "vest": ["Weighted vest", "Small kit"], "ankle": ["Ankle weights", "Small kit"], "fr": ["Foam roller", "Small kit"], "lball": ["Massage ball", "Small kit"], "rope": ["Jump rope", "Small kit"], "stick": ["Stick or dowel", "Small kit"], "gripper": ["Hand gripper", "Small kit"], "roller": ["Wrist roller", "Small kit"], "fingerboard": ["Fingerboard", "Small kit"], "harness": ["Neck or sled harness", "Small kit"], "tibbar": ["Tibialis bar", "Small kit"], "hurdles": ["Low hurdles", "Small kit"], "ladder": ["Agility ladder", "Small kit"],
 "ssb": ["Safety squat bar", "Specialty bars"], "swiss": ["Swiss bar", "Specialty bars"], "cambered": ["Cambered or buffalo bar", "Specialty bars"], "axle": ["Axle", "Specialty bars"], "bamboo": ["Bamboo bar", "Specialty bars"], "chains": ["Chains", "Specialty bars"], "sling": ["Bench slingshot", "Specialty bars"], "vikhandle": ["Viking press handle", "Specialty bars"],
 "sled": ["Sled", "Strongman and turf"], "sb": ["Sandbag", "Strongman and turf"], "ropes": ["Battle ropes", "Strongman and turf"], "tyre": ["Tire", "Strongman and turf"], "hammer": ["Sledgehammer", "Strongman and turf"], "farmers": ["Farmer’s handles", "Strongman and turf"], "yoke": ["Yoke", "Strongman and turf"], "log": ["Log", "Strongman and turf"], "circusdb": ["Circus dumbbell", "Strongman and turf"], "stones": ["Stones", "Strongman and turf"], "keg": ["Keg", "Strongman and turf"], "frame": ["Strongman frame", "Strongman and turf"], "climbrope": ["Climbing rope", "Strongman and turf"],
 "treadmill": ["Treadmill", "Cardio"], "bike": ["Stationary bike", "Cardio"], "airbike": ["Air bike", "Cardio"], "rower": ["Rowing machine", "Cardio"], "skierg": ["Ski erg", "Cardio"], "elliptical": ["Elliptical", "Cardio"], "stairs": ["Stair climber", "Cardio"], "armbike": ["Arm bike", "Cardio"], "jacobs": ["Jacob’s ladder", "Cardio"], "climberm": ["Vertical climber", "Cardio"], "bag": ["Heavy bag", "Cardio"],
 "pool": ["Pool", "Sport and outdoors"], "bicycle": ["Bicycle", "Sport and outdoors"], "court": ["Court or pitch", "Sport and outdoors"], "wall": ["Climbing wall or dojo", "Sport and outdoors"], "skis": ["Skis", "Sport and outdoors"], "skates": ["Skates", "Sport and outdoors"]
},
"patterns": {
 "hpush": "Horizontal push", "vpush": "Vertical push", "hpull": "Horizontal pull", "vpull": "Vertical pull", "squat": "Squat", "lunge": "Single leg", "hinge": "Hinge", "kneeext": "Knee extension", "kneeflex": "Leg curl",
 "hip": "Hip isolation", "calf": "Calf and shin", "raise": "Shoulder raise", "scap": "Shoulder blade", "elbowflex": "Curl", "elbowext": "Triceps extension", "grip": "Grip and wrist", "core": "Core", "carry": "Carry",
 "power": "Power", "plyo": "Jump", "cond": "Conditioning", "mobility": "Mobility", "neck": "Neck"
},
"logs": {
 "wr": "Weight and reps", "bw": "Reps, plus any added weight", "as": "Reps with assistance", "r": "Reps", "t": "Time", "wt": "Weight and time", "wd": "Weight and distance", "dt": "Distance and time"
}
};
