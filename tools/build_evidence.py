#!/usr/bin/env python3
"""Evidence topics and head-to-head trials. Writes data/evidence.json and data/refs.json, and fails if a reference or exercise is missing."""
import csv, json, os, sys
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
CATS = [["volume", "Volume and frequency"], ["effort", "Load, effort and rest"], ["choice", "Exercise choice"], ["progress", "Progress over time"], ["warm", "Warming up and stretching"], ["fuel", "Food, sleep and supplements"], ["people", "Who you are, and staying healthy"]]
GRADES = {"strong": ["Strong", "Large analyses of many trials agree."], "moderate": ["Moderate", "Several trials or one good analysis point the same way."], "limited": ["Limited", "A few small trials, or a model that needs confirming."], "data": ["Descriptive", "A large set of real-world numbers, not an experiment."], "practice": ["Common practice", "What experienced people do. Not well tested."]}
T = []
def t(id, cat, g, q, a, n, app, lim, r): T.append(dict(id=id, cat=cat, g=g, q=q, a=a, n=n, app=app, lim=lim, r=r.split()))

t("sets", "volume", "strong", "How many sets does a muscle need each week?",
  "Around 10 to 18 hard sets a week suits most people with some training behind them. About 4 is enough to start growing. Every extra set adds a little less than the one before.",
  ["67 studies and 2,058 people in the largest analysis so far", "About 0.24% more muscle size for each extra weekly set, near the average volume", "5 to 10 weekly sets gave the most growth per set", "The 2026 American College of Sports Medicine position stand suggests at least 10"],
  "Every plan is built to a weekly set target for each muscle, and Progress shows your sets against it. What it says about each amount comes from this analysis.",
  "Four in five participants were men and the average age was 25. Few studies went past about 25 sets, so nobody knows much about very high volumes.",
  "pelland acsm26 bazvalle22 schoen19vol schoen17vol enes24")
t("counting", "volume", "moderate", "What counts as a set for a muscle?",
  "A set counts in full for the muscles doing most of the work and as half for the muscles helping.",
  ["Counting helpers as half a set matched the results better than counting them fully or not at all", "Dumbbell rows grew elbow flexors by 5.2%, curls by 11.1%, in a trial of 10 men"],
  "A bench press adds 1 set to your chest and 0.5 to your triceps and front delts. You can change the half in Settings, and the muscles on any exercise’s own page.",
  "The authors call one half a working assumption. Our tags follow their table and extend it to exercises they did not list, so treat them as informed judgment.",
  "pelland mannarino21 brandao20")
t("session-cap", "volume", "limited", "Can you do too much for one muscle in one workout?",
  "Probably. Past about 11 sets for a muscle in one workout, extra growth gets too small to detect. Put the rest on another day.",
  ["About 11 counted sets per muscle per workout for size", "About 2 direct sets per workout for strength"],
  "The planner spreads a muscle over more days before it goes past 11 sets, and the editor warns you when a day does.",
  "This comes from a statistical model. Its authors ask readers to interpret it with caution.",
  "remmert_session")
t("frequency", "volume", "strong", "How often should you train each muscle?",
  "For size, the weekly total matters and the number of days barely does. For strength, practicing a lift on more days helps a little.",
  ["25 studies found similar growth at any frequency once weekly sets matched", "Strength gains rose with frequency from one to four days, but not when weekly volume was equal"],
  "Plans of three or more days train most muscles at least twice a week, mainly because that keeps workouts short. Strength plans of three or more days repeat the squat and bench press.",
  "Most studies compared one, two or three days a week. Higher frequencies are less tested.",
  "schoen19freq grgic18freq pelland")
t("split", "volume", "moderate", "Full body or a split?",
  "Both work equally well when the weekly sets match. Pick the one that fits your week.",
  ["A 2024 meta-analysis found no meaningful difference in strength or size"],
  "You choose the number of days and the planner suggests a layout. Your history stays when you switch.",
  "Individual studies are small and mostly last 8 to 12 weeks.",
  "ramos24split")
