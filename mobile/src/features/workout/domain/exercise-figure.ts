/**
 * The animated figure of "Ver cómo se hace" (prototype `ExerciseDemo`,
 * docs/design/appfitnessrd-prototipo.html). Each movement has two poses in a
 * 120×100 box; the figure eases a→b→a with a cosine over 2.4 s. The bike pedals
 * on a circle instead. Pose tables are copied verbatim from the prototype.
 */
export type Point = readonly [number, number];
type BodyJoint = 'h' | 's' | 'p' | 'e1' | 'w1' | 'e2' | 'w2' | 'k1' | 'f1' | 'k2' | 'f2';
/** `m`: mid-back, so the spine can arch (cat-cow). Straight unless a pose sets it. */
export type Joint = BodyJoint | 'm';
export type Pose = Readonly<Record<Joint, Point>>;
/** A key pose as authored: `m` defaults to halfway between shoulder and hip. */
type KeyPose = Readonly<Record<BodyJoint, Point>> & { readonly m?: Point };
export type FigureProp =
  | 'bench'
  | 'seat'
  | 'box'
  | 'bike'
  | 'bars'
  | 'rowSeat'
  | 'lowBox'
  | 'legPress'
  // exercise-catalog@0.4.0
  | 'wall'
  | 'table'
  | 'door';

export type FigureMotion =
  | 'squat'
  | 'lunge'
  | 'hinge'
  | 'bridge'
  | 'calf'
  | 'abduct'
  | 'overhead'
  | 'bench'
  | 'pushup'
  | 'row'
  | 'pulldown'
  | 'plank'
  | 'birddog'
  | 'deadbug'
  | 'rotation'
  | 'walk'
  | 'bike'
  // v10 Block C, item 11: one figure for every library exercise.
  | 'standPress'
  | 'dip'
  | 'skullCrusher'
  | 'carry'
  | 'seatedRow'
  | 'boxJump'
  | 'run'
  | 'floorPushup'
  | 'snowAngel'
  | 'floorPress'
  | 'machinePress'
  | 'seatedPulldown'
  | 'legPress'
  | 'catCow'
  // exercise-catalog@0.4.0: the new exercises whose movement no figure showed.
  | 'sidePlank'
  | 'mountainClimber'
  | 'hollowHold'
  | 'bicycleCrunch'
  | 'pallof'
  | 'superman'
  | 'tableRow'
  | 'towelRow'
  | 'reverseFly'
  | 'singleLegRdl'
  | 'swing'
  | 'stepUp'
  | 'wallSit'
  | 'pike'
  | 'jumpingJack'
  | 'jumpRope';

interface PoseMotion {
  prop?: FigureProp;
  /** Weights drawn in both hands (farmer's carry). */
  load?: boolean;
  a: KeyPose;
  b: KeyPose;
}

/** One full a→b→a cycle; the bike turns twice per cycle (1.2 s a turn). */
export const FIGURE_CYCLE_MS = 2400;
/** The prototype's first frame (t = 0.6 s), shown still under reduced motion. */
export const FIGURE_STILL_PHASE = 0.25;

const STAND: KeyPose = {
  h: [60, 14],
  s: [60, 27],
  p: [60, 54],
  e1: [62, 41],
  w1: [63, 54],
  e2: [58, 41],
  w2: [57, 54],
  k1: [62, 73],
  f1: [62, 92],
  k2: [58, 73],
  f2: [58, 92],
};