t("minimum", "volume", "moderate", "What is the least that still works?",
  "One hard set per exercise, twice a week, still builds muscle and strength, even in people who already lift.",
  ["42 trained people did one set of nine exercises twice a week for 8 weeks and still gained size and strength", "One set of 6 to 12 reps, one to three times a week, raised one-rep maxes in trained men", "A 2021 review suggests at least 4 weekly sets per muscle when time is short"],
  "The Minimum volume level aims for about 5 weekly sets per muscle, which fits in two short workouts.",
  "You will grow more slowly than with more sets. The point is that a busy month does not have to be a wasted one.",
  "hermann25 androulakis20 iversen21 nuzzo24min")
t("load", "effort", "strong", "Do you have to lift heavy to build muscle?",
  "No. Any weight you can lift roughly 5 to 30 times builds similar muscle if the set is hard. To get stronger at a lift, go heavy at least some of the time.",
  ["Two network analyses: 178 studies for strength, 119 for size", "Loads above 80% of your max ranked best for strength", "All loads were similar for size", "At 20% of max, quad growth was less than half that of heavier loads"],
  "Muscle plans use 6 to 15 reps because those sets are quick and the effort is easy to judge. Strength plans use sets of 3 to 5 on the main lifts, which works out at 80% of your max or more.",
  "Very light sets have to be taken close to failure to work, which is unpleasant.",
  "currier23 schoen17load lopez21 lasevicius18 schoen21reps acsm26")
t("failure", "effort", "strong", "Should you train to failure?",
  "Get close, but you do not have to get there. Stopping with one or two reps left builds about as much muscle with less fatigue, and strength does not depend on it.",
  ["Growth improves as sets end closer to failure, while strength gains stay similar", "Going all the way added only a trivial amount of size (effect size 0.12 to 0.19)", "20 studies and 556 people: stopping short was slightly better for strength and no different for size"],
  "Plans aim for RIR 2, two reps left, on squats, hinges and heavy sets, and RIR 1 on most other exercises. Beginners get RIR 2 throughout. You can change it for every exercise.",
  "Studies define failure in different ways, and most sets were judged by the lifter.",
  "robinson24 refalo23 refalo24 grgic22fail wu26fail pang26")
t("rir", "effort", "moderate", "Can you trust your own guess of reps in reserve (RIR)?",
  "Mostly. People tend to have about one more rep than they think, and guess better close to failure and in sets of 12 or fewer.",
  ["On average people under-predict by about one rep", "Accuracy improved over 8 weeks of practice, more on bench press than squat"],
  "You enter RIR next to weight and reps, and the app uses it to choose your next weight. Max estimates from long sets are marked as rough.",
  "Beginners are less accurate. If you are unsure, take a safe exercise to failure now and then to check yourself.",
  "halperin22 hermann25 zourdos16 helms16")
t("rest", "effort", "moderate", "How long should you rest between sets?",
  "More than a minute for size. Two minutes or more for heavy strength work. Past about 90 seconds the extra benefit for size is hard to find.",
  ["A small benefit for resting over 60 seconds", "No clear difference beyond 90 seconds", "A fixed 2-minute rest gave the same gains as resting by feel, in 56 minutes instead of 79"],
  "The timer starts at 90 seconds for small exercises, 2 minutes for big ones and 3 minutes for sets of 5 or fewer. Every exercise can have its own.",
  "If your reps drop sharply from set to set, rest longer whatever the average says.",
  "singer24 grgic18rest schoen16rest mohan26")
t("tempo", "effort", "moderate", "How fast should you move the weight?",
  "Control it down, lift it with intent. Anywhere from about 2 to 8 seconds per rep builds similar muscle. Reps of 10 seconds or more are probably worse.",
  ["Similar growth from half a second to 8 seconds per rep", "Two reviews advise against reps of 10 seconds or longer"],
  "No tempo is prescribed. Slow versions are in the library for when you have little weight to work with.",
  "Few studies controlled the lifting and lowering speeds separately.",
  "schoen15tempo androulakis24tech bernardez22")
t("range", "effort", "moderate", "Full range of motion or partial reps?",
  "Use the longest range you can control. Partials in the stretched half do about as well as full reps. Partials in the easy top half do not.",
  ["Full range beat partial range for lower-body size (effect size 0.88) and strength (0.56)", "30 trained people: stretched partials and full reps grew arms equally", "Training at longer or shorter muscle lengths made only a trivial difference to overall size"],
  "Exercises are tagged by how much they load the stretch, and the instructions ask for full range by default.",
  "Regional growth can differ even when total size does not. Most trials last 8 to 12 weeks.",
  "pallares21 kassiano23rom wolf25 varovic25 havers25")
t("focus", "effort", "limited", "Does thinking about the muscle help?",
  "Maybe, on small arm exercises. One trial found more biceps growth and no difference for quads.",
  ["30 untrained men: elbow flexors grew 12.4% with an internal focus and 6.9% with an external one"],
  "Cues in the library point to what you should feel only where that is useful.",
  "One small study in beginners. For heavy or fast lifts, think about moving the weight.",
  "schoen18focus")
t("supersets", "effort", "moderate", "Can you pair exercises to save time?",
  "Yes. Supersets give similar results in less time. Pair opposing or unrelated muscles so one rests while the other works.",
  ["19 studies and 313 people: same reps and volume in clearly shorter workouts", "They feel harder, and lactate is higher"],
  "Drag two exercises together in the editor, or turn on pairing in the plan builder. The timer handles the switch.",
  "Pairing two exercises for the same muscle cuts your reps.",
  "zhang25super mang25 iversen21")
t("dropsets", "effort", "moderate", "Are drop sets worth it?",
  "They build the same muscle as normal sets in a half to a third of the time.",
  ["Six studies and 142 people found no difference in growth"],
  "Mark any set as a drop set. It counts as one set toward your weekly total.",
  "Mostly tested on single-joint exercises in young adults.",
  "sodal23 iversen21")
t("bfr", "effort", "moderate", "What about blood flow restriction?",
  "Light weights with a cuff build about as much muscle as heavy ones, but less strength. It is a tool for sore joints, not an upgrade.",
  ["The 2026 position stand found no consistent advantage over normal training"],
  "The app does not prescribe it. If you use it, log it as normal sets and add a note.",
  "Cuff pressure matters for safety. Get guidance first if you have any heart, clotting or blood pressure problem.",
  "lixandrao18 acsm26")
t("order", "choice", "moderate", "Does exercise order matter?",
  "For strength, yes: you gain most on what you do first. For size, it makes no clear difference.",
  ["11 studies compared starting with big or small exercises"],
  "Lifts you want to get strong on go first. The other big lifts follow, then small muscles, then calves and core.",
  "If a muscle is your priority, doing it early still makes sense because you will be fresher.",
  "nunes21order acsm26")
t("equipment", "choice", "strong", "Free weights or machines?",
  "They build the same muscle. Strength is specific, so you get best at whatever you train with.",
  ["13 studies and 1,016 people: no difference in size", "38 trained men gained the same from matched free-weight and machine plans", "Elastic bands matched weights for strength across 8 studies", "Push-ups matched a light bench press for growth in 18 men"],
  "The planner mixes both and only uses equipment you say you have. Swap anything you dislike.",
  "Not every pair of exercises has been compared.",
  "haugen23 hernandez23 amanuma25 lopes19 kikuchi17 acsm26")
t("isolation", "choice", "moderate", "Do you need isolation exercises?",
  "For some muscles, yes. Presses, rows and squats leave gaps that single-joint exercises fill.",
  ["Squats did not grow the hamstrings or the rectus femoris in a 10-week trial", "Leg extensions grew the rectus femoris by 13.2%, leg presses by 1.1%", "Bench presses favored the outer triceps head, lying extensions the long head"],
  "Once the big lifts are in, plans spend the remaining time on leg curls, leg extensions, lateral raises, curls and triceps work, whichever muscle is furthest from its target.",
  "If time is short, big lifts first is still the better deal.",
  "kubo19 kinoshita26 kassiano26sq brandao20 mannarino21")
t("variety", "choice", "limited", "How often should you change exercises?",
  "Keep your main lifts long enough to progress on them, and use a few different exercises for each muscle. Swapping at random works against you.",
  ["8 studies and 241 young men", "Planned variety may help different parts of a muscle grow"],
  "Plans keep the same exercises until you change them, with a different second exercise for the same muscle across the week.",
  "Only young men were studied, over short periods.",
  "kassiano22vary")
t("one-side", "choice", "limited", "One leg at a time, or both?",
  "You get better at the version you practice. Mix both unless you have a reason not to.",
  ["14 studies and 392 people: two-legged training was slightly better for two-legged strength, one-legged training clearly better for one-legged jumping"],
  "One-sided exercises are logged per side and count as one set, not two.",
  "Participants were 16 to 26 years old. Size was not the main outcome.",
  "liao22")