// prettier-ignore
const POSE_MOTIONS: Readonly<Record<Exclude<FigureMotion, 'bike'>, PoseMotion>> = {
  squat: { a: { ...STAND, e1: [68, 34], w1: [66, 28], e2: [66, 34], w2: [64, 28] }, b: { h: [66, 38], s: [64, 49], p: [48, 68], e1: [72, 54], w1: [71, 47], e2: [70, 54], w2: [69, 47], k1: [70, 72], f1: [62, 92], k2: [68, 73], f2: [58, 92] } },
  lunge: { a: STAND, b: { h: [58, 30], s: [58, 43], p: [58, 68], e1: [60, 56], w1: [61, 68], e2: [56, 56], w2: [55, 68], k1: [76, 70], f1: [78, 92], k2: [52, 88], f2: [38, 92] } },
  hinge: { a: STAND, b: { h: [86, 36], s: [78, 38], p: [54, 54], e1: [78, 52], w1: [78, 66], e2: [76, 52], w2: [76, 66], k1: [62, 73], f1: [60, 92], k2: [58, 73], f2: [56, 92] } },
  bridge: { a: { h: [18, 84], s: [28, 84], p: [54, 86], e1: [36, 89], w1: [46, 90], e2: [35, 89], w2: [45, 90], k1: [72, 68], f1: [80, 91], k2: [70, 68], f2: [78, 91] }, b: { h: [18, 84], s: [29, 82], p: [56, 68], e1: [36, 89], w1: [46, 90], e2: [35, 89], w2: [45, 90], k1: [74, 64], f1: [80, 91], k2: [72, 64], f2: [78, 91] } },
  calf: { a: STAND, b: { ...STAND, h: [60, 9], s: [60, 22], p: [60, 49], e1: [62, 36], w1: [63, 49], e2: [58, 36], w2: [57, 49], k1: [62, 68], k2: [58, 68] } },
  abduct: { a: STAND, b: { ...STAND, k2: [52, 72], f2: [42, 90] } },
  overhead: { prop: 'seat', a: { h: [56, 30], s: [56, 42], p: [56, 66], e1: [68, 44], w1: [68, 33], e2: [66, 44], w2: [66, 33], k1: [76, 66], f1: [76, 90], k2: [74, 66], f2: [74, 90] }, b: { h: [56, 30], s: [56, 42], p: [56, 66], e1: [64, 28], w1: [62, 16], e2: [62, 28], w2: [60, 16], k1: [76, 66], f1: [76, 90], k2: [74, 66], f2: [74, 90] } },
  bench: { prop: 'bench', a: { h: [24, 58], s: [34, 59], p: [62, 60], e1: [36, 70], w1: [42, 56], e2: [34, 70], w2: [40, 56], k1: [76, 62], f1: [80, 90], k2: [74, 62], f2: [78, 90] }, b: { h: [24, 58], s: [34, 59], p: [62, 60], e1: [40, 46], w1: [40, 32], e2: [38, 46], w2: [38, 32], k1: [76, 62], f1: [80, 90], k2: [74, 62], f2: [78, 90] } },
  pushup: { prop: 'box', a: { h: [88, 38], s: [80, 43], p: [50, 62], e1: [82, 54], w1: [86, 64], e2: [80, 54], w2: [84, 64], k1: [36, 76], f1: [22, 90], k2: [34, 76], f2: [20, 90] }, b: { h: [92, 48], s: [83, 53], p: [52, 68], e1: [74, 56], w1: [86, 64], e2: [72, 56], w2: [84, 64], k1: [36, 78], f1: [22, 90], k2: [34, 78], f2: [20, 90] } },
  row: { a: { h: [82, 30], s: [74, 34], p: [52, 52], e1: [74, 48], w1: [74, 62], e2: [72, 48], w2: [72, 62], k1: [60, 72], f1: [58, 92], k2: [56, 72], f2: [52, 92] }, b: { h: [82, 30], s: [74, 34], p: [52, 52], e1: [62, 38], w1: [68, 50], e2: [60, 38], w2: [66, 50], k1: [60, 72], f1: [58, 92], k2: [56, 72], f2: [52, 92] } },
  pulldown: { a: { ...STAND, e1: [64, 12], w1: [66, 2], e2: [58, 12], w2: [56, 2] }, b: { ...STAND, e1: [72, 32], w1: [68, 22], e2: [50, 32], w2: [54, 22] } },
  plank: { a: { h: [92, 66], s: [84, 68], p: [52, 72], e1: [84, 90], w1: [96, 90], e2: [82, 90], w2: [94, 90], k1: [36, 80], f1: [20, 90], k2: [34, 80], f2: [18, 90] }, b: { h: [92, 65], s: [84, 67], p: [52, 70], e1: [84, 90], w1: [96, 90], e2: [82, 90], w2: [94, 90], k1: [36, 79], f1: [20, 90], k2: [34, 79], f2: [18, 90] } },
  birddog: { a: { h: [86, 52], s: [78, 56], p: [46, 56], e1: [78, 73], w1: [78, 90], e2: [76, 73], w2: [76, 90], k1: [46, 90], f1: [30, 90], k2: [44, 90], f2: [28, 90] }, b: { h: [86, 52], s: [78, 56], p: [46, 56], e1: [90, 54], w1: [103, 52], e2: [76, 73], w2: [76, 90], k1: [46, 90], f1: [30, 90], k2: [30, 56], f2: [14, 56] } },
  deadbug: { a: { h: [18, 86], s: [28, 86], p: [54, 88], e1: [30, 72], w1: [30, 58], e2: [29, 72], w2: [29, 58], k1: [54, 68], f1: [70, 68], k2: [53, 68], f2: [69, 68] }, b: { h: [18, 86], s: [28, 86], p: [54, 88], e1: [20, 76], w1: [8, 80], e2: [29, 72], w2: [29, 58], k1: [54, 68], f1: [70, 68], k2: [70, 82], f2: [88, 86] } },
  rotation: { a: { ...STAND, e1: [62, 41], w1: [74, 42], e2: [58, 41], w2: [70, 42] }, b: { ...STAND, e1: [62, 41], w1: [66, 30], e2: [58, 41], w2: [62, 30] } },
  walk: { a: { ...STAND, e1: [54, 40], w1: [50, 50], e2: [66, 40], w2: [72, 48], k1: [66, 72], f1: [72, 91], k2: [56, 73], f2: [48, 91] }, b: { ...STAND, e1: [66, 40], w1: [72, 48], e2: [54, 40], w2: [50, 50], k1: [56, 73], f1: [48, 91], k2: [66, 72], f2: [72, 91] } },
  // v10 Block C, item 11 — authored in the prototype's style (same box, joints and easing).
  // Standing press: hands from the shoulders to straight overhead.
  standPress: { a: { ...STAND, e1: [70, 33], w1: [68, 21], e2: [66, 33], w2: [64, 21] }, b: { ...STAND, e1: [63, 17], w1: [62, 6], e2: [59, 17], w2: [58, 6] } },
  // Dips between parallel bars: shins crossed behind, elbows bend straight back.
  dip: { prop: 'bars', a: { h: [60, 16], s: [60, 29], p: [60, 56], e1: [62, 43], w1: [64, 56], e2: [58, 43], w2: [56, 56], k1: [62, 72], f1: [50, 80], k2: [58, 72], f2: [46, 80] }, b: { h: [61, 30], s: [60, 43], p: [58, 69], e1: [48, 47], w1: [64, 56], e2: [46, 47], w2: [56, 56], k1: [60, 84], f1: [48, 90], k2: [56, 84], f2: [44, 90] } },
  // Lying triceps extension: upper arms still, forearms lower behind the head.
  skullCrusher: { prop: 'bench', a: { h: [24, 58], s: [34, 59], p: [62, 60], e1: [37, 44], w1: [37, 30], e2: [35, 44], w2: [35, 30], k1: [76, 62], f1: [80, 90], k2: [74, 62], f2: [78, 90] }, b: { h: [24, 58], s: [34, 59], p: [62, 60], e1: [37, 44], w1: [25, 48], e2: [35, 44], w2: [23, 48], k1: [76, 62], f1: [80, 90], k2: [74, 62], f2: [78, 90] } },
  // Farmer's carry: the walk with straight arms holding a weight in each hand.
  carry: { load: true, a: { ...STAND, e1: [61, 42], w1: [62, 58], e2: [59, 42], w2: [58, 58], k1: [66, 72], f1: [72, 91], k2: [56, 73], f2: [48, 91] }, b: { ...STAND, e1: [61, 42], w1: [62, 58], e2: [59, 42], w2: [58, 58], k1: [56, 73], f1: [48, 91], k2: [66, 72], f2: [72, 91] } },
  // Seated cable row: feet on the plate, hands from reach to the ribs, chest tall.
  seatedRow: { prop: 'rowSeat', a: { h: [56, 42], s: [52, 54], p: [42, 78], e1: [64, 60], w1: [78, 63], e2: [62, 60], w2: [76, 63], k1: [64, 70], f1: [86, 84], k2: [62, 70], f2: [84, 84] }, b: { h: [46, 40], s: [45, 52], p: [42, 78], e1: [34, 62], w1: [50, 64], e2: [32, 62], w2: [48, 64], k1: [64, 70], f1: [86, 84], k2: [62, 70], f2: [84, 84] } },
  // Box jump: from the loaded crouch to a soft landing on top of the box. The feet land at
  // its near edge, so the straight path between the poses never cuts through the box.
  boxJump: { prop: 'lowBox', a: { h: [48, 38], s: [46, 49], p: [30, 68], e1: [36, 60], w1: [26, 66], e2: [34, 60], w2: [24, 66], k1: [52, 72], f1: [44, 92], k2: [50, 73], f2: [40, 92] }, b: { h: [96, 24], s: [92, 36], p: [84, 57], e1: [100, 44], w1: [108, 40], e2: [98, 45], w2: [106, 41], k1: [96, 65], f1: [86, 77], k2: [94, 66], f2: [84, 77] } },
  // Running: a forward lean, knee drive, bent arms swinging opposite the legs.
  run: { a: { h: [65, 15], s: [63, 28], p: [58, 54], e1: [70, 38], w1: [77, 31], e2: [52, 39], w2: [47, 47], k1: [72, 63], f1: [66, 79], k2: [56, 73], f2: [50, 92] }, b: { h: [65, 15], s: [63, 28], p: [58, 54], e1: [52, 39], w1: [47, 47], e2: [70, 38], w2: [77, 31], k1: [56, 73], f1: [50, 92], k2: [72, 63], f2: [66, 79] } },
  // Floor push-up: hands under the shoulders, a straight line from head to heels.
  floorPushup: { a: { h: [92, 48], s: [84, 52], p: [54, 70], e1: [85, 71], w1: [86, 90], e2: [83, 71], w2: [84, 90], k1: [38, 80], f1: [22, 90], k2: [36, 80], f2: [20, 90] }, b: { h: [91, 73], s: [82, 76], p: [54, 82], e1: [74, 82], w1: [86, 90], e2: [72, 82], w2: [84, 90], k1: [38, 86], f1: [22, 90], k2: [36, 86], f2: [20, 90] } },
  // Prone snow angel: face down, arms lifted, sweeping from the hips to overhead.
  snowAngel: { a: { h: [94, 84], s: [82, 86], p: [52, 87], e1: [70, 79], w1: [56, 76], e2: [68, 80], w2: [54, 77], k1: [36, 88], f1: [20, 89], k2: [34, 88], f2: [18, 89] }, b: { h: [94, 84], s: [82, 86], p: [52, 87], e1: [94, 76], w1: [106, 74], e2: [92, 77], w2: [104, 75], k1: [36, 88], f1: [20, 89], k2: [34, 88], f2: [18, 89] } },
  // Floor press: lying on the floor, knees up, elbows touch down then press up.
  floorPress: { a: { h: [22, 85], s: [32, 86], p: [58, 87], e1: [36, 89], w1: [38, 75], e2: [34, 89], w2: [36, 75], k1: [72, 70], f1: [80, 91], k2: [70, 70], f2: [78, 91] }, b: { h: [22, 85], s: [32, 86], p: [58, 87], e1: [35, 71], w1: [35, 57], e2: [33, 71], w2: [33, 57], k1: [72, 70], f1: [80, 91], k2: [70, 70], f2: [78, 91] } },
  // Machine chest press: seated, handles pushed straight out from the chest.
  machinePress: { prop: 'seat', a: { h: [56, 30], s: [56, 42], p: [56, 66], e1: [48, 50], w1: [62, 47], e2: [46, 50], w2: [60, 47], k1: [76, 66], f1: [76, 90], k2: [74, 66], f2: [74, 90] }, b: { h: [56, 30], s: [56, 42], p: [56, 66], e1: [70, 45], w1: [84, 44], e2: [68, 45], w2: [82, 44], k1: [76, 66], f1: [76, 90], k2: [74, 66], f2: [74, 90] } },
  // Seated lat pulldown: from arms overhead, elbows down to the ribs.
  seatedPulldown: { prop: 'seat', a: { h: [56, 30], s: [56, 42], p: [56, 66], e1: [60, 26], w1: [62, 12], e2: [52, 26], w2: [50, 12], k1: [76, 66], f1: [76, 90], k2: [74, 66], f2: [74, 90] }, b: { h: [56, 30], s: [56, 42], p: [56, 66], e1: [64, 54], w1: [62, 40], e2: [48, 54], w2: [50, 40], k1: [76, 66], f1: [76, 90], k2: [74, 66], f2: [74, 90] } },
  // Leg press: reclined, the legs extend along the sled rail.
  legPress: { prop: 'legPress', a: { h: [24, 46], s: [30, 57], p: [42, 74], e1: [36, 68], w1: [44, 74], e2: [34, 68], w2: [42, 74], k1: [52, 54], f1: [64, 60], k2: [50, 55], f2: [62, 61] }, b: { h: [24, 46], s: [30, 57], p: [42, 74], e1: [36, 68], w1: [44, 74], e2: [34, 68], w2: [42, 74], k1: [61, 62], f1: [80, 50], k2: [59, 63], f2: [78, 51] } },
  // exercise-catalog@0.4.0 — authored in the same style (box, joints, easing, facing right).
  // Side plank, seen from the front: on one forearm, the hips rise to a straight line; top arm up.
  sidePlank: { a: { h: [96, 71], s: [86, 76], p: [53, 87], e1: [88, 63], w1: [90, 50], e2: [86, 90], w2: [98, 90], k1: [37, 89], f1: [20, 89], k2: [35, 90], f2: [18, 91] }, b: { h: [96, 70], s: [86, 76], p: [53, 82], e1: [88, 63], w1: [90, 50], e2: [86, 90], w2: [98, 90], k1: [37, 86], f1: [20, 89], k2: [35, 88], f2: [18, 91] } },
  // Mountain climber: a high plank, the knees drive to the chest one after the other.
  mountainClimber: { a: { h: [92, 48], s: [84, 52], p: [56, 68], e1: [85, 71], w1: [86, 90], e2: [83, 71], w2: [84, 90], k1: [72, 72], f1: [60, 86], k2: [36, 80], f2: [20, 90] }, b: { h: [92, 48], s: [84, 52], p: [56, 68], e1: [85, 71], w1: [86, 90], e2: [83, 71], w2: [84, 90], k1: [38, 80], f1: [22, 90], k2: [70, 72], f2: [58, 86] } },
  // Hollow hold: on the back, shoulders and straight legs lift off the floor, arms overhead.
  hollowHold: { a: { h: [24, 84], s: [34, 85], p: [60, 87], e1: [22, 82], w1: [10, 80], e2: [21, 83], w2: [9, 81], k1: [78, 85], f1: [96, 84], k2: [77, 86], f2: [95, 85] }, b: { h: [25, 77], s: [35, 80], p: [60, 87], e1: [23, 74], w1: [11, 69], e2: [22, 75], w2: [10, 70], k1: [78, 83], f1: [96, 77], k2: [77, 84], f2: [95, 78] } },
  // Bicycle crunch: shoulders up, hands by the head, knees pedal in and out.
  bicycleCrunch: { a: { h: [22, 74], s: [30, 80], p: [56, 86], e1: [34, 72], w1: [25, 70], e2: [32, 76], w2: [23, 73], k1: [46, 70], f1: [60, 76], k2: [72, 84], f2: [90, 82] }, b: { h: [23, 72], s: [32, 78], p: [56, 86], e1: [36, 70], w1: [26, 68], e2: [34, 74], w2: [24, 71], k1: [72, 84], f1: [90, 82], k2: [46, 70], f2: [60, 76] } },
  // Pallof press: standing side-on to the band, hands press straight out from the chest.
  pallof: { a: { ...STAND, e1: [62, 44], w1: [70, 38], e2: [60, 45], w2: [68, 39], k1: [64, 73], f1: [66, 92], k2: [56, 73], f2: [54, 92] }, b: { ...STAND, e1: [74, 33], w1: [88, 33], e2: [72, 34], w2: [86, 34], k1: [64, 73], f1: [66, 92], k2: [56, 73], f2: [54, 92] } },
  // Superman: face down, arms reaching forward; arms, chest and legs lift together.
  superman: { a: { h: [94, 85], s: [82, 87], p: [52, 88], e1: [96, 88], w1: [108, 88], e2: [95, 89], w2: [107, 89], k1: [36, 89], f1: [20, 89], k2: [34, 89], f2: [18, 89] }, b: { h: [94, 79], s: [82, 83], p: [52, 88], e1: [95, 79], w1: [107, 75], e2: [94, 80], w2: [106, 76], k1: [36, 86], f1: [20, 81], k2: [34, 87], f2: [18, 82] } },
  // Inverted table row: under a sturdy table, body straight, the chest pulls up to its edge.
  tableRow: { prop: 'table', a: { h: [98, 84], s: [86, 85], p: [53, 87], e1: [86, 72], w1: [86, 59], e2: [84, 72], w2: [84, 59], k1: [36, 89], f1: [20, 90], k2: [34, 89], f2: [18, 90] }, b: { h: [96, 66], s: [84, 69], p: [52, 79], e1: [72, 64], w1: [86, 59], e2: [70, 64], w2: [84, 59], k1: [36, 85], f1: [20, 90], k2: [34, 85], f2: [18, 90] } },
  // Door towel row: feet by the door, leaning back on straight arms, then pulled in.
  towelRow: { prop: 'door', a: { h: [52, 22], s: [56, 34], p: [66, 58], e1: [76, 40], w1: [96, 46], e2: [74, 41], w2: [94, 47], k1: [74, 75], f1: [82, 92], k2: [72, 75], f2: [80, 92] }, b: { h: [64, 18], s: [66, 31], p: [70, 57], e1: [68, 46], w1: [84, 42], e2: [66, 47], w2: [82, 43], k1: [76, 74], f1: [82, 92], k2: [74, 74], f2: [80, 92] } },
  // Reverse fly: hinged forward, straight-ish arms rise from hanging to shoulder level.
  reverseFly: { a: { h: [82, 30], s: [74, 34], p: [52, 52], e1: [74, 48], w1: [74, 62], e2: [72, 48], w2: [72, 62], k1: [60, 72], f1: [58, 92], k2: [56, 72], f2: [52, 92] }, b: { h: [82, 30], s: [74, 34], p: [52, 52], e1: [66, 38], w1: [58, 40], e2: [64, 39], w2: [56, 41], k1: [60, 72], f1: [58, 92], k2: [56, 72], f2: [52, 92] } },
  // Single-leg Romanian deadlift: on one leg, the torso tips forward as the other leg rises behind.
  singleLegRdl: { a: { ...STAND, k2: [56, 73], f2: [54, 90] }, b: { h: [92, 44], s: [80, 46], p: [56, 52], e1: [80, 60], w1: [80, 73], e2: [78, 60], w2: [78, 73], k1: [60, 72], f1: [60, 92], k2: [40, 52], f2: [24, 50] } },
  // Kettlebell swing: the bell from between the legs to chest height, driven by the hips.
  swing: { load: true, a: { h: [84, 38], s: [76, 40], p: [52, 56], e1: [70, 54], w1: [62, 66], e2: [68, 54], w2: [60, 66], k1: [62, 73], f1: [60, 92], k2: [58, 73], f2: [56, 92] }, b: { ...STAND, e1: [72, 30], w1: [86, 28], e2: [70, 31], w2: [84, 29] } },
  // Step-up: the lead foot on the low box, then standing up on it.
  stepUp: { prop: 'lowBox', a: { h: [70, 17], s: [68, 30], p: [66, 56], e1: [70, 43], w1: [71, 56], e2: [66, 43], w2: [65, 56], k1: [80, 64], f1: [86, 80], k2: [64, 74], f2: [62, 92] }, b: { h: [85, 10], s: [85, 22], p: [86, 48], e1: [87, 35], w1: [88, 48], e2: [83, 35], w2: [82, 48], k1: [90, 64], f1: [88, 80], k2: [80, 66], f2: [76, 82] } },
  // Wall sit: back flat on the wall, thighs level, held; only a breath moves.
  wallSit: { prop: 'wall', a: { h: [45, 33], s: [45, 46], p: [45, 72], e1: [51, 61], w1: [60, 68], e2: [49, 61], w2: [58, 68], k1: [65, 72], f1: [65, 92], k2: [63, 73], f2: [63, 92] }, b: { h: [45, 32], s: [45, 45], p: [45, 72], e1: [51, 60], w1: [60, 67], e2: [49, 60], w2: [58, 67], k1: [65, 72], f1: [65, 92], k2: [63, 73], f2: [63, 92] } },
  // Pike push-up: hips high in a V, the head lowers between the hands and presses back up.
  pike: { a: { h: [88, 72], s: [80, 66], p: [58, 50], e1: [82, 78], w1: [84, 90], e2: [80, 78], w2: [82, 90], k1: [44, 70], f1: [30, 90], k2: [42, 70], f2: [28, 90] }, b: { h: [84, 82], s: [76, 74], p: [56, 54], e1: [70, 80], w1: [84, 90], e2: [68, 80], w2: [82, 90], k1: [43, 72], f1: [30, 90], k2: [41, 72], f2: [28, 90] } },
  // Jumping jacks, seen from the front: feet jump apart as the arms sweep overhead.
  jumpingJack: { a: { ...STAND, e1: [64, 41], w1: [66, 54], e2: [56, 41], w2: [54, 54] }, b: { ...STAND, e1: [72, 20], w1: [78, 8], e2: [48, 20], w2: [42, 8], k1: [68, 72], f1: [74, 90], k2: [52, 72], f2: [46, 90] } },
  // Jump rope, from the front: small bounces on the balls of the feet, hands turning at the hips.
  jumpRope: { a: { h: [60, 11], s: [60, 24], p: [60, 51], e1: [68, 38], w1: [74, 46], e2: [52, 38], w2: [46, 46], k1: [62, 70], f1: [62, 88], k2: [58, 70], f2: [58, 88] }, b: { h: [60, 15], s: [60, 28], p: [60, 55], e1: [68, 42], w1: [75, 49], e2: [52, 42], w2: [45, 49], k1: [63, 74], f1: [62, 92], k2: [57, 74], f2: [58, 92] } },
  // Cat-cow on hands and knees: the back rounds up (cat) then sags (cow).
  catCow: { a: { h: [90, 74], s: [80, 62], m: [64, 52], p: [48, 62], e1: [81, 76], w1: [82, 90], e2: [79, 76], w2: [80, 90], k1: [48, 90], f1: [30, 90], k2: [46, 90], f2: [28, 90] }, b: { h: [92, 52], s: [80, 62], m: [64, 70], p: [48, 62], e1: [81, 76], w1: [82, 90], e2: [79, 76], w2: [80, 90], k1: [48, 90], f1: [30, 90], k2: [46, 90], f2: [28, 90] } },
};