t("progression", "progress", "moderate", "Add weight or add reps?",
  "Either. Both built the same size and strength over 8 to 10 weeks.",
  ["43 trained people for 8 weeks, and 39 untrained people for 10 weeks", "Adjusting loads by feel worked about as well as fixed percentages"],
  "You add reps until every set reaches the top of your range, then the app raises the weight by the smallest step your gym allows.",
  "What matters is that sets stay hard as you get stronger.",
  "plotkin22 chaves24 hickmott22")
t("one-rep-max", "progress", "strong", "How accurate is an estimated one-rep max?",
  "Good from sets of 10 or fewer, rough beyond that. People differ a lot in how many reps they get at the same percentage.",
  ["269 studies, 7,289 people and 952 repetition tests", "At 80% of max people average about 10 reps, give or take 2.5", "Exercise matters: about 9 reps on bench press and 13 on leg press at 80%", "Sex, age and training experience made little difference"],
  "Your estimate is read from this study’s tables, with separate curves for bench press and leg press, and shown with a likely range. You can switch to Epley, Brzycki or others.",
  "It is an estimate for spotting trends. It does not replace a careful single if you compete.",
  "nuzzo24 reynolds06")
t("periodization", "progress", "moderate", "Do you need to periodize?",
  "For maximal strength, varying heavy and lighter work helps a little. For size it makes no clear difference.",
  ["35 studies: a small strength benefit (effect size 0.31)", "No significant difference in muscle growth"],
  "Strength plans pair a heavy day of 3 to 5 reps with a lighter day of 6 to 8 for the main lifts. Muscle plans keep it simple.",
  "The 2026 position stand did not find periodization consistently important.",
  "moesgaard22 acsm26")
t("deload", "progress", "limited", "Do you need deload weeks?",
  "Not on a fixed schedule. A week off half way through a 9-week plan changed nothing for size and slightly slowed strength.",
  ["39 trained people: same leg growth with or without the week off", "19 beginners: two lighter weeks out of eight cost nothing", "Lifters who use deloads take about 6 days every 5 to 6 weeks"],
  "The app suggests an easier week only when several lifts drop at once. You can also start one yourself under Plan.",
  "Nobody has tested deloads over many months, or in very strong lifters.",
  "coleman24 pancar26 rogerson24 bell23")
t("breaks", "progress", "moderate", "What happens if you stop for a while?",
  "Less than you fear, and it comes back quickly. Keeping even one hard workout a week holds on to most of it.",
  ["A 10-week break in the middle left people equal to those who never stopped", "One workout a week with one set per exercise kept strength and size for up to 32 weeks in younger adults", "Older adults needed two workouts and 2 to 3 sets"],
  "After three weeks away the app starts you about 10% lighter and lets you climb back.",
  "The 10% is common practice, not a tested number. Keep the weight on the bar when you cut volume.",
  "halonen24 bickel11 spiering21")
t("tracking", "progress", "moderate", "Does keeping a log help?",
  "Yes. Checking your progress makes you more likely to reach a goal, and writing it down helps more.",
  ["138 studies and 19,951 people", "Average effect on reaching goals: 0.40"],
  "Logging a set takes one tap when you hit the target.",
  "Most of those studies were about health goals in general, not lifting.",
  "harkin16")
t("time-of-day", "progress", "moderate", "Is there a best time of day to train?",
  "No. Morning and evening training build the same strength and size.",
  ["You are usually a bit stronger in the evening, and training regularly in the morning removes most of that gap"],
  "Plan around your life. The app never suggests a time.",
  "If you compete, train at the time of day you will compete.",
  "grgic19time")
t("warm-up", "warm", "moderate", "How much warm-up do you need?",
  "A few easier sets of the lift itself. Heavy work needs more of them, sets of about 10 reps need very little.",
  ["Warming up improved 79% of the performance measures in 32 studies", "Before sets of 10, one or two warm-up sets made little difference to performance", "One trial got more reps after warming up at 80% of the working weight than at 40% or 60%"],
  "The warm-up button adds four short sets before heavy sets of 5 or fewer, two before other big lifts and one before small exercises. They never count toward volume.",
  "These studies measured performance. Whether warm-ups prevent lifting injuries is not well tested.",
  "fradkin10 enes26warm viveiros24")
t("stretching", "warm", "strong", "Should you stretch?",
  "Not needed before lifting, and long static holds right before heavy work cost you a little strength. Lifting through a full range improves flexibility about as much as stretching does.",
  ["83 studies: a small strength loss after static stretching, larger when each muscle is held for 60 seconds or more", "Strength training improved range of motion clearly (effect size 0.73)", "11 studies found no difference between lifting and stretching for range of motion"],
  "Stretches and mobility drills are in the library for after training or rest days. The warm-up button uses lighter sets of the lift itself.",
  "Body-weight-only training did not improve range of motion in the same analysis.",
  "warneke24 behm16 afonso21 alizadeh23")
t("protein", "fuel", "strong", "How much protein do you need?",
  "About 1.6 grams per kilogram of body weight a day covers most people. Going up to 2.2 is a reasonable margin. When you eat it matters little.",
  ["49 studies and 1,863 people: no further gain in lean mass beyond about 1.6 g/kg a day", "105 trials: most of the benefit arrives below 1.3 g/kg", "Timing around the workout made no difference once total protein was equal", "33 studies: more protein protected lean mass during weight loss"],
  "The protein calculator under Progress uses 1.6 to 2.2 g/kg and your logged weight.",
  "If you have kidney disease, ask your doctor first.",
  "morton18 tagawa20 nunes22protein schoen13timing trommelen23 belfield26")
t("calories", "fuel", "moderate", "Do you need to bulk?",
  "A small surplus is enough. Eating far more mostly adds fat. In a deficit you can still gain strength, but growth slows.",
  ["A deficit near 500 kcal a day was enough to prevent lean mass gains on average", "Athletes who lifted while losing 0.7% of body weight a week gained lean mass; those losing 1% a week did not", "Larger surpluses mainly added fat in trained lifters"],
  "Your weight trend is shown as a weekly percentage, so you can see whether you are inside these ranges.",
  "This is general information, not a diet plan. Talk to a professional if you have or had an eating disorder.",
  "murphy22 helms23 garthe11")
t("creatine", "fuel", "strong", "Does creatine work?",
  "Yes, a little. It adds some strength and lean mass on top of training, and has a long safety record.",
  ["69 studies and 1,937 people: about 1.4 kg more on bench press and 5.6 kg more on squat than a placebo", "The direct effect on muscle size is very small", "3 to 5 g a day is the usual dose"],
  "Nothing in the app depends on it.",
  "Part of the early weight gain is water. Ask a doctor first if you have kidney disease or take medication.",
  "kazemin25 wang24creatine wangH26creat burke23creatine kreider17")
t("caffeine", "fuel", "strong", "Does caffeine help your lifts?",
  "Somewhat. It gives small to moderate improvements in strength and endurance for many people.",
  ["3 to 6 mg per kilogram of body weight, about an hour before", "As little as 2 mg/kg may work", "9 mg/kg brings side effects and no extra benefit"],
  "Nothing in the app depends on it.",
  "Late caffeine costs sleep, which matters more.",
  "guest21")
t("sleep", "fuel", "moderate", "How much does poor sleep hurt?",
  "One bad night costs a little. Several in a row cost more, mainly on big lifts.",
  ["69 papers: performance fell by about 7.6% on average after sleep loss", "Several short nights in a row reduced force on compound lifts, not on small ones", "13 people: a night without sleep lowered muscle protein building by 18%"],
  "You can note your sleep when you start a workout. After a bad night the app aims for the low end of your rep range.",
  "Studies use harsh sleep loss. Normal bad nights are likely to matter less.",
  "craven22 knowles18 lamon21 easow25")
t("cold", "fuel", "moderate", "Do cold plunges slow your gains?",
  "Regular cold water right after lifting seems to blunt strength gains a little. Save it for other days.",
  ["Strength gains were smaller with regular cold water immersion after training (effect size −0.23)", "The effect was clearer when only the trained limbs were cooled"],
  "Nothing in the app depends on it.",
  "Results for whole-body immersion alone were not clear.",
  "grgic23cold yu26cold")