/**
 * The figure of every catalog exercise (v10 Block C, item 11: 21 → 37 of 37).
 * The prototype maps Spanish names with a `walk` fallback; the app maps keys
 * and has no fallback, so an unknown exercise shows its cues only rather than
 * a movement that does not match it.
 */
const FIGURE_BY_EXERCISE: Readonly<Record<string, FigureMotion>> = {
  'exercise.overhead_press': 'standPress',
  'exercise.kettlebell_overhead_press': 'standPress',
  'exercise.dips': 'dip',
  'exercise.skull_crusher': 'skullCrusher',
  'exercise.farmers_carry': 'carry',
  'exercise.seated_cable_row': 'seatedRow',
  'exercise.box_jump': 'boxJump',
  'exercise.steady_run': 'run',
  'exercise.sprint_intervals': 'run',
  'exercise.push_up': 'floorPushup',
  'exercise.prone_snow_angel': 'snowAngel',
  'exercise.dumbbell_floor_press': 'floorPress',
  'exercise.machine_chest_press': 'machinePress',
  'exercise.lat_pulldown': 'seatedPulldown',
  'exercise.leg_press': 'legPress',
  'exercise.cat_cow': 'catCow',
  'exercise.back_squat': 'squat',
  'exercise.front_squat': 'squat',
  'exercise.goblet_squat': 'squat',
  'exercise.bodyweight_squat': 'squat',
  'exercise.walking_lunge': 'lunge',
  'exercise.deadlift': 'hinge',
  'exercise.romanian_deadlift': 'hinge',
  'exercise.good_morning': 'hinge',
  'exercise.kettlebell_deadlift': 'hinge',
  'exercise.cable_pull_through': 'hinge',
  'exercise.glute_bridge': 'bridge',
  'exercise.band_hip_abduction': 'abduct',
  'exercise.bench_press': 'bench',
  'exercise.bent_over_barbell_row': 'row',
  'exercise.one_arm_dumbbell_row': 'row',
  'exercise.kettlebell_row': 'row',
  'exercise.band_lat_pulldown': 'pulldown',
  'exercise.plank': 'plank',
  'exercise.band_external_rotation': 'rotation',
  'exercise.brisk_walk': 'walk',
  'exercise.stationary_bike': 'bike',
  // exercise-catalog@0.4.0: existing figures where the movement matches (the
  // prototype's dead bug and bird dog poses, push-up, lunge, bridge, row and
  // press variants), new figures for the rest.
  'exercise.dead_bug': 'deadbug',
  'exercise.bird_dog': 'birddog',
  'exercise.side_plank': 'sidePlank',
  'exercise.mountain_climber': 'mountainClimber',
  'exercise.hollow_hold': 'hollowHold',
  'exercise.bicycle_crunch': 'bicycleCrunch',
  'exercise.pallof_press': 'pallof',
  'exercise.superman': 'superman',
  'exercise.inverted_table_row': 'tableRow',
  'exercise.towel_row': 'towelRow',
  'exercise.band_row': 'row',
  'exercise.dumbbell_reverse_fly': 'reverseFly',
  'exercise.hip_thrust': 'bridge',
  'exercise.single_leg_glute_bridge': 'bridge',
  'exercise.single_leg_rdl': 'singleLegRdl',
  'exercise.kettlebell_swing': 'swing',
  'exercise.bulgarian_split_squat': 'lunge',
  'exercise.step_up': 'stepUp',
  'exercise.reverse_lunge': 'lunge',
  'exercise.wall_sit': 'wallSit',
  'exercise.sumo_squat': 'squat',
  'exercise.pike_push_up': 'pike',
  'exercise.incline_push_up': 'pushup',
  'exercise.decline_push_up': 'floorPushup',
  'exercise.dumbbell_shoulder_press': 'standPress',
  'exercise.dumbbell_bench_press': 'bench',
  'exercise.jumping_jacks': 'jumpingJack',
  'exercise.jump_rope': 'jumpRope',
};