t("women", "people", "strong", "Should women train differently?",
  "No. Relative gains in size are the same, and the menstrual cycle has not been shown to change how you respond.",
  ["29 studies: relative muscle growth differed by only 0.7% between the sexes", "A 2023 review found no good evidence for planning training around cycle phases"],
  "Plans do not ask for your sex. Use RIR to adjust on days you feel worse.",
  "Women are still under-represented in this research. Pregnancy needs its own advice from a clinician.",
  "refalo25sex roberts20 colenso23")
t("older", "people", "strong", "Does it still work after 60?",
  "Yes. Strength training improves strength, muscle and daily function at any age, and a small dose is enough to begin.",
  ["Low weekly volumes were enough to improve function and leg size in people over 60", "Higher volumes helped more for leg strength", "Older adults need a bit more work to keep what they gain"],
  "Choose General health and two days in the plan builder for full-body workouts with stable exercises.",
  "Check with a doctor first if you have a heart condition, recent surgery or falls.",
  "fragala19 borde15 radaelli25 bickel11")
t("cardio", "people", "strong", "Does cardio kill your gains?",
  "No. Doing both does not reduce muscle size or maximal strength for most people. Explosive strength suffers a little, mostly when both are in one workout.",
  ["43 studies: no loss of size or maximal strength", "A small loss of explosive strength (effect size −0.28)", "59 studies: slightly smaller lower-body strength gains in men, not in women"],
  "Log cardio next to your lifting. If jumps or sprints matter to you, keep it a few hours apart.",
  "Very high running volumes are less studied.",
  "schumann22 huiberts24")
t("health", "people", "moderate", "How much lifting is good for your health?",
  "Two days a week meets the guidelines. The lowest risk of early death was at about 30 to 60 minutes a week.",
  ["16 long-term studies: 10 to 17% lower risk of death, heart disease, cancer and diabetes", "The World Health Organization recommends 150 to 300 minutes of moderate activity as well"],
  "Progress counts the weeks in which you trained on two days or more.",
  "These are observational studies. People who lift also differ in other ways.",
  "momma22 bull20")
t("injury", "people", "moderate", "How risky is lifting?",
  "Low compared with most sports. Bodybuilding-style training is the safest of the lifting sports, strongman the riskiest.",
  ["About 0.2 to 1 injury per 1,000 hours of bodybuilding, 1 to 4.4 in powerlifting, 2.4 to 3.3 in weightlifting, 4.5 to 6.1 in strongman", "Strength training cut sports injuries to less than a third in one large analysis", "Nordic curls: one analysis halved hamstring injuries, a stricter re-check was inconclusive"],
  "From one workout to the next, weight goes up by the smallest step your gym allows. You can hide any exercise that bothers you.",
  "Pain that is sharp, spreading or getting worse needs a clinician, not an app.",
  "keogh17 aasa17 lauersen14 vandyk19 impell21 quintana25")
t("standards", "people", "data", "How strong is strong?",
  "It depends on your size, sex and age. The best public data comes from drug-tested powerlifting.",
  ["809,986 competition entries", "The top 10% of men aged 18 to 35 squat 2.83, bench 1.95 and deadlift 3.25 times their body weight", "The top 10% of women squat 2.26, bench 1.35 and deadlift 2.66 times theirs"],
  "Progress shows your best squat, bench and deadlift as a multiple of body weight, next to these numbers if you want them.",
  "Competitors are far stronger than the average gym-goer, so this is a ceiling to look up at and not a test to pass.",
  "vandenhoek24")

X = []
def x(id, ex, title, who, m, bars, take, r, lim=""): X.append(dict(id=id, ex=ex.split(), title=title, who=who, m=m, bars=bars, take=take, r=r.split(), lim=lim))
x("leg-curl", "seated-leg-curl lying-leg-curl single-leg-seated-leg-curl single-leg-lying-leg-curl", "Seated or lying leg curl", "20 adults, one leg each way, 12 weeks", "Hamstring growth", [["Seated", 14], ["Lying", 9]], "Seated grew more, probably because your hips are bent and the hamstrings are longer.", "maeo21")
x("overhead-triceps", "overhead-rope-extension overhead-bar-extension single-arm-overhead-cable-extension rope-pushdown bar-pushdown single-arm-pushdown", "Triceps extension overhead or arms down", "21 adults, one arm each way, 12 weeks", "Triceps growth", [["Overhead", 19.9], ["Arms down", 13.9]], "Overhead grew every head more, the long head most of all (28.5% against 19.6%).", "maeo23")
x("calf-position", "standing-calf-raise-machine seated-calf-raise-machine single-leg-dumbbell-calf-raise seated-dumbbell-calf-raise smith-machine-calf-raise leg-press-calf-raise", "Standing or seated calf raise", "14 adults, one leg each way, 12 weeks", "Outer gastrocnemius growth", [["Standing", 12.4], ["Seated", 1.7]], "Straight knees win for the calf muscle you can see. The soleus grew about the same either way.", "kinoshita23")
x("calf-range", "lengthened-partial-calf-raise standing-calf-raise-machine leg-press-calf-raise single-leg-calf-raise bodyweight-calf-raise", "Which half of the calf raise", "42 young women, 8 weeks", "Inner gastrocnemius growth", [["Stretched half", 15.2], ["Full range", 6.7], ["Top half", 3.4]], "Spend your effort at the bottom of the movement.", "kassiano23calf goli26", "Going past failure with stretched partials did not help once total work was equal in a later trial of 16 men.")
x("squat-depth", "barbell-back-squat half-squat quarter-squat smith-machine-squat box-squat goblet-squat", "Full or half squat", "17 men, 10 weeks", "Glute growth", [["Full", 6.7], ["Half", 2.2]], "Depth mattered for glutes and adductors. Quads grew the same (4.9% and 4.6%), and hamstrings did not grow with either.", "kubo19")
x("thrust-squat", "barbell-hip-thrust barbell-back-squat machine-hip-thrust smith-machine-hip-thrust", "Hip thrust or squat for glutes", "34 beginners, 9 weeks", "", [], "Glutes grew about the same. Squats also grew the quads and adductors, so they give you more for the same sets.", "plotkin23glute plotkin26corr", "The authors published a correction to this paper in 2026.")
x("squat-extension", "smith-machine-squat barbell-back-squat leg-extension", "Squat or leg extension", "63 women, 8 weeks", "Rectus femoris growth, upper site", [["Leg extension", 11.4], ["Smith squat", 2.0]], "Do both. Leg extensions grew the rectus femoris, squats grew the outer quad near the knee more (18.2% against 11.2%).", "kassiano26sq")
x("press-extension", "45-degree-leg-press horizontal-leg-press single-leg-press leg-extension single-leg-extension", "Leg press or leg extension", "17 adults, one leg each way, 12 weeks", "Rectus femoris growth", [["Leg extension", 13.2], ["Leg press", 1.1]], "The rest of the quads grew the same. The press also grew the glutes (15.4%) and adductor magnus (6.2%).", "kinoshita26")
x("extension-lean", "leg-extension reclined-leg-extension", "Leg extension upright or reclined", "22 men, one leg each way, 10 weeks", "", [], "Leaning back grew the rectus femoris more. The outer quad did not care.", "larsen25legext")
x("extension-range", "leg-extension lengthened-partial-leg-extension", "Which half of the leg extension", "45 women, 12 weeks", "", [], "Training only the bottom half, where the quads are stretched, gave the best growth at several sites.", "pedrosa22")
x("press-depth", "45-degree-leg-press horizontal-leg-press", "How deep on the leg press", "23 trained people, one leg each way, 8 weeks", "", [], "Stopping at about 100 degrees of knee bend grew the quads as much as going as deep as possible.", "larsen25lp", "Glutes were not measured, and depth did matter for them in the squat trial.")
x("bench-fly", "dumbbell-bench-press dumbbell-fly", "Dumbbell bench press or fly", "26 trained men, 10 weeks", "", [], "Chest growth was the same at every site measured. Pick the one your shoulders prefer.", "dellavanzi26")
x("incline-flat", "incline-barbell-bench-press barbell-bench-press low-incline-barbell-bench-press incline-dumbbell-press incline-smith-machine-press", "Incline or flat bench press", "47 untrained men, 8 weeks", "", [], "Incline grew the uppermost part of the chest about 0.6 cm more. The other sites and strength were the same.", "chaves20", "They trained once a week.")
x("lateral-raise", "dumbbell-lateral-raise cable-lateral-raise crossover-cable-lateral-raise behind-the-back-cable-lateral-raise", "Dumbbell or cable lateral raise", "24 trained people, one arm each way, 8 weeks", "", [], "Side delts grew the same (3.3 to 4.6%).", "larsen25lateral")
x("incline-preacher", "incline-dumbbell-curl ez-bar-preacher-curl dumbbell-preacher-curl machine-preacher-curl", "Incline or preacher curl", "21 beginners, one arm each way, 12 weeks", "Biceps growth", [["Incline", 22.1], ["Preacher", 18.9]], "Incline did slightly more for the biceps, preacher for the brachialis underneath (21.1% against 17.1%). Overall the same.", "kobayashi26")
x("preacher-bayesian", "bayesian-cable-curl cable-preacher-curl two-arm-bayesian-curl", "Bayesian or preacher cable curl", "15 men, one arm each way, 10 weeks", "", [], "Both grew the arms equally. A second trial of 24 men found the same when only the shoulder angle changed.", "attarieh25 larsen26curl")
x("curl-row", "one-arm-dumbbell-row dumbbell-curl barbell-curl ez-bar-curl", "Do rows replace curls", "10 untrained men, one arm each way, 8 weeks", "Elbow flexor growth", [["Curl", 11.1], ["Dumbbell row", 5.2]], "Rows gave about half the arm growth, which is why they count as half a set for biceps.", "mannarino21")
x("bench-triceps", "barbell-bench-press ez-bar-skull-crusher barbell-skull-crusher close-grip-bench-press", "Does benching cover your triceps", "43 young men, 10 weeks", "", [], "Only partly. Benching favored the outer head, lying extensions the long head. Doing both covered everything.", "brandao20")
x("nordic-sldl", "nordic-curl eccentric-nordic-curl band-assisted-nordic-curl stiff-leg-deadlift", "Nordic curl or stiff-leg deadlift", "36 beginners, 9 weeks", "Hamstring growth", [["Nordic", 11.4], ["Stiff-leg", 7.0]], "The difference was not significant, but they hit different parts: the Nordic the semitendinosus, the deadlift the semimembranosus.", "morin25")
x("pushup-bench", "push-up barbell-bench-press knee-push-up", "Push-ups or a light bench press", "18 men, 8 weeks", "", [], "Chest and triceps grew the same when the push-up matched 40% of bench max.", "kikuchi17")
x("adductor-force", "copenhagen-plank short-lever-copenhagen-plank copenhagen-raise barbell-back-squat sumo-deadlift", "Which exercise loads the adductors most", "15 people, lab measurements", "", [], "The Copenhagen produced the highest forces in most adductors. Deadlifts and squats came close for the largest one, the adductor magnus.", "collings26", "Forces in one session, not growth over time.")
x("partials-pulldown", "lat-pulldown lengthened-partial-lat-pulldown", "Full or stretched-half pulldowns", "30 trained people, 8 weeks", "", [], "Arm size and 10-rep strength rose equally. Back size was not measured.", "wolf25")

refs = json.load(open(ROOT + '/tools/refs_all.json', encoding='utf8'))
ids = {r['id']: r['name'] for r in csv.DictReader(open(ROOT + '/data/exercises.csv', encoding='utf8'))}
bad = [f'topic {k["id"]}: no reference {r}' for k in T for r in k['r'] if r not in refs] + [f'trial {k["id"]}: no reference {r}' for k in X for r in k['r'] if r not in refs] + [f'trial {k["id"]}: no exercise {e}' for k in X for e in k['ex'] if e not in ids] + [f'topic {k["id"]}: bad category or grade' for k in T if k['cat'] not in dict(CATS) or k['g'] not in GRADES]
if len({k['id'] for k in T}) != len(T): bad.append('duplicate topic id')
if bad: print('\n'.join(bad)); sys.exit(1)
used = sorted({r for k in T + X for r in k['r']})
json.dump({'cats': CATS, 'grades': GRADES, 'topics': T, 'trials': X}, open(ROOT + '/data/evidence.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0)
json.dump({k: refs[k] for k in used}, open(ROOT + '/data/refs.json', 'w', encoding='utf8'), ensure_ascii=False, indent=0)
print(len(T), 'topics,', len(X), 'head-to-head trials,', len(used), 'references used')