/** The figure for an exercise, or null when only the cues should show. */
export function figureFor(exerciseKey: string): FigureMotion | null {
  return FIGURE_BY_EXERCISE[exerciseKey] ?? null;
}

/** The prop drawn behind the figure, if any. */
export function figurePropFor(motion: FigureMotion): FigureProp | undefined {
  return motion === 'bike' ? 'bike' : POSE_MOTIONS[motion].prop;
}

/** Whether the figure holds a weight in each hand (drawn at the wrists). */
export function figureCarriesLoad(motion: FigureMotion): boolean {
  return motion !== 'bike' && POSE_MOTIONS[motion].load === true;
}

/**
 * The figure's joints at a phase of the cycle (0–1). Runs on the UI thread
 * (Reanimated worklet) and in plain JS.
 */
export function figurePose(motion: FigureMotion, phase: number): Pose {
  'worklet';
  if (motion === 'bike') {
    const ang = phase * Math.PI * 4;
    const r = 9;
    const f1: Point = [60 + r * Math.cos(ang), 78 + r * Math.sin(ang)];
    const f2: Point = [60 - r * Math.cos(ang), 78 - r * Math.sin(ang)];
    const p: Point = [46, 56];
    const knee = (f: Point): Point => [(p[0] + f[0]) / 2 + 7, (p[1] + f[1]) / 2 - 7];
    return {
      h: [54, 20],
      s: [56, 33],
      m: [51, 44.5],
      p,
      e1: [66, 42],
      w1: [76, 46],
      e2: [64, 42],
      w2: [74, 46],
      k1: knee(f1),
      f1,
      k2: knee(f2),
      f2,
    };
  }
  const { a, b } = POSE_MOTIONS[motion];
  const k = (1 - Math.cos(phase * Math.PI * 2)) / 2;
  const at = (joint: BodyJoint): Point => [
    a[joint][0] + (b[joint][0] - a[joint][0]) * k,
    a[joint][1] + (b[joint][1] - a[joint][1]) * k,
  ];
  const s = at('s');
  const p = at('p');
  // Mid-back: halfway along the spine unless the motion arches it.
  const midA = a.m ?? [(a.s[0] + a.p[0]) / 2, (a.s[1] + a.p[1]) / 2];
  const midB = b.m ?? [(b.s[0] + b.p[0]) / 2, (b.s[1] + b.p[1]) / 2];
  return {
    h: at('h'),
    s,
    m: [midA[0] + (midB[0] - midA[0]) * k, midA[1] + (midB[1] - midA[1]) * k],
    p,
    e1: at('e1'),
    w1: at('w1'),
    e2: at('e2'),
    w2: at('w2'),
    k1: at('k1'),
    f1: at('f1'),
    k2: at('k2'),
    f2: at('f2'),
  };
}

/** An SVG path through the given joints of a pose (the prototype's polylines). */
export function limbPath(pose: Pose, joints: readonly Joint[]): string {
  'worklet';
  let d = '';
  for (let i = 0; i < joints.length; i += 1) {
    const [x, y] = pose[joints[i] as Joint];
    d += `${i === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(1)}`;
  }
  return d;
}
