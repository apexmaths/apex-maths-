// --- Shared Math & Formatting Helpers ---
function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function nonZero(min, max) {
  let v = 0;
  while (v === 0) v = randInt(min, max);
  return v;
}

function pick(arr) {
  return arr[randInt(0, arr.length - 1)];
}

function gcd(a, b) {
  a = Math.abs(a);
  b = Math.abs(b);
  while (b !== 0) {
    const t = b;
    b = a % b;
    a = t;
  }
  return a || 1;
}

function lcm(a, b) {
  return Math.abs(a * b) / gcd(a, b);
}

function fact(n) {
  let res = 1;
  for (let i = 2; i <= n; i++) res *= i;
  return res;
}

function nCr(n, r) {
  if (r < 0 || r > n) return 0;
  return Math.round(fact(n) / (fact(r) * fact(n - r)));
}

function signed(n, suffix = "") {
  if (n === 0) return "";
  return n > 0 ? `+ ${n}${suffix}` : `- ${Math.abs(n)}${suffix}`;
}

function pickVariant(variants, variantIdx) {
  const idx =
    typeof variantIdx === "number"
      ? ((variantIdx % variants.length) + variants.length) % variants.length
      : randInt(0, variants.length - 1);
  return variants[idx]();
}

// Each of the 57 topics has 3–4 distinct CBSE / ICSE / Board & Global exam question formats
// (MCQs, Short Answers, Word Problems, Assertion-Reason, Case-Study / Proof-style).
window.MATH_TOPICS = [
  // ==================== CLASS 9 (12 TOPICS) ====================
  {
    id: "c9-number-systems",
    track: "class9",
    board: "Class 9 (CBSE / ICSE / State)",
    name: "Number Systems (Rationalization, Surds & Exponents)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const a = randInt(3, 7), b = pick([2, 3, 5, 6, 7]);
          const den = a * a - b;
          return {
            pattern: "CBSE/ICSE • 2-Mark Short",
            q: `Rationalize the denominator of  1 / (${a} + √${b}).`,
            answer: `(${a} - √${b}) / ${den}`,
            solution: `Multiply by conjugate (${a} - √${b}): (${a} - √${b}) / (${a}² - ${b}) = (${a} - √${b}) / ${den}.`,
          };
        },
        () => {
          const base = pick([16, 27, 32, 64, 81, 125]);
          const map = { 16: [2, 4], 27: [3, 3], 32: [2, 5], 64: [4, 3], 81: [3, 4], 125: [5, 3] };
          const [root, pow] = map[base];
          const num = randInt(2, 4);
          const ans = Math.pow(root, num);
          return {
            pattern: "Board • 1-Mark MCQ",
            q: `Evaluate: (${base})^(${num}/${pow}).  Options: (A) ${ans}  (B) ${ans * root}  (C) ${root}  (D) ${base}`,
            answer: `${ans}`,
            numericAnswer: ans,
            solution: `${base} = ${root}^${pow}, so (${root}^${pow})^(${num}/${pow}) = ${root}^${num} = ${ans} (Option A).`,
          };
        },
        () => {
          const d = randInt(1, 8);
          return {
            pattern: "ICSE/CBSE • 3-Mark Express p/q",
            q: `Express the recurring decimal 0.${d}${d}${d}... in the rational form p/q (in lowest terms).`,
            answer: `${d / gcd(d, 9)}/${9 / gcd(d, 9)}`,
            solution: `Let x = 0.${d}̄ => 10x = ${d}.${d}̄ => 9x = ${d} => x = ${d}/9 = ${d / gcd(d, 9)}/${9 / gcd(d, 9)}.`,
          };
        },
        () => {
          const a = randInt(2, 5), b = pick([3, 5, 7]);
          return {
            pattern: "Board • Find a & b",
            q: `If (${a} + √${b}) / (${a} - √${b}) = p + q√${b}, find the rational value of p.`,
            answer: `${(a * a + b) / (a * a - b) === Math.floor((a * a + b) / (a * a - b)) ? (a * a + b) / (a * a - b) : `${a * a + b}/${a * a - b}`}`,
            solution: `Numerator = (${a}+√${b})² = ${a * a + b} + ${2 * a}√${b}; Denominator = ${a * a - b}. Thus p = ${a * a + b}/${a * a - b}.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c9-polynomials",
    track: "class9",
    board: "Class 9 (CBSE / ICSE / State)",
    name: "Polynomials (Remainder, Factor & Algebraic Identities)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const a = randInt(1, 3), b = nonZero(-5, 5), c = randInt(-6, 6), k = nonZero(-3, 3);
          const rem = a * k * k + b * k + c;
          return {
            pattern: "CBSE/ICSE • Remainder Theorem",
            q: `Find the remainder when P(x) = ${a === 1 ? "" : a}x² ${signed(b, "x")} ${signed(c)} is divided by (x ${signed(-k)}).`,
            answer: `${rem}`,
            numericAnswer: rem,
            solution: `Remainder = P(${k}) = ${a}(${k})² ${signed(b)}(${k}) ${signed(c)} = ${rem}.`,
          };
        },
        () => {
          const p = randInt(3, 9);
          const val = p * p - 2;
          return {
            pattern: "Board • Identity Application",
            q: `If x + 1/x = ${p}, find the value of x² + 1/x².`,
            answer: `${val}`,
            numericAnswer: val,
            solution: `Squaring both sides: x² + 2 + 1/x² = ${p * p} => x² + 1/x² = ${p * p} - 2 = ${val}.`,
          };
        },
        () => {
          const a = randInt(2, 6), b = randInt(1, 5);
          return {
            pattern: "ICSE • Factorize",
            q: `Factorize completely: ${a * a}x² - ${b * b}y².`,
            answer: `(${a}x - ${b}y)(${a}x + ${b}y)`,
            solution: `Using identity A² - B² = (A - B)(A + B) with A = ${a}x, B = ${b}y: (${a}x - ${b}y)(${a}x + ${b}y).`,
          };
        },
        () => {
          const m = randInt(1, 4), n = randInt(2, 6);
          const k = -(m * m + n * m);
          return {
            pattern: "CBSE • Factor Theorem (Find k)",
            q: `If (x - ${m}) is a factor of x² + ${n}x + k, find the value of k.`,
            answer: `${k}`,
            numericAnswer: k,
            solution: `Since (x - ${m}) is a factor, P(${m}) = 0 => ${m}² + ${n}(${m}) + k = 0 => k = ${k}.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c9-coord-geo",
    track: "class9",
    board: "Class 9 (CBSE / ICSE / State)",
    name: "Coordinate Geometry (Quadrants, Mirror Image & Axes)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const x = nonZero(-9, 9), y = nonZero(-9, 9);
          const quad = x > 0 && y > 0 ? "Quadrant I" : x < 0 && y > 0 ? "Quadrant II" : x < 0 && y < 0 ? "Quadrant III" : "Quadrant IV";
          return {
            pattern: "CBSE • 1-Mark Concept",
            q: `In which quadrant does point P(${x}, ${y}) lie, and what is its perpendicular distance from the x-axis?`,
            answer: `${quad}, ${Math.abs(y)} units`,
            solution: `Signs (${x > 0 ? "+" : "-"}, ${y > 0 ? "+" : "-"}) place P in ${quad}. Perpendicular distance from x-axis = |y| = ${Math.abs(y)}.`,
          };
        },
        () => {
          const a = nonZero(-6, 6), b = nonZero(-6, 6);
          return {
            pattern: "ICSE • Reflection",
            q: `Find the coordinates of the reflection of point A(${a}, ${b}) across the y-axis.`,
            answer: `(${-a}, ${b})`,
            solution: `Reflection across y-axis negates the x-coordinate: (${a}, ${b}) -> (${-a}, ${b}).`,
          };
        },
        () => {
          const x = randInt(3, 8), y = randInt(3, 8);
          const area = (0.5 * x * y).toFixed(1);
          return {
            pattern: "Board • Triangle Area on Axes",
            q: `Find the area of the triangle formed by O(0, 0), A(${x}, 0), and B(0, ${y}).`,
            answer: `${area} sq. units`,
            solution: `Right triangle on axes has base = ${x} and height = ${y}. Area = ½ × ${x} × ${y} = ${area} sq. units.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c9-linear-2var",
    track: "class9",
    board: "Class 9 (CBSE / ICSE / State)",
    name: "Linear Equations in Two Variables",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const a = randInt(2, 6), b = randInt(2, 5), x = randInt(1, 6), y = randInt(1, 6);
          const c = a * x + b * y;
          return {
            pattern: "CBSE • Find Unknown k",
            q: `If (${x}, k) is a solution of ${a}x + ${b}y = ${c}, find k.`,
            answer: `${y}`,
            numericAnswer: y,
            solution: `Substitute x = ${x}, y = k: ${a * x} + ${b}k = ${c} => k = ${y}.`,
          };
        },
        () => {
          const a = randInt(2, 7), b = randInt(2, 7);
          const xInt = b, yInt = a;
          return {
            pattern: "Board • Axis Intercepts",
            q: `At what point does the graph of ${a}x + ${b}y = ${a * b} intersect the x-axis?`,
            answer: `(${xInt}, 0)`,
            solution: `On the x-axis, y = 0 => ${a}x = ${a * b} => x = ${xInt}. Point is (${xInt}, 0) (y-intercept is (0, ${yInt})).`,
          };
        },
        () => {
          const fixed = pick([15, 20, 25]), perKm = pick([8, 10, 12]);
          return {
            pattern: "CBSE • Word Problem Equation",
            q: `A taxi charges ${fixed} for the first km and ${perKm} per subsequent km. Write a linear equation for total fare y for x km (x ≥ 1).`,
            answer: `y = ${perKm}x + ${fixed - perKm}`,
            solution: `y = ${fixed} + ${perKm}(x - 1) => y = ${perKm}x + ${fixed - perKm}.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c9-euclid",
    track: "class9",
    board: "Class 9 (CBSE / ICSE / State)",
    name: "Euclid's Geometry (Axioms & Postulates)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const ab = randInt(5, 16), bc = randInt(4, 14);
          return {
            pattern: "CBSE • Axiom Application",
            q: `Point B lies between A and C on a line. If AB = ${ab} cm and AC = ${ab + bc} cm, find BC using Euclid's axioms.`,
            answer: `${bc} cm`,
            numericAnswer: bc,
            solution: `AB + BC coincides with AC, so AB + BC = AC => BC = ${ab + bc} - ${ab} = ${bc} cm.`,
          };
        },
        () => {
          const p = randInt(10, 20);
          return {
            pattern: "Board • Midpoint Deduction",
            q: `If C is the midpoint of line segment AB of length ${2 * p} cm and D is the midpoint of AC, find the length of AD.`,
            answer: `${p / 2} cm`,
            numericAnswer: p / 2,
            solution: `AC = ½ AB = ${p} cm. D is midpoint of AC, so AD = ½ AC = ${p / 2} cm.`,
          };
        },
        () => ({
          pattern: "Board • 1-Mark Conceptual",
          q: "Two distinct lines in a plane can intersect at most in how many points? State the relevant Euclid principle.",
          answer: "1 point",
          solution: "Two distinct lines cannot have more than one point in common (uniqueness of a line through two distinct points).",
        }),
      ], vIdx);
    },
  },
  {
    id: "c9-lines-angles",
    track: "class9",
    board: "Class 9 (CBSE / ICSE / State)",
    name: "Lines & Angles (Parallel Lines, Transversal & Angle Sum)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const a = randInt(2, 4), b = randInt(1, 3), x = randInt(15, 25);
          const shift = 180 - (a + b) * x;
          return {
            pattern: "CBSE/ICSE • Linear Pair",
            q: `Two angles forming a linear pair are (${a}x)° and (${b}x ${signed(shift)})°. Find the value of x.`,
            answer: `${x}`,
            numericAnswer: x,
            solution: `${a}x + ${b}x ${signed(shift)} = 180 => ${a + b}x = ${180 - shift} => x = ${x}.`,
          };
        },
        () => {
          const r1 = pick([2, 3, 4]), r2 = pick([5, 7]);
          const sum = r1 + r2;
          const k = 180 / sum;
          const smaller = Math.min(r1, r2) * k;
          return {
            pattern: "ICSE • Co-Interior Angles",
            q: `A transversal cuts two parallel lines forming co-interior angles in the ratio ${r1} : ${r2}. Find the smaller angle.`,
            answer: `${smaller}°`,
            numericAnswer: smaller,
            solution: `Co-interior angles sum to 180°. 1 part = 180/${sum} = ${k}°. Smaller angle = ${smaller}°.`,
          };
        },
        () => {
          const a = randInt(35, 65), b = randInt(40, 70);
          return {
            pattern: "Board • Exterior Angle Property",
            q: `In ΔABC, interior angles ∠A = ${a}° and ∠B = ${b}°. Side BC is produced to D. Find exterior angle ∠ACD.`,
            answer: `${a + b}°`,
            numericAnswer: a + b,
            solution: `By Exterior Angle Theorem, ∠ACD = ∠A + ∠B = ${a}° + ${b}° = ${a + b}°.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c9-triangles",
    track: "class9",
    board: "Class 9 (CBSE / ICSE / State)",
    name: "Triangles (Congruence & Isosceles Properties)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const v = pick([40, 50, 70, 80, 100]);
          const base = (180 - v) / 2;
          return {
            pattern: "CBSE/ICSE • Isosceles Triangle",
            q: `In ΔABC, AB = AC and vertex angle ∠A = ${v}°. Find ∠B.`,
            answer: `${base}°`,
            numericAnswer: base,
            solution: `Angles opposite equal sides are equal: ∠B = ∠C = (180° - ${v}°)/2 = ${base}°.`,
          };
        },
        () => {
          const ext = pick([110, 120, 130, 140]);
          const base = ext / 2;
          return {
            pattern: "Board • Congruence + Exterior",
            q: `In isosceles ΔPQR (PQ = PR), QR is produced to S such that ∠PRS = ${ext}°. Find ∠P.`,
            answer: `${180 - 2 * (180 - ext)}°`,
            solution: `∠PRQ = 180° - ${ext}° = ${180 - ext}°. Since PQ = PR, ∠Q = ${180 - ext}°, so ∠P = 180° - 2(${180 - ext}°) = ${180 - 2 * (180 - ext)}° (and notice base sum = ${base * 2}°).`,
          };
        },
        () => ({
          pattern: "Board • 1-Mark Congruence Criterion",
          q: "In ΔABC and ΔDEF, AB = DE, ∠B = ∠E = 90°, and hypotenuse AC = DF. Which congruence criterion proves ΔABC ≅ ΔDEF?",
          answer: "RHS",
          solution: "Right angle (90°), equal Hypotenuse (AC = DF), and one equal Side (AB = DE) satisfy the RHS congruence rule.",
        }),
      ], vIdx);
    },
  },
  {
    id: "c9-quadrilaterals",
    track: "class9",
    board: "Class 9 (CBSE / ICSE / State)",
    name: "Quadrilaterals (Parallelogram, Rhombus & Midpoint Theorem)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const ratios = pick([[1, 2, 3, 4], [2, 3, 4, 3], [1, 3, 5, 3]]);
          const k = 360 / ratios.reduce((s, v) => s + v, 0);
          const maxAng = Math.max(...ratios) * k;
          return {
            pattern: "CBSE • Angle Ratio",
            q: `The angles of a quadrilateral are in the ratio ${ratios.join(" : ")}. Find the largest angle.`,
            answer: `${maxAng}°`,
            numericAnswer: maxAng,
            solution: `Sum = 360°. 1 part = ${k}°. Largest = ${Math.max(...ratios)} × ${k}° = ${maxAng}°.`,
          };
        },
        () => {
          const bc = randInt(8, 22);
          return {
            pattern: "CBSE/ICSE • Midpoint Theorem",
            q: `In ΔABC, D and E are midpoints of AB and AC respectively. If BC = ${bc} cm, find the length of DE.`,
            answer: `${bc / 2} cm`,
            numericAnswer: bc / 2,
            solution: `By Midpoint Theorem, DE ∥ BC and DE = ½ BC = ${bc / 2} cm.`,
          };
        },
        () => {
          const d1 = pick([6, 10, 12]), d2 = pick([8, 24, 16]);
          const area = (d1 * d2) / 2;
          return {
            pattern: "ICSE • Rhombus Diagonals",
            q: `The diagonals of a rhombus measure ${d1} cm and ${d2} cm. Find its area.`,
            answer: `${area} cm²`,
            numericAnswer: area,
            solution: `Area of rhombus = ½ × d₁ × d₂ = ½ × ${d1} × ${d2} = ${area} cm².`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c9-circles",
    track: "class9",
    board: "Class 9 (CBSE / ICSE / State)",
    name: "Circles (Chords, Subtended Angles & Cyclic Quadrilaterals)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const [d, half, r] = pick([[3, 4, 5], [5, 12, 13], [6, 8, 10], [8, 15, 17]]);
          return {
            pattern: "CBSE/ICSE • Chord Distance",
            q: `A chord of length ${2 * half} cm lies in a circle of radius ${r} cm. Find its distance from the center.`,
            answer: `${d} cm`,
            numericAnswer: d,
            solution: `Half-chord = ${half} cm. By Pythagoras: d = √(${r}² - ${half}²) = ${d} cm.`,
          };
        },
        () => {
          const a = randInt(55, 115);
          return {
            pattern: "Board • Cyclic Quadrilateral",
            q: `ABCD is a cyclic quadrilateral. If ∠A = ${a}°, find the measure of opposite angle ∠C.`,
            answer: `${180 - a}°`,
            numericAnswer: 180 - a,
            solution: `Opposite angles of a cyclic quadrilateral are supplementary: ∠C = 180° - ${a}° = ${180 - a}°.`,
          };
        },
        () => {
          const centerAng = pick([70, 90, 110, 130]);
          return {
            pattern: "ICSE/CBSE • Angle at Center",
            q: `An arc PQ subtends ∠POQ = ${centerAng}° at the center O of a circle. Find ∠PRQ subtended at a point R on the remaining circle.`,
            answer: `${centerAng / 2}°`,
            numericAnswer: centerAng / 2,
            solution: `Angle at the center is double the angle at the remaining part of the circle: ∠PRQ = ${centerAng}°/2 = ${centerAng / 2}°.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c9-heron",
    track: "class9",
    board: "Class 9 (CBSE / ICSE / State)",
    name: "Heron's Formula (Scalene, Equilateral & Costing)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const [a, b, c, area] = pick([[3, 4, 5, 6], [5, 12, 13, 30], [13, 14, 15, 84], [9, 12, 15, 54]]);
          const s = (a + b + c) / 2;
          return {
            pattern: "CBSE • Standard Heron",
            q: `Find the area of a triangle with sides ${a} cm, ${b} cm, and ${c} cm using Heron's formula.`,
            answer: `${area} cm²`,
            numericAnswer: area,
            solution: `s = ${s}. Area = √(${s}(${s - a})(${s - b})(${s - c})) = ${area} cm².`,
          };
        },
        () => {
          const side = pick([6, 8, 10, 12]);
          const areaCoeff = (side * side) / 4;
          return {
            pattern: "Board • Equilateral Formula",
            q: `Using Heron's formula, find the exact area of an equilateral triangle of side ${side} cm (in terms of √3).`,
            answer: `${areaCoeff}√3 cm²`,
            solution: `s = ${1.5 * side}. Area = (√3 / 4) × ${side}² = ${areaCoeff}√3 cm².`,
          };
        },
        () => {
          const perim = pick([36, 48, 60]);
          const a = perim / 3;
          return {
            pattern: "CBSE • Perimeter Ratio",
            q: `Sides of a triangle are in the ratio 3 : 4 : 5 and its perimeter is ${perim} m. Find the longest side.`,
            answer: `${(5 * perim) / 12} m`,
            numericAnswer: (5 * perim) / 12,
            solution: `3k + 4k + 5k = ${perim} => 12k = ${perim} => k = ${a / 4}. Longest side = 5k = ${(5 * perim) / 12} m.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c9-surface-vol",
    track: "class9",
    board: "Class 9 (CBSE / ICSE / State)",
    name: "Surface Areas & Volumes (Cone, Sphere & Hemisphere)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const r = pick([7, 14]), l = randInt(10, 22);
          const csa = (22 / 7) * r * l;
          return {
            pattern: "CBSE • Cone CSA",
            q: `Find the curved surface area of a cone of radius ${r} cm and slant height ${l} cm (π = 22/7).`,
            answer: `${csa} cm²`,
            numericAnswer: csa,
            solution: `CSA = πrl = (22/7) × ${r} × ${l} = ${csa} cm².`,
          };
        },
        () => {
          const r = pick([7, 14]);
          const tsa = 3 * (22 / 7) * r * r;
          return {
            pattern: "ICSE • Hemisphere TSA",
            q: `Calculate the total surface area of a solid hemisphere of radius ${r} cm (use π = 22/7).`,
            answer: `${tsa} cm²`,
            numericAnswer: tsa,
            solution: `TSA of solid hemisphere = 3πr² = 3 × (22/7) × ${r}² = ${tsa} cm².`,
          };
        },
        () => {
          const r = pick([3, 6, 9]);
          const vol = (4 / 3) * r * r * r;
          return {
            pattern: "Board • Sphere Volume",
            q: `Find the volume of a sphere of radius ${r} cm in terms of π.`,
            answer: `${vol}π cm³`,
            solution: `V = (4/3)πr³ = (4/3)π(${r})³ = ${vol}π cm³.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c9-statistics",
    track: "class9",
    board: "Class 9 (CBSE / ICSE / State)",
    name: "Statistics (Mean, Median, Mode & Class Mark)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const nums = Array.from({ length: 5 }, () => randInt(10, 40)).sort((a, b) => a - b);
          const mean = (nums.reduce((s, v) => s + v, 0) / 5).toFixed(1);
          return {
            pattern: "CBSE • Ungrouped Mean & Median",
            q: `Find the mean and median of: ${nums.join(", ")}.`,
            answer: `Mean = ${mean}, Median = ${nums[2]}`,
            solution: `Mean = Sum/5 = ${mean}. Middle (3rd) ordered observation = ${nums[2]}.`,
          };
        },
        () => {
          const low = pick([10, 20, 30, 40]), width = pick([10, 15, 20]);
          const cm = low + width / 2;
          return {
            pattern: "Board • Class Mark MCQ",
            q: `Find the class mark (midpoint) of the class interval ${low}–${low + width}.`,
            answer: `${cm}`,
            numericAnswer: cm,
            solution: `Class Mark = (Lower Limit + Upper Limit) / 2 = (${low} + ${low + width}) / 2 = ${cm}.`,
          };
        },
        () => {
          const mean = randInt(12, 22);
          return {
            pattern: "ICSE • Missing Observation",
            q: `The mean of 5 numbers ${mean - 2}, ${mean + 1}, x, ${mean - 1}, ${mean + 4} is ${mean}. Find x.`,
            answer: `${mean - 2}`,
            numericAnswer: mean - 2,
            solution: `Sum = 5 × ${mean} = ${5 * mean}. Known sum = ${4 * mean + 2}. Thus x = ${5 * mean} - ${4 * mean + 2} = ${mean - 2}.`,
          };
        },
      ], vIdx);
    },
  },

  // ==================== CLASS 10 BOARD EXAM (14 TOPICS — CBSE/ICSE PYQ RIGOR) ====================
  {
    id: "c10-real-numbers",
    track: "class10",
    board: "Class 10 Board Exam",
    name: "Real Numbers (HCF/LCM, Prime Factorization & Word Problems)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const d = pick([17, 19, 23, 29]);
          const r1 = 7, r2 = 11, r3 = 15;
          const n1 = d * 11 + r1, n2 = d * 15 + r2, n3 = d * 19 + r3;
          const ans = gcd(gcd(n1 - r1, n2 - r2), n3 - r3);
          return {
            level: "hard",
            pattern: "CBSE PYQ • 3-Mark HCF",
            q: `Find the largest positive integer that divides ${n1}, ${n2}, and ${n3} leaving remainders ${r1}, ${r2}, and ${r3} respectively.`,
            answer: `${ans}`,
            numericAnswer: ans,
            solution: `Required integer divides (${n1}-${r1})=${n1 - r1}, (${n2}-${r2})=${n2 - r2}, and (${n3}-${r3})=${n3 - r3}. HCF(${n1 - r1}, ${n2 - r2}, ${n3 - r3}) = ${ans}.`,
          };
        },
        () => {
          const r1 = pick([18, 24, 32]), r2 = pick([24, 36, 40]);
          const meet = lcm(r1, r2);
          return {
            level: "hard",
            pattern: "CBSE/ICSE PYQ • 3-Mark LCM",
            q: `Three alarm clocks ring at intervals of ${r1}, ${r2}, and ${r1 / 2} minutes respectively. If they beep together at 6:00 AM, after how many minutes will they next beep together?`,
            answer: `${meet} minutes`,
            numericAnswer: meet,
            solution: `Required time = LCM(${r1}, ${r2}, ${r1 / 2}) = ${meet} minutes.`,
          };
        },
        () => {
          const a = pick([3, 5, 7]), b = pick([2, 3]);
          return {
            level: "standard",
            pattern: "CBSE PYQ • 2-Mark Irrationality",
            q: `Given that √${a} is irrational, prove/explain why (${b} + 5√${a}) is irrational, and state the smallest composite factor of ${2 * a * b}.`,
            answer: `Irrational; smallest composite = 4`,
            solution: `If ${b}+5√${a} = p/q (rational), then √${a} = (p-${b}q)/(5q) would be rational, contradicting √${a} is irrational. Smallest composite factor of ${2 * a * b} depends on prime factors (lowest composite number in general is 4).`,
          };
        },
        () => ({
          level: "standard",
          pattern: "CBSE • Assertion-Reason (1-Mark)",
          q: "Assertion (A): 12^n cannot end with digit 0 or 5 for any natural number n.\nReason (R): Prime factorization of 12^n contains only powers of 2 and 3, lacking prime factor 5.\nChoose: (A) Both true & R explains A  (B) Both true, R doesn't explain A  (C) A true, R false",
          answer: "A",
          solution: "12^n = (2² × 3)^n has no factor of 5, so it cannot be divisible by 5 or 10. Both true and R is the exact explanation (Option A).",
        }),
      ], vIdx);
    },
  },
  {
    id: "c10-polynomials",
    track: "class10",
    board: "Class 10 Board Exam",
    name: "Polynomials (Zeros, α+β, αβ & Symmetric Expressions)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const a = pick([1, 2]), sum = pick([5, 7]), prod = pick([3, 4]);
          const b = -a * sum, c = a * prod;
          const val = (sum * sum - 2 * prod) / (prod * prod);
          const num = sum * sum - 2 * prod, den = prod * prod, g = gcd(num, den);
          return {
            level: "hard",
            pattern: "CBSE/ICSE PYQ • 3-Mark (1/α² + 1/β²)",
            q: `If α and β are the zeros of p(x) = ${a === 1 ? "" : a}x² ${signed(b, "x")} + ${c}, find the value of (1/α² + 1/β²).`,
            answer: `${num / g}/${den / g}`,
            solution: `α+β = ${sum}, αβ = ${prod}. 1/α² + 1/β² = [(α+β)² - 2αβ] / (αβ)² = (${sum * sum} - ${2 * prod}) / ${prod * prod} = ${num / g}/${den / g} (≈ ${val.toFixed(2)}).`,
          };
        },
        () => {
          const p = pick([5, 7]), q = pick([4, 6]);
          const sumSq = p * p - 2 * q;
          return {
            level: "hard",
            pattern: "CBSE PYQ • 3-Mark (α³ + β³)",
            q: `If α and β are zeros of x² - ${p}x + ${q}, find the value of α³ + β³.`,
            answer: `${p * (sumSq - q)}`,
            numericAnswer: p * (sumSq - q),
            solution: `α+β = ${p}, αβ = ${q}. α³ + β³ = (α+β)³ - 3αβ(α+β) = ${p}³ - 3(${q})(${p}) = ${p * (sumSq - q)}.`,
          };
        },
        () => {
          const r1 = nonZero(-5, 5), r2 = nonZero(-5, 5);
          const s = 2 * r1 + 2 * r2, p = 4 * r1 * r2;
          return {
            level: "hard",
            pattern: "ICSE/CBSE PYQ • New Polynomial (2α, 2β)",
            q: `If α and β are zeros of x² ${signed(-(r1 + r2), "x")} ${signed(r1 * r2)}, form a quadratic polynomial whose zeros are 2α and 2β.`,
            answer: `x² ${signed(-s, "x")} ${signed(p)}`,
            solution: `α+β = ${r1 + r2}, αβ = ${r1 * r2}. New sum = 2(α+β) = ${s}, new product = 4αβ = ${p}. Polynomial: x² ${signed(-s, "x")} ${signed(p)}.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c10-linear-pair",
    track: "class10",
    board: "Class 10 Board Exam",
    name: "Pair of Linear Equations (Boat/Digits, Consistency & Systems)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const tens = pick([1, 2, 3]), units = 9 - tens;
          const num = 10 * tens + units;
          return {
            level: "hard",
            pattern: "CBSE PYQ • 5-Mark Two-Digit Number",
            q: "The sum of the digits of a two-digit number is 9. Also, nine times this number is twice the number obtained by reversing the order of the digits. Find the number.",
            answer: `${num}`,
            numericAnswer: num,
            solution: `x + y = 9 and 9(10x + y) = 2(10y + x) => 88x = 11y => y = 8x. Substituting gives 9x = 9 => x = 1, y = 8. Number = 18.`,
          };
        },
        () => {
          const x = randInt(2, 6), y = randInt(2, 6);
          const a = 37, b = 43;
          const c1 = a * x + b * y, c2 = b * x + a * y;
          return {
            level: "hard",
            pattern: "CBSE PYQ • Symmetric Coefficient System",
            q: `Solve for x and y:  ${a}x + ${b}y = ${c1}  and  ${b}x + ${a}y = ${c2}.`,
            answer: `x = ${x}, y = ${y}`,
            solution: `Add equations: ${a + b}(x + y) = ${c1 + c2} => x + y = ${x + y}. Subtract equations: ${b - a}(y - x) = ${c2 - c1} => y - x = ${y - x}. Solving gives x = ${x}, y = ${y}.`,
          };
        },
        () => ({
          level: "standard",
          pattern: "Board PYQ • 3-Mark Infinite Solutions",
          q: "Find a and b for which 2x + 3y = 7 and (a - b)x + (a + b)y = 3a + b - 2 has infinitely many solutions.",
          answer: "a = 5, b = 1",
          solution: "2/(a-b) = 3/(a+b) = 7/(3a+b-2). From first pair: 2a+2b = 3a-3b => a = 5b. From 3/(6b) = 7/(16b-2) => b = 1, a = 5.",
        }),
      ], vIdx);
    },
  },
  {
    id: "c10-quadratics",
    track: "class10",
    board: "Class 10 Board Exam",
    name: "Quadratic Equations (Boat/Train PYQs, Equal Roots & Word Problems)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const s = pick([4, 6, 8]), v = s * 3, d = (v * v - s * s) / (2 * s);
          return {
            level: "hard",
            pattern: "CBSE PYQ • 5-Mark Upstream/Downstream",
            q: `A motorboat whose speed is ${v} km/h in still water takes 1 hour more to go ${d} km upstream than to return downstream to the same spot. Find the speed of the stream.`,
            answer: `${s} km/h`,
            numericAnswer: s,
            solution: `${d}/(${v}-x) - ${d}/(${v}+x) = 1 => ${2 * d}x = ${v * v} - x² => x² + ${2 * d}x - ${v * v} = 0 => (x - ${s})(x + ${v * v / s}) = 0 => stream speed = ${s} km/h.`,
          };
        },
        () => {
          const k = pick([4, 6, 8]);
          return {
            level: "hard",
            pattern: "CBSE/ICSE PYQ • 3-Mark Equal Roots",
            q: `Find the value of m (m ≠ 12) for which the quadratic equation (m - 12)x² + 2(m - 12)x + ${k / 2} = 0 has two real and equal roots.`,
            answer: `${12 + k / 2}`,
            numericAnswer: 12 + k / 2,
            solution: `D = 0 => 4(m-12)² - 4(m-12)(${k / 2}) = 0. Since m ≠ 12, divide by 4(m-12): (m - 12) = ${k / 2} => m = ${12 + k / 2}.`,
          };
        },
        () => {
          const speed = pick([40, 45, 50]), inc = 10;
          const dist = speed * (speed + inc) * 0.2;
          return {
            level: "hard",
            pattern: "CBSE PYQ • 5-Mark Train Speed",
            q: `A train travels ${dist} km at a uniform speed. If the speed had been ${inc} km/h more, it would have taken 12 minutes (1/5 hr) less for the same journey. Find the original speed of the train.`,
            answer: `${speed} km/h`,
            numericAnswer: speed,
            solution: `${dist}/x - ${dist}/(x+${inc}) = 1/5 => x² + ${inc}x - ${5 * dist * inc} = 0 => (x - ${speed})(x + ${speed + inc}) = 0 => x = ${speed} km/h.`,
          };
        },
        () => {
          const a = randInt(2, 5), b = randInt(3, 7);
          return {
            level: "standard",
            pattern: "ICSE PYQ • Fractional Quadratic",
            q: `Solve for x (x ≠ 0, -${a}):  1/x - 1/(x + ${a}) = ${a}/(${b * (b + a)}).`,
            answer: `x = ${b} or -${b + a}`,
            solution: `[(x+${a}) - x] / [x(x+${a})] = ${a}/${b * (b + a)} => x² + ${a}x - ${b * (b + a)} = 0 => (x - ${b})(x + ${b + a}) = 0 => x = ${b}, -${b + a}.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c10-ap",
    track: "class10",
    board: "Class 10 Board Exam",
    name: "Arithmetic Progressions (PYQ Sum Relations, Divisibility & Case Studies)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const div = pick([7, 9, 11]);
          const first = Math.ceil(100 / div) * div;
          const last = Math.floor(999 / div) * div;
          const count = (last - first) / div + 1;
          return {
            level: "hard",
            pattern: "CBSE PYQ • 3-Mark 3-Digit Divisibility",
            q: `How many three-digit natural numbers are divisible by ${div}?`,
            answer: `${count}`,
            numericAnswer: count,
            solution: `AP: ${first}, ${first + div}, ..., ${last} (d = ${div}). n = (${last} - ${first})/${div} + 1 = ${count}.`,
          };
        },
        () => {
          const n1 = 7, n2 = 17, target = randInt(20, 30);
          return {
            level: "hard",
            pattern: "CBSE PYQ • 5-Mark Sum Relation",
            q: `If the sum of first ${n1} terms of an AP is 49 and that of ${n2} terms is 289, find the sum of first ${target} terms.`,
            answer: `${target * target}`,
            numericAnswer: target * target,
            solution: `S_7 = 49 => a + 3d = 7; S_17 = 289 => a + 8d = 17. Solving gives d = 2, a = 1, so S_n = n². Thus S_${target} = ${target}² = ${target * target}.`,
          };
        },
        () => {
          const a = randInt(3, 8), d = randInt(4, 7), p = 5, q = 9;
          const diff = (q - p) * d;
          return {
            level: "hard",
            pattern: "ICSE/CBSE PYQ • Term Comparison",
            q: `The ${q}th term of an AP exceeds its ${p}th term by ${diff}, and its 3rd term is ${a + 2 * d}. Find the 20th term.`,
            answer: `${a + 19 * d}`,
            numericAnswer: a + 19 * d,
            solution: `a_9 - a_5 = 4d = ${diff} => d = ${d}. a + 2(${d}) = ${a + 2 * d} => a = ${a}. a_20 = ${a} + 19(${d}) = ${a + 19 * d}.`,
          };
        },
        () => {
          const firstRow = randInt(16, 24), inc = randInt(2, 4), rows = 12;
          const total = (rows / 2) * (2 * firstRow + (rows - 1) * inc);
          return {
            level: "standard",
            pattern: "CBSE Case Study • 4-Mark",
            q: `An auditorium arranges ${firstRow} seats in row 1, ${firstRow + inc} in row 2, ${firstRow + 2 * inc} in row 3, up to ${rows} rows. Find total seating capacity.`,
            answer: `${total}`,
            numericAnswer: total,
            solution: `S_${rows} = (${rows}/2)[2(${firstRow}) + (${rows}-1)(${inc})] = ${total}.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c10-triangles-bpt",
    track: "class10",
    board: "Class 10 Board Exam",
    name: "Triangles (BPT Algebraic Solve, Similarity & Shadow Proofs)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const x = randInt(2, 5);
          const ad = x, db = x - 1, ae = x + 2, ec = x;
          // wait: x/(x-1) = (x+2)/x => x^2 = (x-1)(x+2) = x^2 + x - 2 => x = 2 always!
          const m = randInt(2, 4);
          return {
            level: "hard",
            pattern: "CBSE PYQ • 3-Mark Algebraic BPT",
            q: `In ΔABC, DE ∥ BC with AD = ${m}x cm, DB = (${m}x - ${m}) cm, AE = (${m}x + ${2 * m}) cm, and EC = ${m}x cm. Find x using Basic Proportionality Theorem.`,
            answer: `2`,
            numericAnswer: 2,
            solution: `By BPT: AD/DB = AE/EC => ${m}x/(${m}x-${m}) = (${m}x+${2 * m})/${m}x => x/(x-1) = (x+2)/x => x² = x² + x - 2 => x = 2.`,
          };
        },
        () => {
          const ratio = randInt(2, 5), perimSmall = randInt(14, 24);
          return {
            level: "standard",
            pattern: "ICSE/CBSE PYQ • Similar Triangles",
            q: `ΔABC ~ ΔPQR with AB : PQ = 1 : ${ratio}. If median AM = 4 cm and perimeter of ΔABC is ${perimSmall} cm, find median PN and perimeter of ΔPQR.`,
            answer: `PN = ${4 * ratio} cm, Perimeter = ${perimSmall * ratio} cm`,
            solution: `Ratio of corresponding medians and perimeters equals ratio of sides (1 : ${ratio}): PN = ${4 * ratio} cm, Perimeter = ${perimSmall * ratio} cm.`,
          };
        },
        () => {
          const hPole = randInt(5, 9), sPole = randInt(2, 5), sTower = sPole * randInt(4, 8);
          return {
            level: "standard",
            pattern: "CBSE • Shadow Similarity",
            q: `A vertical pole ${hPole} m high casts a shadow ${sPole} m long while a nearby tower casts a ${sTower} m shadow. Find the tower's height.`,
            answer: `${(hPole * sTower) / sPole} m`,
            numericAnswer: (hPole * sTower) / sPole,
            solution: `Triangles formed with sun rays are AA-similar: H/${sTower} = ${hPole}/${sPole} => H = ${(hPole * sTower) / sPole} m.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c10-coord-section",
    track: "class10",
    board: "Class 10 Board Exam",
    name: "Coordinate Geometry (Axis Division Ratio, Equidistant & Parallelogram)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const m = randInt(1, 4), n = randInt(2, 5);
          const y1 = -3 * m, y2 = 3 * n;
          const x1 = 2, x2 = 2 + (m + n) * 2;
          const px = (m * x2 + n * x1) / (m + n);
          const g = gcd(m, n);
          return {
            level: "hard",
            pattern: "CBSE/ICSE PYQ • 3-Mark Axis Ratio",
            q: `Find the ratio in which the x-axis divides the line segment joining A(${x1}, ${y1}) and B(${x2}, ${y2}). Also find the point of intersection.`,
            answer: `${m / g}:${n / g}, (${px}, 0)`,
            solution: `Let ratio be k : 1. y-coord on x-axis = 0 => (k(${y2}) + ${y1})/(k+1) = 0 => k = ${-y1}/${y2} = ${m / g}/${n / g}. x = (${m * x2 + n * x1})/${m + n} = ${px}. Point (${px}, 0).`,
          };
        },
        () => {
          const p = randInt(2, 5);
          return {
            level: "hard",
            pattern: "CBSE PYQ • Equidistant Point on x-axis",
            q: `Find the point on the x-axis which is equidistant from (2, -${p}) and (-2, ${p + 4}).`,
            answer: `(${-(((p + 4) * (p + 4) - p * p) / 8)}, 0)`,
            solution: `Let P(x, 0). PA² = PB² => (x-2)² + ${p}² = (x+2)² + ${p + 4}² => -8x = ${(p + 4) * (p + 4) - p * p} => x = ${-(((p + 4) * (p + 4) - p * p) / 8)}.`,
          };
        },
        () => {
          const ax = randInt(1, 3), ay = randInt(1, 3), bx = ax + 3, by = randInt(4, 6), dx = ax + 2, dy = ay + 3;
          const cx = bx + dx - ax, cy = by + dy - ay;
          return {
            level: "hard",
            pattern: "ICSE/CBSE PYQ • 4th Vertex of Parallelogram",
            q: `If A(${ax}, ${ay}), B(${bx}, y), C(x, ${cy}), and D(${dx}, ${dy}) are vertices of parallelogram ABCD taken in order, find x and y.`,
            answer: `x = ${cx}, y = ${by}`,
            solution: `Diagonals AC & BD bisect each other: (${ax}+x)/2 = (${bx}+${dx})/2 => x = ${cx}; (${ay}+${cy})/2 = (y+${dy})/2 => y = ${by}.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c10-trig-intro",
    track: "class10",
    board: "Class 10 Board Exam",
    name: "Trigonometry (PYQ Identities, Elimination & Angle Equations)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 3-Mark Identity",
          q: "If sin θ + cos θ = √3, prove/find the exact value of tan θ + cot θ.",
          answer: "1",
          numericAnswer: 1,
          solution: "Squaring: sin²θ + cos²θ + 2sinθcosθ = 3 => 1 + 2sinθcosθ = 3 => sinθcosθ = 1. Now tanθ + cotθ = 1/(sinθcosθ) = 1.",
        }),
        () => {
          const a = randInt(2, 5), b = randInt(3, 7);
          return {
            level: "hard",
            pattern: "ICSE/CBSE PYQ • Eliminate θ",
            q: `If x = ${a} sin θ + ${b} cos θ and y = ${a} cos θ - ${b} sin θ, find the value of x² + y².`,
            answer: `${a * a + b * b}`,
            numericAnswer: a * a + b * b,
            solution: `Squaring & adding eliminates cross terms 2(${a})(${b})sinθcosθ: x² + y² = ${a}²(sin²θ+cos²θ) + ${b}²(cos²θ+sin²θ) = ${a * a + b * b}.`,
          };
        },
        () => {
          const [opp, adj, hyp] = pick([[3, 4, 5], [5, 12, 13], [8, 15, 17]]);
          const num = adj * adj + opp * hyp, den = hyp * adj, g = gcd(num, den);
          const red = den / g === 1 ? `${num / g}` : `${num / g}/${den / g}`;
          return {
            level: "standard",
            pattern: "Board PYQ • 2-Mark Ratio",
            q: `If sin θ = ${opp}/${hyp} (θ acute), evaluate cos θ + tan θ.`,
            answer: red,
            solution: `Base = ${adj}. cos θ = ${adj}/${hyp}, tan θ = ${opp}/${adj}. Sum = ${red}.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c10-heights",
    track: "class10",
    board: "Class 10 Board Exam",
    name: "Heights & Distances (Double-Angle Ships, Towers & Case Studies)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const h = pick([50, 75, 100]);
          return {
            level: "hard",
            pattern: "CBSE PYQ • 5-Mark Two Ships Depression",
            q: `As observed from the top of a ${h} m high lighthouse from sea level, the angles of depression of two ships on the same side are 30° and 45°. Find the exact distance between the two ships.`,
            answer: `${h}(√3 - 1) m`,
            solution: `Closer ship distance x = ${h}/tan45° = ${h} m. Farther ship y = ${h}/tan30° = ${h}√3 m. Separation = ${h}(√3 - 1) m.`,
          };
        },
        () => {
          const d = pick([60, 80, 100]);
          return {
            level: "hard",
            pattern: "CBSE PYQ • 5-Mark Equal Poles on Road",
            q: `Two poles of equal heights stand opposite each other on either side of a ${d} m wide road. From a point on the road between them, the angles of elevation of their tops are 60° and 30°. Find the height of each pole.`,
            answer: `${(d / 4)}√3 m`,
            solution: `h = x√3 and h = (${d}-x)/√3 => 3x = ${d} - x => x = ${d / 4} m. Height h = ${d / 4}√3 m.`,
          };
        },
        () => {
          const dist = pick([20, 30, 50]);
          return {
            level: "standard",
            pattern: "ICSE/CBSE • Elevation",
            q: `From a point ${dist} m from the base of a vertical tower, the angle of elevation of the top is 60°. Find the tower height.`,
            answer: `${dist}√3 m`,
            solution: `h = ${dist} × tan 60° = ${dist}√3 m.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c10-tangents",
    track: "class10",
    board: "Class 10 Board Exam",
    name: "Circles (Tangents, Inscribed Triangle & Quadrilateral Properties)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const [r, tang, op] = pick([[5, 12, 13], [6, 8, 10], [8, 15, 17]]);
          return {
            level: "standard",
            pattern: "CBSE/ICSE PYQ • Tangent Length",
            q: `From point P at distance ${op} cm from center O, tangent PT is drawn to a circle of radius ${r} cm. Find PT.`,
            answer: `${tang} cm`,
            numericAnswer: tang,
            solution: `PT = √(${op}² - ${r}²) = ${tang} cm.`,
          };
        },
        () => {
          const ab = randInt(8, 14), bc = randInt(8, 14), ac = randInt(8, 14);
          const s = (ab + bc + ac) / 2;
          return {
            level: "hard",
            pattern: "CBSE PYQ • 3-Mark Tangent Perimeter",
            q: `A circle touches all sides of ΔABC at P, Q, R. If AB = ${ab} cm, BC = ${bc} cm, and AC = ${ac} cm, find AP + BQ + CR.`,
            answer: `${s} cm`,
            solution: `Equal tangents from each vertex give 2(AP + BQ + CR) = Perimeter = ${ab + bc + ac}, so sum = ${s} cm.`,
          };
        },
        () => {
          const ang = pick([50, 70, 80]);
          return {
            level: "hard",
            pattern: "CBSE PYQ • 2-Mark Angle Between Tangents",
            q: `Tangents PA and PB from P to a circle with center O are inclined at ${ang}° to each other. Find ∠POA.`,
            answer: `${90 - ang / 2}°`,
            numericAnswer: 90 - ang / 2,
            solution: `∠AOB = 180° - ${ang}° = ${180 - ang}°. OP bisects ∠AOB, so ∠POA = ${90 - ang / 2}°.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c10-sector-area",
    track: "class10",
    board: "Class 10 Board Exam",
    name: "Areas Related to Circles (Minor Segment, Sector & Chord)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const r = pick([7, 14, 21]);
          const sector = (90 / 360) * (22 / 7) * r * r;
          const tri = 0.5 * r * r;
          const seg = (sector - tri).toFixed(2);
          return {
            level: "hard",
            pattern: "CBSE PYQ • 3-Mark Minor Segment",
            q: `A chord of a circle of radius ${r} cm subtends a right angle (90°) at the center. Find the area of the minor segment (π = 22/7).`,
            answer: `${seg} cm²`,
            solution: `Area = Sector (¼πr²) - Triangle (½r²) = ${sector.toFixed(2)} - ${tri.toFixed(2)} = ${seg} cm².`,
          };
        },
        () => {
          const r = pick([7, 14]), mins = pick([5, 10, 15]);
          const area = (((mins * 6) / 360) * (22 / 7) * r * r).toFixed(2);
          return {
            level: "standard",
            pattern: "CBSE PYQ • Clock Hand Area",
            q: `Minute hand of a clock is ${r} cm long. Find the area swept by it in ${mins} minutes (π = 22/7).`,
            answer: `${area} cm²`,
            solution: `Angle = ${mins * 6}°. Area = (${mins * 6}/360) × (22/7) × ${r}² = ${area} cm².`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c10-combined-solids",
    track: "class10",
    board: "Class 10 Board Exam",
    name: "Surface Areas & Volumes (Tent Canvas Cost, Rocket & Capsule PYQs)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const r = pick([7, 14]), h = pick([3, 4]), l = pick([15, 25]);
          const csa = 2 * (22 / 7) * r * h + (22 / 7) * r * l;
          const rate = 100;
          return {
            level: "hard",
            pattern: "CBSE PYQ • 5-Mark Tent Canvas + Cost",
            q: `A tent is cylindrical up to height ${h} m and conical above it. Diameter of base is ${2 * r} m and slant height of conical part is ${l} m. Find canvas area and cost at ₹${rate}/m² (π = 22/7).`,
            answer: `${csa} m², Cost ₹${csa * rate}`,
            solution: `Canvas Area = 2πrh + πrl = ${(22 / 7) * r * (2 * h + l)} m². Cost = ₹${csa * rate}.`,
          };
        },
        () => {
          const r = pick([7, 14]), h = randInt(8, 16);
          const v = ((22 / 7) * r * r * h + (2 / 3) * (22 / 7) * r * r * r).toFixed(2);
          return {
            level: "standard",
            pattern: "CBSE PYQ • Cylinder + Hemisphere Volume",
            q: `A vessel is a hollow cylinder of radius ${r} cm and height ${h} cm mounted on a hollow hemisphere of the same radius. Find its volume (π = 22/7).`,
            answer: `${v} cm³`,
            solution: `V = πr²h + (2/3)πr³ = ${v} cm³.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c10-stats-grouped",
    track: "class10",
    board: "Class 10 Board Exam",
    name: "Statistics (Missing Frequency Median/Mean & Grouped Mode)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 5-Mark Missing Frequencies",
          q: "If the median of the distribution with class intervals 0-10 (5), 10-20 (x), 20-30 (20), 30-40 (15), 40-50 (y), 50-60 (5) is 28.5 and total frequency N = 60, find x and y.",
          answer: "x = 8, y = 7",
          solution: "Sum: 45+x+y=60 => x+y=15. Median class 20-30: 28.5 = 20 + [(30 - (5+x))/20]×10 => 8.5 = (25-x)/2 => x = 8, y = 7.",
        }),
        () => {
          const f0 = randInt(8, 14), f1 = randInt(18, 25), f2 = randInt(8, 14);
          const L = pick([20, 30, 40]), h = 10;
          const mode = (L + ((f1 - f0) / (2 * f1 - f0 - f2)) * h).toFixed(2);
          return {
            level: "standard",
            pattern: "Board PYQ • 3-Mark Grouped Mode",
            q: `For a distribution, modal class is ${L}–${L + h} with f₀ = ${f0}, f₁ = ${f1}, f₂ = ${f2}. Calculate Mode.`,
            answer: `${mode}`,
            solution: `Mode = ${L} + [(${f1}-${f0})/(${2 * f1}-${f0}-${f2})]×${h} = ${mode}.`,
          };
        },
        () => {
          const mean = randInt(22, 42), median = mean + randInt(2, 5);
          return {
            level: "standard",
            pattern: "CBSE • Empirical Relation",
            q: `If Mean = ${mean} and Median = ${median}, find Mode.`,
            answer: `${3 * median - 2 * mean}`,
            numericAnswer: 3 * median - 2 * mean,
            solution: `Mode = 3(${median}) - 2(${mean}) = ${3 * median - 2 * mean}.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c10-probability",
    track: "class10",
    board: "Class 10 Board Exam",
    name: "Probability (PYQ Cards Missing, Leap Year & Two-Dice Sums)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 3-Mark Leap Year",
          q: "Find the probability that a randomly selected leap year has 53 Sundays.",
          answer: "2/7",
          solution: "A leap year has 366 days = 52 weeks + 2 extra days. Out of 7 possible pairs {(Sun,Mon), (Sat,Sun), ...}, 2 contain Sunday. P = 2/7.",
        }),
        () => ({
          level: "hard",
          pattern: "ICSE/CBSE PYQ • Modified Deck",
          q: "The king, queen, and jack of clubs are removed from a deck of 52 cards and the rest are shuffled. One card is drawn. Find probability of getting a queen.",
          answer: "3/49",
          solution: "Remaining cards = 52 - 3 = 49. Remaining queens = 4 - 1 = 3. P(Queen) = 3/49.",
        }),
        () => {
          const target = pick([7, 8, 9]);
          const fav = { 7: 6, 8: 5, 9: 4 }[target], g = gcd(fav, 36);
          return {
            level: "standard",
            pattern: "Board PYQ • Two Dice",
            q: `Two dice are thrown simultaneously. Find the probability of getting a sum of ${target}.`,
            answer: `${fav / g}/${36 / g}`,
            solution: `Favorable pairs = ${fav} out of 36 => ${fav / g}/${36 / g}.`,
          };
        },
      ], vIdx);
    },
  },

  // ==================== CLASS 11 (12 TOPICS) ====================
  {
    id: "c11-sets",
    track: "class11",
    board: "Class 11 (CBSE / ISC / State)",
    name: "Sets (Union-Intersection & Power Set)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const a = randInt(25, 45), b = randInt(20, 40), inter = randInt(8, 18);
          return {
            pattern: "CBSE/ISC • Inclusion-Exclusion",
            q: `In a survey, ${a} people like Tea, ${b} like Coffee, and ${inter} like both. How many like at least one of the two?`,
            answer: `${a + b - inter}`,
            numericAnswer: a + b - inter,
            solution: `n(T ∪ C) = ${a} + ${b} - ${inter} = ${a + b - inter}.`,
          };
        },
        () => {
          const n = randInt(3, 6);
          const ans = Math.pow(2, n);
          return {
            pattern: "Board • Power Set Cardinality",
            q: `If set A has ${n} elements, how many elements are in its power set P(A)?`,
            answer: `${ans}`,
            numericAnswer: ans,
            solution: `n[P(A)] = 2^n = 2^${n} = ${ans}.`,
          };
        },
        () => ({
          pattern: "Board • De Morgan's Law",
          q: "State De Morgan's Law for the complement of (A ∪ B)' in terms of A' and B'.",
          answer: "A' ∩ B'",
          solution: "By De Morgan's Law, (A ∪ B)' = A' ∩ B'.",
        }),
      ], vIdx);
    },
  },
  {
    id: "c11-relations",
    track: "class11",
    board: "Class 11 (CBSE / ISC / State)",
    name: "Relations & Functions (Domain, Range & Total Relations)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const k = randInt(2, 9);
          return {
            pattern: "CBSE/ISC • Domain",
            q: `Find the domain of real function f(x) = √(${k * k} - x²).`,
            answer: `[-${k}, ${k}]`,
            solution: `${k * k} - x² ≥ 0 => x² ≤ ${k * k} => x ∈ [-${k}, ${k}].`,
          };
        },
        () => {
          const m = randInt(2, 3), n = randInt(2, 4);
          return {
            pattern: "Board • Number of Relations",
            q: `If n(A) = ${m} and n(B) = ${n}, find the total number of relations from A to B.`,
            answer: `${Math.pow(2, m * n)}`,
            numericAnswer: Math.pow(2, m * n),
            solution: `n(A × B) = ${m * n}. Total subsets = 2^(${m * n}) = ${Math.pow(2, m * n)}.`,
          };
        },
        () => {
          const c = randInt(1, 7);
          return {
            pattern: "ISC • Range of Modulus",
            q: `Find the range of f(x) = -|x| + ${c} for all x ∈ R.`,
            answer: `(-∞, ${c}]`,
            solution: `Since |x| ≥ 0, -|x| ≤ 0 => -|x| + ${c} ≤ ${c}. Range is (-∞, ${c}].`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c11-trig-func",
    track: "class11",
    board: "Class 11 (CBSE / ISC / State)",
    name: "Trigonometric Functions (Radians, General Value & Identities)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const deg = pick([135, 150, 210, 240, 300, 315]);
          const g = gcd(deg, 180);
          return {
            pattern: "CBSE/ISC • Degree to Radian",
            q: `Convert ${deg}° into radian measure in terms of π.`,
            answer: `${deg / g}π/${180 / g}`,
            solution: `${deg} × π/180 = ${deg / g}π/${180 / g}.`,
          };
        },
        () => ({
          pattern: "Board • Allied Angle Value",
          q: "Find the exact value of sin(765°).",
          answer: "1/√2",
          solution: "765° = 2(360°) + 45°. So sin(765°) = sin(45°) = 1/√2.",
        }),
        () => ({
          pattern: "ISC/CBSE • Compound Angle",
          q: "Find the exact value of cos(75°) using cos(45° + 30°).",
          answer: "(√3 - 1) / (2√2)",
          solution: "cos45°cos30° - sin45°sin30° = (1/√2)(√3/2) - (1/√2)(1/2) = (√3 - 1)/(2√2).",
        }),
      ], vIdx);
    },
  },
  {
    id: "c11-complex",
    track: "class11",
    board: "Class 11 (CBSE / ISC / State)",
    name: "Complex Numbers (Modulus, Inverse & Powers of i)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const [a, b, mod] = pick([[3, 4, 5], [5, 12, 13], [6, 8, 10]]);
          return {
            pattern: "CBSE/ISC • Modulus & Inverse",
            q: `Find the modulus and multiplicative inverse of z = ${a} + ${b}i.`,
            answer: `|z| = ${mod}, z⁻¹ = (${a} - ${b}i)/${mod * mod}`,
            solution: `|z| = ${mod}. z⁻¹ = z̄/|z|² = (${a} - ${b}i)/${mod * mod}.`,
          };
        },
        () => {
          const p = pick([19, 25, 39, 43]);
          const map = { 0: "1", 1: "i", 2: "-1", 3: "-i" };
          return {
            pattern: "Board • Powers of i",
            q: `Express i^${p} in the standard form a + ib.`,
            answer: map[p % 4],
            solution: `${p} = 4(${Math.floor(p / 4)}) + ${p % 4}, so i^${p} = i^${p % 4} = ${map[p % 4]}.`,
          };
        },
        () => ({
          pattern: "ISC • Conjugate Equality",
          q: "If (x + iy)(2 - 3i) = 4 + i, find the real values of x and y.",
          answer: "x = 5/13, y = 14/13",
          solution: "x + iy = (4 + i)/(2 - 3i) = (4+i)(2+3i)/13 = (5 + 14i)/13.",
        }),
      ], vIdx);
    },
  },
  {
    id: "c11-inequalities",
    track: "class11",
    board: "Class 11 (CBSE / ISC / State)",
    name: "Linear Inequalities (Intervals & Sign Reversal)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const a = randInt(2, 6), b = randInt(1, 10), limit = randInt(2, 7);
          const c = a * limit + b;
          return {
            pattern: "CBSE • Solve for Real x",
            q: `Solve ${a}x + ${b} ≤ ${c} when x is a real number.`,
            answer: `(-∞, ${limit}]`,
            solution: `${a}x ≤ ${c - b} => x ≤ ${limit}, i.e., (-∞, ${limit}].`,
          };
        },
        () => {
          const a = randInt(2, 5), k = randInt(3, 8);
          return {
            pattern: "Board • Negative Coefficient Trap",
            q: `Solve -${a}x > ${a * k} for real x.`,
            answer: `(-∞, -${k})`,
            solution: `Dividing by negative -${a} reverses inequality: x < -${k}, i.e., (-∞, -${k}).`,
          };
        },
        () => ({
          pattern: "ISC • Marks Word Problem",
          q: "A student scored 70 and 75 in two tests. Find minimum marks in the 3rd test to average at least 60.",
          answer: "35",
          numericAnswer: 35,
          solution: "(70 + 75 + x)/3 ≥ 60 => 145 + x ≥ 180 => x ≥ 35.",
        }),
      ], vIdx);
    },
  },
  {
    id: "c11-pnc",
    track: "class11",
    board: "Class 11 (CBSE / ISC / State)",
    name: "Permutations & Combinations (nPr, nCr & Word Arrangements)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const n = randInt(6, 10), r = randInt(2, 4), ans = nCr(n, r);
          return {
            pattern: "CBSE/ISC • Combination Selection",
            q: `In how many ways can a committee of ${r} members be chosen from ${n} candidates?`,
            answer: `${ans}`,
            numericAnswer: ans,
            solution: `C(${n}, ${r}) = ${n}!/(${r}!·${n - r}!) = ${ans}.`,
          };
        },
        () => ({
          pattern: "Board • Word Arrangement",
          q: "How many distinct permutations can be formed from the letters of the word APPLE?",
          answer: "60",
          numericAnswer: 60,
          solution: "5 letters with P repeated twice: 5! / 2! = 120 / 2 = 60.",
        }),
        () => {
          const n = randInt(5, 8);
          const diag = (n * (n - 3)) / 2;
          return {
            pattern: "ISC • Polygon Diagonals",
            q: `How many diagonals does a convex polygon with ${n} sides have?`,
            answer: `${diag}`,
            numericAnswer: diag,
            solution: `Diagonals = C(${n}, 2) - ${n} = ${n}(${n}-3)/2 = ${diag}.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c11-binomial",
    track: "class11",
    board: "Class 11 (CBSE / ISC / State)",
    name: "Binomial Theorem (General Term, Middle Term & Independent Term)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const n = pick([4, 6, 8]), a = randInt(2, 3);
          const coeff = nCr(n, n / 2) * Math.pow(a, n / 2);
          return {
            pattern: "CBSE • Middle Term",
            q: `Find the coefficient of the middle term in (x + ${a})^${n}.`,
            answer: `${coeff}`,
            numericAnswer: coeff,
            solution: `Middle term T_${n / 2 + 1} has coeff C(${n}, ${n / 2})·${a}^${n / 2} = ${coeff}.`,
          };
        },
        () => {
          const n = randInt(6, 10);
          return {
            pattern: "Board • Number of Terms",
            q: `How many terms are there in the expansion of (2x - 3y)^${n}?`,
            answer: `${n + 1}`,
            numericAnswer: n + 1,
            solution: `Binomial expansion of (a+b)^n has n + 1 terms = ${n + 1}.`,
          };
        },
        () => ({
          pattern: "ISC • Term Independent of x",
          q: "Find the term independent of x in the expansion of (x² + 1/x)⁶.",
          answer: "15",
          numericAnswer: 15,
          solution: "T_(r+1) = C(6,r) x^(12-3r). Set 12 - 3r = 0 => r = 4. C(6, 4) = 15.",
        }),
      ], vIdx);
    },
  },
  {
    id: "c11-gp",
    track: "class11",
    board: "Class 11 (CBSE / ISC / State)",
    name: "Sequences & Series (GP Sum, Geometric Mean & Infinite GP)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const a = randInt(2, 5), r = pick([2, 3]), n = 5;
          const sum = (a * (Math.pow(r, n) - 1)) / (r - 1);
          return {
            pattern: "CBSE/ISC • Finite GP Sum",
            q: `Find the sum of first ${n} terms of GP: ${a}, ${a * r}, ${a * r * r}, ...`,
            answer: `${sum}`,
            numericAnswer: sum,
            solution: `S_${n} = ${a}(${r}^${n} - 1)/(${r}-1) = ${sum}.`,
          };
        },
        () => {
          const a = pick([4, 9, 16]), b = pick([9, 16, 25]);
          return {
            pattern: "Board • Geometric Mean",
            q: `Find the positive geometric mean between ${a} and ${b}.`,
            answer: `${Math.sqrt(a * b)}`,
            numericAnswer: Math.sqrt(a * b),
            solution: `GM = √(${a} × ${b}) = ${Math.sqrt(a * b)}.`,
          };
        },
        () => {
          const a = randInt(4, 12);
          return {
            pattern: "ISC • Infinite GP",
            q: `Find the sum to infinity of the GP: ${a}, ${a / 2}, ${a / 4}, ...`,
            answer: `${2 * a}`,
            numericAnswer: 2 * a,
            solution: `S_∞ = a / (1 - r) = ${a} / (1 - 1/2) = ${2 * a}.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c11-straight-lines",
    track: "class11",
    board: "Class 11 (CBSE / ISC / State)",
    name: "Straight Lines (Point-Slope, Parallel/Perpendicular & Distance)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const x1 = randInt(1, 5), y1 = randInt(1, 5), m = nonZero(-4, 4);
          return {
            pattern: "CBSE/ISC • Point-Slope Form",
            q: `Find the equation of the line passing through (${x1}, ${y1}) with slope m = ${m}.`,
            answer: `y = ${m}x ${signed(y1 - m * x1)}`,
            solution: `y - ${y1} = ${m}(x - ${x1}) => y = ${m}x ${signed(y1 - m * x1)}.`,
          };
        },
        () => {
          const m = pick([2, 3, 4]);
          return {
            pattern: "Board • Perpendicular Slope",
            q: `A line has equation ${m}x - y + 7 = 0. What is the slope of a line perpendicular to it?`,
            answer: `-1/${m}`,
            solution: `Given slope m₁ = ${m}. For perpendicular lines, m₁m₂ = -1 => m₂ = -1/${m}.`,
          };
        },
        () => ({
          pattern: "ISC • Distance from Point to Line",
          q: "Find the perpendicular distance from point (3, -5) to the line 3x - 4y - 26 = 0.",
          answer: "3/5",
          solution: "d = |3(3) - 4(-5) - 26| / √(3² + (-4)²) = |9 + 20 - 26| / 5 = 3/5.",
        }),
      ], vIdx);
    },
  },
  {
    id: "c11-conics",
    track: "class11",
    board: "Class 11 (CBSE / ISC / State)",
    name: "Conic Sections (Circle, Parabola Focus & Ellipse Eccentricity)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const h = nonZero(-5, 5), k = nonZero(-5, 5), r = randInt(3, 8);
          return {
            pattern: "CBSE/ISC • Circle Center & Radius",
            q: `Find the center and radius of circle (x ${signed(-h)})² + (y ${signed(-k)})² = ${r * r}.`,
            answer: `(${h}, ${k}), r = ${r}`,
            solution: `Center (${h}, ${k}), Radius √${r * r} = ${r}.`,
          };
        },
        () => {
          const a = randInt(2, 6);
          return {
            pattern: "Board • Parabola Focus & Latus Rectum",
            q: `For the parabola y² = ${4 * a}x, find the coordinates of its focus and length of latus rectum.`,
            answer: `Focus (${a}, 0), Latus Rectum = ${4 * a}`,
            solution: `Comparing with y² = 4ax gives a = ${a}, Focus = (${a}, 0), Latus rectum = 4a = ${4 * a}.`,
          };
        },
        () => ({
          pattern: "ISC • Ellipse Eccentricity",
          q: "Find the eccentricity of the ellipse x²/25 + y²/9 = 1.",
          answer: "4/5",
          solution: "a = 5, b = 3 => c = √(25 - 9) = 4. Eccentricity e = c/a = 4/5.",
        }),
      ], vIdx);
    },
  },
  {
    id: "c11-limits",
    track: "class11",
    board: "Class 11 (CBSE / ISC / State)",
    name: "Limits & Derivatives (Algebraic, Trig Limits & Product Rule)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const a = randInt(2, 5), n = randInt(3, 5), ans = n * Math.pow(a, n - 1);
          return {
            pattern: "CBSE/ISC • Standard Algebraic Limit",
            q: `Evaluate: lim(x → ${a}) (x^${n} - ${Math.pow(a, n)}) / (x - ${a}).`,
            answer: `${ans}`,
            numericAnswer: ans,
            solution: `Formula n·a^(n-1) = ${n}·${a}^${n - 1} = ${ans}.`,
          };
        },
        () => {
          const a = randInt(3, 7), b = randInt(2, 5);
          return {
            pattern: "Board • Trig Limit",
            q: `Evaluate: lim(x → 0) sin(${a}x) / (${b}x).`,
            answer: `${a / gcd(a, b)}/${b / gcd(a, b)}`,
            solution: `lim(x→0) [sin(${a}x)/(${a}x)] · (${a}/${b}) = ${a}/${b}.`,
          };
        },
        () => {
          const k = randInt(2, 5);
          return {
            pattern: "ISC • Derivative",
            q: `Find the derivative of f(x) = ${k}x³ - 4x + 9 at x = 2.`,
            answer: `${12 * k - 4}`,
            numericAnswer: 12 * k - 4,
            solution: `f'(x) = ${3 * k}x² - 4 => f'(2) = ${3 * k}(4) - 4 = ${12 * k - 4}.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c11-variance",
    track: "class11",
    board: "Class 11 (CBSE / ISC / State)",
    name: "Statistics (Mean Deviation, Variance & Standard Deviation)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const m = randInt(5, 15), d = pick([2, 3, 4]);
          const varVal = ((2 * d * d) / 3).toFixed(2);
          return {
            pattern: "CBSE • Variance",
            q: `Find the variance of the observations: ${m - d}, ${m}, ${m + d}.`,
            answer: `${varVal}`,
            solution: `Mean = ${m}. Deviations: -${d}, 0, +${d}. σ² = (${d * d} + 0 + ${d * d})/3 = ${varVal}.`,
          };
        },
        () => {
          const sd = randInt(4, 9);
          return {
            pattern: "Board • Scaling Property of SD",
            q: `If the standard deviation of a dataset is ${sd} and every observation is multiplied by 3, what is the new standard deviation?`,
            answer: `${3 * sd}`,
            numericAnswer: 3 * sd,
            solution: `Multiplying each observation by k multiplies SD by |k|: 3 × ${sd} = ${3 * sd}.`,
          };
        },
        () => ({
          pattern: "ISC • Mean Deviation",
          q: "Find the mean deviation about the mean for the numbers 4, 7, 8, 9, 12.",
          answer: "2",
          numericAnswer: 2,
          solution: "Mean = 40/5 = 8. |4-8|+|7-8|+|8-8|+|9-8|+|12-8| = 4+1+0+1+4 = 10. MD = 10/5 = 2.",
        }),
      ], vIdx);
    },
  },

  // ==================== CLASS 12 BOARD EXAM (13 TOPICS — CBSE/ISC PYQ RIGOR) ====================
  {
    id: "c12-relations",
    track: "class12",
    board: "Class 12 Board Exam",
    name: "Relations & Functions (Equivalence, One-One & Onto)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 5-Mark Equivalence + Class",
          q: "Let R be the relation on N × N defined by (a, b) R (c, d) iff a + d = b + c. Prove R is an equivalence relation and find the equivalence class [(2, 5)].",
          answer: "{(1,4), (2,5), (3,6), ...}",
          solution: "Reflexive: a+b=b+a. Symmetric: a+d=b+c => c+b=d+a. Transitive: (a+d)+(c+f)=(b+c)+(d+e) => a+f=b+e. For (2,5), 2+d=5+c => d-c=3: {(1,4), (2,5), (3,6), ...}.",
        }),
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 3-Mark Bijectivity f(x) = x/(x-2)",
          q: "Show whether f : R − {2} → R − {1} defined by f(x) = (x - 1)/(x - 2) is bijective (one-one and onto).",
          answer: "Yes, Bijective",
          solution: "f(x₁)=f(x₂) => (x₁-1)(x₂-2)=(x₂-1)(x₁-2) => x₁=x₂ (one-one). Solving y=(x-1)/(x-2) gives x=(2y-1)/(y-1) ∈ R−{2} for all y ≠ 1 (onto).",
        }),
        () => {
          const n = randInt(3, 5), ans = fact(n);
          return {
            level: "standard",
            pattern: "Board • Bijections Count",
            q: `Set A has ${n} distinct elements. How many bijective functions exist from A onto A?`,
            answer: `${ans}`,
            numericAnswer: ans,
            solution: `Number of bijections = ${n}! = ${ans}.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c12-inv-trig",
    track: "class12",
    board: "Class 12 Board Exam",
    name: "Inverse Trigonometric Functions (Simplification & Principal Values)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "CBSE/ISC PYQ • 3-Mark Simplification",
          q: "Simplify in simplest form:  tan⁻¹[(cos x - sin x) / (cos x + sin x)], where -π/4 < x < 3π/4.",
          answer: "π/4 - x",
          solution: "Divide numerator & denominator by cos x: tan⁻¹[(1 - tan x)/(1 + tan x)] = tan⁻¹(tan(π/4 - x)) = π/4 - x.",
        }),
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 2-Mark Domain & Range",
          q: "Find the principal value of sin⁻¹(sin(3π/5)) + cos⁻¹(cos(7π/6)).",
          answer: "37π/30",
          solution: "sin(3π/5) = sin(2π/5) ∈ [-π/2, π/2] => 2π/5. cos(7π/6) = cos(5π/6) ∈ [0, π] => 5π/6. Sum = 2π/5 + 5π/6 = 37π/30.",
        }),
        () => ({
          level: "standard",
          pattern: "Board • Principal Value",
          q: "Evaluate tan⁻¹(√3) - sec⁻¹(-2).",
          answer: "-π/3",
          solution: "π/3 - (π - π/3) = π/3 - 2π/3 = -π/3.",
        }),
      ], vIdx);
    },
  },
  {
    id: "c12-matrices",
    track: "class12",
    board: "Class 12 Board Exam",
    name: "Matrices (Polynomial Matrix Equations, A⁻¹ & Symmetric Decomposition)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 5-Mark Matrix Equation -> A⁻¹",
          q: "If A = [[3, 1], [-1, 2]] satisfies A² - 5A + 7I = O, use this equation to find A⁻¹.",
          answer: "(1/7)[[2, -1], [1, 3]]",
          solution: "Multiply A² - 5A + 7I = O by A⁻¹: A - 5I + 7A⁻¹ = O => A⁻¹ = (1/7)(5I - A) = (1/7)[[2, -1], [1, 3]].",
        }),
        () => {
          const a = randInt(2, 5), b = randInt(1, 4), c = randInt(1, 4), d = randInt(2, 5);
          return {
            level: "hard",
            pattern: "ISC/CBSE PYQ • Symmetric + Skew-Symmetric",
            q: `Express A = [[${a}, ${b}], [${c}, ${d}]] as the sum of a symmetric matrix P and a skew-symmetric matrix Q. Give Q.`,
            answer: `[[0, ${(b - c) / 2}], [${(c - b) / 2}, 0]]`,
            solution: `P = ½(A + Aᵀ) and Q = ½(A - Aᵀ) = [[0, ${(b - c) / 2}], [${(c - b) / 2}, 0]].`,
          };
        },
        () => ({
          level: "standard",
          pattern: "CBSE • Skew-Symmetric Property",
          q: "If A = [[0, a, -3], [2, 0, -1], [b, 1, 0]] is skew-symmetric, find the values of a and b.",
          answer: "a = -2, b = 3",
          solution: "For skew-symmetric matrix, Aᵀ = -A => a = -2 and b = 3.",
        }),
      ], vIdx);
    },
  },
  {
    id: "c12-determinants",
    track: "class12",
    board: "Class 12 Board Exam",
    name: "Determinants (System AX = B, |kA| & |adj A|)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 5-Mark Linear System AX = B",
          q: "Using matrix method, solve the system: 2x + 3y + 3z = 5,  x - 2y + z = -4,  3x - y - 2z = 3.",
          answer: "x = 1, y = 2, z = -1",
          solution: "|A| = 2(5) - 3(-5) + 3(5) = 40 ≠ 0. Compute adj(A), then X = A⁻¹B gives x = 1, y = 2, z = -1.",
        }),
        () => {
          const det = randInt(3, 8), k = randInt(2, 3);
          return {
            level: "hard",
            pattern: "CBSE PYQ • |k · adj A| (3×3)",
            q: `If A is a square matrix of order 3 such that |A| = ${det}, find |${k} · adj(A)|.`,
            answer: `${Math.pow(k, 3) * det * det}`,
            numericAnswer: Math.pow(k, 3) * det * det,
            solution: `For order 3: |${k} adj(A)| = ${k}³ |adj(A)| = ${Math.pow(k, 3)} · |A|² = ${Math.pow(k, 3)} × ${det * det} = ${Math.pow(k, 3) * det * det}.`,
          };
        },
        () => {
          const k = randInt(2, 6);
          return {
            level: "standard",
            pattern: "ISC • Singular Matrix",
            q: `Find x if matrix [[x, ${k}], [${2 * k}, ${k}]] is singular.`,
            answer: `${2 * k}`,
            numericAnswer: 2 * k,
            solution: `det = 0 => ${k}x - ${2 * k * k} = 0 => x = ${2 * k}.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c12-continuity",
    track: "class12",
    board: "Class 12 Board Exam",
    name: "Continuity & Differentiability (Two-Unknown Continuity, Parametric & Second-Order)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 3-Mark Parametric d²y/dx²",
          q: "If x = a(cos t + t sin t) and y = a(sin t - t cos t), find dy/dx at t = π/4.",
          answer: "1",
          numericAnswer: 1,
          solution: "dx/dt = at cos t, dy/dt = at sin t => dy/dx = tan t. At t = π/4, dy/dx = tan(π/4) = 1.",
        }),
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 5-Mark Two-Point Continuity (a, b)",
          q: "Find a and b such that f(x) = 5 (x ≤ 2), ax + b (2 < x < 10), and 21 (x ≥ 10) is continuous everywhere.",
          answer: "a = 2, b = 1",
          solution: "Continuity at x=2: 2a+b = 5. Continuity at x=10: 10a+b = 21. Subtracting: 8a = 16 => a = 2, b = 1.",
        }),
        () => ({
          level: "hard",
          pattern: "ISC/CBSE PYQ • Logarithmic Differentiation",
          q: "If y = (sin x)^x, find dy/dx in terms of y, x, sin x, and cos x.",
          answer: "(sin x)^x [x cot x + ln(sin x)]",
          solution: "ln y = x ln(sin x). Differentiate: (1/y)(dy/dx) = x cot x + ln(sin x) => dy/dx = (sin x)^x [x cot x + ln(sin x)].",
        }),
      ], vIdx);
    },
  },
  {
    id: "c12-aod",
    track: "class12",
    board: "Class 12 Board Exam",
    name: "Applications of Derivatives (Cone/Cylinder Maxima, Ladder Rates & Intervals)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 5-Mark Cone Maxima",
          q: "Show/find the semi-vertical angle α of a right circular cone of given slant height l and maximum volume.",
          answer: "tan⁻¹(√2)",
          solution: "V = (1/3)π l³ sin²α cos α. Setting dV/dα = 0 gives tan²α = 2 => α = tan⁻¹(√2).",
        }),
        () => {
          const R = pick([4, 6, 8]);
          return {
            level: "hard",
            pattern: "CBSE PYQ • 5-Mark Inscribed Rectangle",
            q: `Find the area of the largest rectangle that can be inscribed in a circle of radius ${R} cm.`,
            answer: `${2 * R * R} cm²`,
            numericAnswer: 2 * R * R,
            solution: `Maximum rectangle inscribed in a circle is a square of diagonal 2R, so area = (2R)² / 2 = 2R² = ${2 * R * R} cm².`,
          };
        },
        () => {
          const r = randInt(4, 9), dr = randInt(2, 4);
          return {
            level: "standard",
            pattern: "Board PYQ • Rate of Change",
            q: `Radius of a spherical balloon increases at ${dr} cm/s. Find rate of increase of surface area when r = ${r} cm (in terms of π).`,
            answer: `${8 * r * dr}π cm²/s`,
            solution: `S = 4πr² => dS/dt = 8πr(dr/dt) = ${8 * r * dr}π cm²/s.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c12-integrals",
    track: "class12",
    board: "Class 12 Board Exam",
    name: "Integrals (King's Property PYQs, Partial Fractions & Special Forms)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 5-Mark King's Property",
          q: "Evaluate:  ∫(0 to π) [x sin x / (1 + cos² x)] dx.",
          answer: "π²/4",
          solution: "Using ∫(0 to a) f(x)dx = ∫(0 to a) f(a-x)dx: 2I = π ∫(0 to π) [sin x / (1 + cos² x)] dx. Put cos x = t => 2I = π[tan⁻¹(1) - tan⁻¹(-1)] = π²/2 => I = π²/4.",
        }),
        () => ({
          level: "hard",
          pattern: "CBSE/ISC PYQ • 5-Mark Log Trig Integral",
          q: "Evaluate:  ∫(0 to π/4) ln(1 + tan x) dx.",
          answer: "(π/8) ln 2",
          solution: "Apply f(π/4 - x): tan(π/4 - x) = (1 - tan x)/(1 + tan x), so 1 + tan(π/4 - x) = 2/(1 + tan x). Adding gives 2I = ∫(0 to π/4) ln 2 dx => I = (π/8) ln 2.",
        }),
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 3-Mark Partial Fractions",
          q: "Evaluate:  ∫ [1 / (x(x⁴ + 1))] dx.",
          answer: "(1/4) ln |x⁴ / (x⁴ + 1)| + C",
          solution: "Multiply top & bottom by x³ and put x⁴ = t (4x³ dx = dt): ¼ ∫ [1 / (t(t+1))] dt = ¼ ln|t/(t+1)| + C.",
        }),
      ], vIdx);
    },
  },
  {
    id: "c12-aoi",
    track: "class12",
    board: "Class 12 Board Exam",
    name: "Applications of Integrals (Parabola-Line, Two Circles & Ellipse)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 5-Mark Ellipse Area",
          q: "Using integration, find the total area enclosed by the ellipse x²/16 + y²/9 = 1.",
          answer: "12π sq. units",
          solution: "Area = 4 ∫(0 to 4) (3/4)√(16 - x²) dx = 3 [ (x/2)√(16-x²) + 8 sin⁻¹(x/4) ](0 to 4) = 12π sq. units.",
        }),
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 5-Mark Line & Parabola",
          q: "Find the area bounded by the parabola y = x² and the line y = x + 2.",
          answer: "9/2 sq. units",
          solution: "Intersections: x² = x + 2 => x = -1, 2. Area = ∫(-1 to 2) (x + 2 - x²) dx = 9/2 sq. units.",
        }),
        () => {
          const r = randInt(3, 6);
          return {
            level: "standard",
            pattern: "Board • Quadrant Area",
            q: `Find the area of circle x² + y² = ${r * r} in the first quadrant using integration.`,
            answer: `${r * r}π/4 sq. units`,
            solution: `∫(0 to ${r}) √(${r * r} - x²) dx = ${r * r}π/4 sq. units.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c12-diff-eq",
    track: "class12",
    board: "Class 12 Board Exam",
    name: "Differential Equations (Linear IF, Homogeneous & Particular Solution)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 5-Mark Linear DE + Particular Sol",
          q: "Solve the differential equation: (1 + x²) dy/dx + 2xy = 4x², given that y = 0 when x = 0.",
          answer: "y(1 + x²) = (4/3)x³",
          solution: "Divide by (1+x²): P = 2x/(1+x²), IF = e^(∫ P dx) = 1 + x². Solution: y(1+x²) = ∫ 4x² dx = (4/3)x³ + C. At (0,0), C = 0.",
        }),
        () => ({
          level: "hard",
          pattern: "ISC/CBSE PYQ • Homogeneous DE",
          q: "Find the general solution of x(dy/dx) = y + x tan(y/x).",
          answer: "sin(y/x) = Cx",
          solution: "Put y = vx => v + x(dv/dx) = v + tan v => cot v dv = dx/x => ln|sin(y/x)| = ln|Cx| => sin(y/x) = Cx.",
        }),
        () => {
          const p = randInt(2, 4), q = randInt(2, 5);
          return {
            level: "standard",
            pattern: "CBSE • Order & Degree",
            q: `Find order and degree of (d²y/dx²)^${p} + (dy/dx)^${q} + sin(y) = 0.`,
            answer: `Order 2, Degree ${p}`,
            solution: `Highest derivative is d²y/dx² (Order 2); its exponent is ${p} (Degree ${p}).`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c12-vectors",
    track: "class12",
    board: "Class 12 Board Exam",
    name: "Vector Algebra (Triangle Area, Unit Perpendicular & Zero-Sum Identity)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 3-Mark Unit Vector (a + b) & (a - b)",
          q: "Find a unit vector perpendicular to both (a + b) and (a - b), where a = i + j + k and b = i + 2j + 3k.",
          answer: "(-i + 2j - k)/√6",
          solution: "a+b = 2i+3j+4k, a-b = -j-2k. Cross product = -2i + 4j - 2k, magnitude = 2√6 => unit vector = (-i + 2j - k)/√6.",
        }),
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 3-Mark |a|+|b|+|c| Zero Sum",
          q: "If unit vectors a, b, c satisfy a + b + c = 0, find the value of a·b + b·c + c·a.",
          answer: "-3/2",
          numericAnswer: -1.5,
          solution: "|a+b+c|² = 0 => |a|²+|b|²+|c|² + 2(a·b+b·c+c·a) = 0 => 3 + 2S = 0 => S = -3/2.",
        }),
        () => {
          const k = randInt(2, 6);
          return {
            level: "standard",
            pattern: "Board • Orthogonal Parameter",
            q: `Find λ if a = 2i + λj + k and b = i - 2j + ${2 * k}k are perpendicular.`,
            answer: `${k + 1}`,
            numericAnswer: k + 1,
            solution: `2(1) - 2λ + ${2 * k} = 0 => λ = ${k + 1}.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c12-3d",
    track: "class12",
    board: "Class 12 Board Exam",
    name: "3D Geometry (Shortest Distance Between Skew Lines & Foot of Perpendicular)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 5-Mark Skew Lines Distance",
          q: "Find the shortest distance between skew lines r = (i + 2j + k) + λ(i - j + k) and r = (2i - j - k) + μ(2i + j + 2k).",
          answer: "3√2 / 2",
          solution: "a₂-a₁ = i-3j-2k, b₁×b₂ = -3i+0j+3k (|b₁×b₂| = 3√2). SD = |(a₂-a₁)·(b₁×b₂)| / |b₁×b₂| = |-3-6| / (3√2) = 3/√2 = 3√2/2.",
        }),
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 5-Mark Foot of Perpendicular",
          q: "Find the coordinates of the foot of the perpendicular drawn from P(0, 2, 3) to the line (x + 3)/5 = (y - 1)/2 = (z + 4)/3.",
          answer: "(2, 3, -1)",
          solution: "General point Q(5λ-3, 2λ+1, 3λ-4). PQ ⊥ (5,2,3) => 5(5λ-3)+2(2λ-1)+3(3λ-7)=0 => 38λ = 38 => λ = 1 => Q(2, 3, -1).",
        }),
        () => {
          const [a, b, c, mag] = pick([[1, 2, 2, 3], [2, 3, 6, 7]]);
          return {
            level: "standard",
            pattern: "Board • Direction Cosines",
            q: `Find the direction cosines of a line with direction ratios ${a}, ${b}, ${c}.`,
            answer: `${a}/${mag}, ${b}/${mag}, ${c}/${mag}`,
            solution: `Divide by √(${a}²+${b}²+${c}²) = ${mag}.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c12-lpp",
    track: "class12",
    board: "Class 12 Board Exam",
    name: "Linear Programming (Multi-Constraint Corner Points & Unbounded Check)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 5-Mark LPP Constraints",
          q: "Maximize Z = 4x + y subject to constraints: x + y ≤ 50, 3x + y ≤ 90, x ≥ 0, y ≥ 0.",
          answer: "120 at (30, 0)",
          solution: "Corner points of bounded region: (0,0)->0, (0,50)->50, (20,30)->110, (30,0)->120. Max Z = 120 at (30, 0).",
        }),
        () => {
          const c1 = randInt(3, 7), c2 = randInt(4, 9), xm = randInt(3, 6), ym = randInt(3, 6);
          const zMax = Math.max(c1 * xm, c2 * ym, c1 * (xm - 1) + c2 * (ym - 1));
          return {
            level: "standard",
            pattern: "Board • Corner-Point Optimization",
            q: `Maximize Z = ${c1}x + ${c2}y on feasible corners (0,0), (${xm},0), (0,${ym}), (${xm - 1},${ym - 1}).`,
            answer: `${zMax}`,
            numericAnswer: zMax,
            solution: `Evaluating Z at each corner yields maximum ${zMax}.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "c12-bayes",
    track: "class12",
    board: "Class 12 Board Exam",
    name: "Probability (Bayes' Theorem Case Studies & Probability Distribution)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 5-Mark Bayes' Theorem (Bag Selection)",
          q: "Bag I contains 3 red and 4 black balls while Bag II contains 5 red and 6 black balls. One ball is drawn at random from one of the bags and found to be red. Find the probability that it was drawn from Bag II.",
          answer: "35/68",
          solution: "P(B₂|R) = [(1/2)(5/11)] / [(1/2)(3/7) + (1/2)(5/11)] = (5/11)/(68/77) = 35/68.",
        }),
        () => ({
          level: "hard",
          pattern: "CBSE Case Study • 4-Mark Factory Bayes",
          q: "Machines A and B manufacture 60% and 40% of bolts respectively, with 2% and 1% defective rates. A randomly selected bolt is found defective. Find probability it was produced by Machine B.",
          answer: "1/4 (0.25)",
          solution: "P(B|D) = (0.40 × 0.01) / (0.60 × 0.02 + 0.40 × 0.01) = 0.004 / 0.016 = 1/4.",
        }),
        () => ({
          level: "hard",
          pattern: "ISC/CBSE PYQ • Independent Solving",
          q: "Probability of solving a specific problem independently by A and B are 1/2 and 1/3 respectively. If both try independently, find the probability that the problem is solved.",
          answer: "2/3",
          solution: "P(solved) = 1 - P(neither solves) = 1 - (1 - 1/2)(1 - 1/3) = 1 - 1/3 = 2/3.",
        }),
      ], vIdx);
    },
  },

  // ==================== US SAT / AP / COLLEGE & BUSINESS MATH (10 TOPICS — HARD MODULE 2 & AP LEVEL) ====================
  {
    id: "us-sat-linear",
    track: "us",
    board: "Digital SAT Math",
    name: "SAT Linear Systems, Infinite/No-Solution Bounds & Perpendicular Lines",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "SAT Hard Module 2 • Infinite Solutions",
          q: "In the system ax + 3y = 12 and 8x + (a + 2)y = b, where a > 0, if the system has infinitely many solutions, what is the value of a + b?",
          answer: "28",
          numericAnswer: 28,
          steps: [
            "Recall the condition for infinitely many solutions of two linear equations A₁x + B₁y = C₁ and A₂x + B₂y = C₂: A₁/A₂ = B₁/B₂ = C₁/C₂.",
            "Set the x and y coefficient ratios equal: a / 8 = 3 / (a + 2).",
            "Cross-multiply to form a quadratic: a(a + 2) = 24 => a² + 2a - 24 = 0 => (a + 6)(a - 4) = 0.",
            "Since a > 0 is given, a = 4. Now match the constant ratio: 4 / 8 = 12 / b => 1/2 = 12 / b => b = 24.",
            "Compute final sum: a + b = 4 + 24 = 28.",
          ],
          solution: "Using A₁/A₂ = B₁/B₂ = C₁/C₂ gives a = 4 (a > 0) and b = 24, so a + b = 28.",
        }),
        () => {
          const k = randInt(2, 5);
          return {
            level: "hard",
            pattern: "SAT Hard Module 2 • Perpendicular Parameter",
            q: `Line m is perpendicular to 3x - 5y = 15 and passes through (6, -2). If point (${6 + 3 * k}, p) lies on line m, what is p?`,
            answer: `${-2 - 5 * k}`,
            numericAnswer: -2 - 5 * k,
            solution: `Slope of 3x-5y=15 is 3/5, so perpendicular slope = -5/3. Over Δx = ${3 * k}, Δy = (-5/3)(${3 * k}) = ${-5 * k} => p = -2 ${signed(-5 * k)} = ${-2 - 5 * k}.`,
          };
        },
        () => {
          const m = randInt(2, 6), x = randInt(2, 7), b = randInt(1, 9);
          return {
            level: "standard",
            pattern: "SAT • Linear Intercept",
            q: `In the xy-plane, line l passes through (${x}, ${m * x + b}) and has slope ${m}. What is its y-intercept?`,
            answer: `${b}`,
            numericAnswer: b,
            solution: `${m * x + b} = ${m}(${x}) + b => b = ${b}.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "us-sat-quad",
    track: "us",
    board: "Digital SAT Math",
    name: "SAT Quadratics, Discriminant Constants & Vertex-to-Roots",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "SAT Hard Module 2 • Vertex + Point -> Product of Roots",
          q: "A quadratic function f(x) = a(x - h)² + k has vertex (3, -8) and passes through (5, 4). What is the product of the x-intercepts of f(x)?",
          answer: "19/3",
          steps: [
            "Substitute vertex (h, k) = (3, -8) into vertex form: f(x) = a(x - 3)² - 8.",
            "Plug in the given point (5, 4) to solve for leading coefficient a: 4 = a(5 - 3)² - 8 => 12 = 4a => a = 3.",
            "Expand f(x) into standard form Ax² + Bx + C: f(x) = 3(x² - 6x + 9) - 8 = 3x² - 18x + 27 - 8 = 3x² - 18x + 19.",
            "By Vieta's formulas, the product of the x-intercepts (roots) is C / A = 19 / 3.",
          ],
          solution: "Vertex form yields a = 3, standard form 3x² - 18x + 19, and product of roots c/a = 19/3.",
        }),
        () => {
          const r = randInt(2, 5);
          const sum = 4 * r, k = 3 * r * r;
          return {
            level: "hard",
            pattern: "SAT Hard Module 2 • Ratio of Roots",
            q: `For the quadratic equation x² - ${sum}x + k = 0, one solution is 3 times the other. What is the value of k?`,
            answer: `${k}`,
            numericAnswer: k,
            solution: `Let roots be r and 3r. Sum = 4r = ${sum} => r = ${r}, so roots are ${r} and ${3 * r}. k = ${r} × ${3 * r} = ${k}.`,
          };
        },
        () => {
          const h = randInt(2, 7), k = nonZero(-8, 8);
          return {
            level: "standard",
            pattern: "SAT • Vertex Minimum",
            q: `The function f(x) = 2(x - ${h})² ${signed(k)} attains its minimum at x = h. What is the minimum value of f(x)?`,
            answer: `${k}`,
            numericAnswer: k,
            solution: `Minimum value of a(x - h)² + k (a > 0) is k = ${k}.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "us-ap-calc",
    track: "us",
    board: "AP Calculus AB/BC",
    name: "AP Calculus (Second FTC, Related Rates & Closed-Interval Extrema)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "AP Calc • Second FTC + Chain Rule",
          q: "Let g(x) = ∫(1 to x²) (3t² - 2t) dt. Find the exact value of g'(2).",
          answer: "160",
          numericAnswer: 160,
          steps: [
            "Apply the Second Fundamental Theorem of Calculus: d/dx ∫(a to u(x)) f(t) dt = f(u(x)) · u'(x).",
            "Here f(t) = 3t² - 2t and upper limit u(x) = x², whose derivative is u'(x) = 2x.",
            "Therefore g'(x) = [3(x²)² - 2(x²)] · (2x) = (3x⁴ - 2x²) · 2x.",
            "Evaluate at x = 2: g'(2) = [3(16) - 2(4)] · (4) = (48 - 8) · 4 = 40 × 4 = 160.",
          ],
          solution: "By FTC Part 2 & Chain Rule: g'(x) = (3x⁴ - 2x²)(2x), so g'(2) = 40 × 4 = 160.",
        }),
        () => ({
          level: "hard",
          pattern: "AP Calc • Related Rates (13-ft Ladder)",
          q: "A 13-ft ladder leans against a vertical wall. When the bottom is 5 ft from the wall and sliding away at 2 ft/s, at what rate (in ft/s) is the top sliding down?",
          answer: "-5/6 ft/s",
          solution: "x² + y² = 169. At x=5, y=12. Differentiate: 2x(dx/dt) + 2y(dy/dt) = 0 => 5(2) + 12(dy/dt) = 0 => dy/dt = -5/6 ft/s.",
        }),
        () => ({
          level: "hard",
          pattern: "AP Calc • Absolute Extrema on [-3, 3]",
          q: "Find the absolute maximum value of f(x) = x³ - 12x + 5 on the closed interval [-3, 3].",
          answer: "21",
          numericAnswer: 21,
          solution: "f'(x) = 3x² - 12 = 0 => critical points x = ±2. Check endpoints & criticals: f(-3)=14, f(-2)=21, f(2)=-11, f(3)=-4. Absolute max = 21.",
        }),
      ], vIdx);
    },
  },
  {
    id: "us-ap-stats",
    track: "us",
    board: "AP Statistics",
    name: "AP Statistics (Normal Symmetry, Sampling SE & Sample Size ME)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "AP Stats • Normal Symmetry + 68-95-99.7",
          q: "In a Normal distribution N(μ, σ²), P(X < 62) = 0.16 and P(X > 78) = 0.16. Find μ and σ.",
          answer: "μ = 70, σ = 8",
          solution: "By symmetry, μ = (62 + 78)/2 = 70. Since 68% lies within μ ± σ, 16% lies in each tail beyond 1σ => σ = 78 - 70 = 8.",
        }),
        () => ({
          level: "hard",
          pattern: "AP Stats • Sampling Distribution SE",
          q: "A manufacturing process has true defect proportion p = 0.20. For random samples of size n = 100, find the standard error of sample proportion p̂.",
          answer: "0.04",
          numericAnswer: 0.04,
          solution: "SE(p̂) = √[p(1-p)/n] = √[(0.20 × 0.80)/100] = √0.0016 = 0.04.",
        }),
        () => ({
          level: "standard",
          pattern: "AP Stats • Margin of Error Scaling",
          q: "To reduce a confidence interval's margin of error by a factor of 3 (at the same confidence level), by what factor must sample size n increase?",
          answer: "9",
          numericAnswer: 9,
          solution: "ME ∝ 1/√n, so dividing ME by 3 requires multiplying n by 3² = 9.",
        }),
      ], vIdx);
    },
  },

  // ==================== GLOBAL QUANTITATIVE & FINANCIAL APTITUDE (6 TOPICS — SAT/QUANT RIGOR) ====================
  {
    id: "gl-percent",
    track: "global",
    board: "SAT Quant & Business",
    name: "Percentages, Successive Change & Profit Margin",
    generate(sym = "$", vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "SAT Hard • Reverse Percent Trap",
          q: "An investment increases by 25% in Year 1 and then decreases by p% in Year 2, ending 5% higher than its original value. What is p?",
          answer: "16%",
          numericAnswer: 16,
          solution: "1.25 × (1 - p/100) = 1.05 => 1 - p/100 = 1.05 / 1.25 = 0.84 => p = 16%.",
        }),
        () => {
          const base = randInt(5, 20) * 20, pct = pick([15, 20, 25]);
          const net = base * (1 - pct / 100);
          return {
            level: "standard",
            pattern: "Business • Margin & Discount",
            q: `An item listed at ${sym}${base} is discounted by ${pct}%, then taxed at 10%. Find the final invoice price.`,
            answer: `${sym}${(net * 1.1).toFixed(2)}`,
            solution: `After ${pct}% discount: ${sym}${net.toFixed(2)}. Add 10% tax: ${sym}${(net * 1.1).toFixed(2)}.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "gl-compound",
    track: "global",
    board: "SAT Quant & Finance",
    name: "Compound Interest, Quarterly Exponent & Effective Yield",
    generate(sym = "$", vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "SAT Hard • Quarterly Compounding Exponent",
          q: `An account models balance as B(t) = 2500(1.015)^(4t), where t is in years. What is the nominal annual interest rate compounded quarterly?`,
          answer: "6%",
          numericAnswer: 6,
          solution: "Quarterly factor 1 + r/4 = 1.015 => r/4 = 0.015 => nominal annual rate r = 4 × 1.5% = 6%.",
        }),
        () => {
          const p = pick([1000, 2000, 5000]), r = pick([8, 10]), amt = p * Math.pow(1 + r / 100, 2);
          return {
            level: "standard",
            pattern: "Finance • Compound Amount",
            q: `Find the compound amount on ${sym}${p} at ${r}% p.a. compounded annually for 2 years.`,
            answer: `${sym}${amt.toFixed(2)}`,
            solution: `A = ${p}(1 + ${r}/100)² = ${sym}${amt.toFixed(2)}.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "gl-ratio",
    track: "global",
    board: "SAT Quant & Aptitude",
    name: "Ratios, Mixture Concentration & Weighted Rates",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "SAT Hard • Mixture Concentration",
          q: "How many liters of a 40% saline solution must be added to 30 liters of a 10% saline solution to obtain a 20% saline solution?",
          answer: "15 liters",
          numericAnswer: 15,
          solution: "0.40x + 0.10(30) = 0.20(30 + x) => 0.4x + 3 = 6 + 0.2x => 0.2x = 3 => x = 15 liters.",
        }),
        () => {
          const a = randInt(2, 5), b = randInt(3, 7), k = randInt(5, 15);
          const total = (a + b) * k;
          return {
            level: "standard",
            pattern: "Aptitude • Proportional Split",
            q: `Divide ${total} units in the ratio ${a} : ${b}. Find the larger share.`,
            answer: `${Math.max(a, b) * k}`,
            numericAnswer: Math.max(a, b) * k,
            solution: `1 part = ${k}. Larger share = ${Math.max(a, b) * k}.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "gl-exponential",
    track: "global",
    board: "SAT Quant & Modeling",
    name: "Exponential Growth, Decay & Period Scaling",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "SAT Hard • Period Conversion",
          q: "A substance decays by 20% every 6 hours. If initial mass is 500 g, which model gives mass M(h) after h hours, and what is M(12)?",
          answer: "500(0.8)^(h/6); 320 g",
          solution: "Every 6 hours multiply by 0.80: M(h) = 500(0.8)^(h/6). At h = 12, M(12) = 500(0.8)² = 320 g.",
        }),
        () => {
          const init = pick([100, 250, 500]), t = randInt(3, 5);
          return {
            level: "standard",
            pattern: "Growth • Doubling",
            q: `A colony starts at ${init} and doubles every hour. Find its population after ${t} hours.`,
            answer: `${init * Math.pow(2, t)}`,
            numericAnswer: init * Math.pow(2, t),
            solution: `${init} × 2^${t} = ${init * Math.pow(2, t)}.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "gl-breakeven",
    track: "global",
    board: "US Business Finance",
    name: "Unit Economics, Break-Even & Target Profit",
    generate(sym = "$", vIdx) {
      return pickVariant([
        () => {
          const price = 60, vc = 25, fixed = 3500, profit = 1400;
          return {
            level: "hard",
            pattern: "Business • Target Net Profit Units",
            q: `A SaaS hardware bundle sells for ${sym}${price} with variable cost ${sym}${vc} and fixed overhead ${sym}${fixed}. How many units are needed to earn ${sym}${profit} net profit?`,
            answer: "140 units",
            numericAnswer: 140,
            solution: `Contribution = ${price}-${vc} = ${sym}35. Required units = (${fixed} + ${profit}) / 35 = 4900 / 35 = 140 units.`,
          };
        },
        () => ({
          level: "standard",
          pattern: "E-Commerce • Break-Even ROAS",
          q: "If contribution margin before ad spend is 40% (0.40), what is the break-even ROAS?",
          answer: "2.5x",
          solution: "Break-even ROAS = 1 / 0.40 = 2.5x.",
        }),
      ], vIdx);
    },
  },
  {
    id: "gl-expected-val",
    track: "global",
    board: "Quant & Decision Math",
    name: "Expected Value, Conditional Risk & Fair Pricing",
    generate(sym = "$", vIdx) {
      return pickVariant([
        () => {
          const win = pick([100, 200, 300]), loss = pick([20, 40, 50]);
          const ev = win * 0.4 - loss * 0.6;
          return {
            level: "hard",
            pattern: "Decision Math • Risk-Adjusted EV",
            q: `A project has a 40% probability of ${sym}${win} profit and a 60% probability of ${sym}${loss} loss. Compute Expected Value and whether it is +EV.`,
            answer: `${sym}${ev.toFixed(2)} (+EV)`,
            solution: `E(X) = 0.4(${win}) - 0.6(${loss}) = ${sym}${ev.toFixed(2)} > 0 (+EV).`,
          };
        },
        () => ({
          level: "standard",
          pattern: "Probability • Fair Game",
          q: "A fair 6-sided die pays $12 if you roll a 6 and $0 otherwise. What is the fair ticket price?",
          answer: "$2",
          numericAnswer: 2,
          steps: [
            "Identify outcomes: rolling a 6 has probability P(6) = 1/6 with payout $12; rolling 1–5 has probability 5/6 with payout $0.",
            "Expected value E(X) = (1/6)($12) + (5/6)($0) = $2.",
            "A fair game has net expected profit 0, so fair ticket price = $2.",
          ],
          solution: "Expected payout = (1/6) × $12 = $2.",
        }),
      ], vIdx);
    },
  },

  // ==================== CLASS 9 SCIENCE (CBSE / ICSE / STATE BOARDS — 6 TOPICS) ====================
  {
    id: "s9-motion",
    track: "sci9",
    board: "Class 9 Science (Physics)",
    name: "Motion (Equations of Motion, Velocity & Acceleration)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const u = pick([0, 5, 10]), a = pick([2, 3, 4]), t = pick([4, 5, 6]);
          const v = u + a * t;
          const s = u * t + 0.5 * a * t * t;
          return {
            level: "hard",
            pattern: "CBSE/ICSE • 3-Mark Kinematics Numerical",
            q: `A car starts with initial velocity ${u} m/s and accelerates uniformly at ${a} m/s² for ${t} s. Calculate (i) final velocity and (ii) total distance covered.`,
            answer: `v = ${v} m/s, s = ${s} m`,
            steps: [
              `Given: Initial velocity u = ${u} m/s, uniform acceleration a = ${a} m/s², time t = ${t} s.`,
              `First Equation of Motion: v = u + at = ${u} + (${a})(${t}) = ${v} m/s.`,
              `Second Equation of Motion: s = ut + ½at² = (${u})(${t}) + ½(${a})(${t})² = ${u * t} + ${0.5 * a * t * t} = ${s} m.`,
              `Conclusion: Final velocity is ${v} m/s and distance covered is ${s} m.`,
            ],
            solution: `v = ${v} m/s and s = ${s} m.`,
          };
        },
        () => {
          const v1 = 36, v2 = 72, t = 5;
          const uMs = (v1 * 5) / 18, vMs = (v2 * 5) / 18;
          const acc = (vMs - uMs) / t;
          return {
            level: "hard",
            pattern: "Board • Unit Conversion (km/h → m/s)",
            q: `A bus accelerates uniformly from ${v1} km/h to ${v2} km/h in ${t} seconds. Find its acceleration in m/s².`,
            answer: `${acc} m/s²`,
            numericAnswer: acc,
            steps: [
              `Convert speeds from km/h to m/s by multiplying by 5/18: u = ${v1} × (5/18) = ${uMs} m/s; v = ${v2} × (5/18) = ${vMs} m/s.`,
              `Apply acceleration formula: a = (v - u) / t.`,
              `Substitute values: a = (${vMs} - ${uMs}) / ${t} = ${vMs - uMs} / ${t} = ${acc} m/s².`,
            ],
            solution: `a = ${acc} m/s².`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "s9-force-laws",
    track: "sci9",
    board: "Class 9 Science (Physics)",
    name: "Force, Laws of Motion & Recoil Velocity",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const m = pick([4, 5, 8]), u = 2, v = 12, t = 2;
          const f = (m * (v - u)) / t;
          return {
            level: "hard",
            pattern: "CBSE • Second Law (F = m(v-u)/t)",
            q: `A constant force acts on a ${m} kg object for ${t} s, increasing its velocity from ${u} m/s to ${v} m/s. Find the magnitude of the applied force.`,
            answer: `${f} N`,
            numericAnswer: f,
            steps: [
              `Given: mass m = ${m} kg, u = ${u} m/s, v = ${v} m/s, t = ${t} s.`,
              `By Newton's Second Law, Force F = rate of change of momentum = m(v - u) / t.`,
              `Substitute: F = ${m}(${v} - ${u}) / ${t} = ${m * (v - u)} / ${t} = ${f} N.`,
            ],
            solution: `Applied force F = ${f} N.`,
          };
        },
        () => {
          const mBullet = 0.02, vBullet = 150, mGun = 2;
          const vRecoil = (mBullet * vBullet) / mGun;
          return {
            level: "hard",
            pattern: "CBSE/ICSE • Conservation of Momentum",
            q: `A bullet of mass 20 g (0.02 kg) is horizontally fired at ${vBullet} m/s from a ${mGun} kg pistol. Calculate the recoil velocity of the pistol.`,
            answer: `${vRecoil} m/s`,
            numericAnswer: vRecoil,
            steps: [
              `Given: m₁ = 0.02 kg, v₁ = ${vBullet} m/s, m₂ = ${mGun} kg. Initial momentum of gun-bullet system = 0.`,
              `By Conservation of Momentum: m₁v₁ + m₂v₂ = 0 => ${mGun}v₂ = -(0.02 × ${vBullet}) = -${mBullet * vBullet}.`,
              `Solve for v₂: v₂ = -${mBullet * vBullet} / ${mGun} = -${vRecoil} m/s (negative sign indicates backward recoil of ${vRecoil} m/s).`,
            ],
            solution: `Recoil velocity magnitude = ${vRecoil} m/s (opposite direction).`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "s9-gravitation",
    track: "sci9",
    board: "Class 9 Science (Physics)",
    name: "Gravitation, Free Fall & Buoyancy",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const u = pick([20, 30, 40]), g = 10;
          const hMax = (u * u) / (2 * g), tTotal = (2 * u) / g;
          return {
            level: "hard",
            pattern: "CBSE • Vertical Throw Free Fall",
            q: `A ball is thrown vertically upwards with velocity ${u} m/s (g = 10 m/s²). Calculate (i) maximum height reached and (ii) total time to return to ground.`,
            answer: `H = ${hMax} m, Time = ${tTotal} s`,
            steps: [
              `Given: u = ${u} m/s, at highest point final velocity v = 0, retardation a = -g = -10 m/s².`,
              `Using v² - u² = 2as: 0 - ${u}² = 2(-10)H => H = ${u * u} / 20 = ${hMax} m.`,
              `Time to go up: v = u - gt => 0 = ${u} - 10t => t = ${u / 10} s. Total time (up + down) = 2 × ${u / 10} = ${tTotal} s.`,
            ],
            solution: `Max height = ${hMax} m; total flight time = ${tTotal} s.`,
          };
        },
        () => ({
          level: "standard",
          pattern: "ICSE/CBSE • Relative Density & Buoyancy",
          q: "The volume of a 500 g sealed packet is 350 cm³. Will the packet float or sink in water (density 1 g/cm³)? Find the mass of water displaced if immersed.",
          answer: "Sinks; displaces 350 g of water",
          steps: [
            "Calculate density of packet: ρ = Mass / Volume = 500 g / 350 cm³ = 1.43 g/cm³.",
            "Compare with water density (1 g/cm³): since 1.43 > 1, the packet is denser than water and will sink.",
            "By Archimedes' Principle, volume of water displaced equals packet volume (350 cm³), so mass displaced = 350 cm³ × 1 g/cm³ = 350 g.",
          ],
          solution: "Density = 1.43 g/cm³ > 1, so it sinks and displaces 350 g of water.",
        }),
      ], vIdx);
    },
  },
  {
    id: "s9-work-energy",
    track: "sci9",
    board: "Class 9 Science (Physics)",
    name: "Work, Energy, Power & Commercial kWh Units",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const watts = 500, hrs = 8, days = 30;
          const kwh = (watts / 1000) * hrs * days;
          return {
            level: "hard",
            pattern: "CBSE • Commercial Electricity Units",
            q: `An electric heater rated ${watts} W is used for ${hrs} hours per day. Calculate the energy consumed in commercial units (kWh) in ${days} days.`,
            answer: `${kwh} units (kWh)`,
            numericAnswer: kwh,
            steps: [
              `Convert power to kilowatts: P = ${watts} W / 1000 = ${watts / 1000} kW.`,
              `Total operating time in ${days} days: t = ${hrs} hrs/day × ${days} days = ${hrs * days} hours.`,
              `Energy consumed = Power × Time = ${watts / 1000} kW × ${hrs * days} h = ${kwh} kWh (${kwh} units).`,
            ],
            solution: `Energy consumed = ${kwh} units (kWh).`,
          };
        },
        () => {
          const m = 1500, v1 = 36, v2 = 72;
          const u = 10, v = 20;
          const work = 0.5 * m * (v * v - u * u);
          return {
            level: "hard",
            pattern: "CBSE • Work-Energy Theorem",
            q: `Calculate the work required to be done to increase the velocity of a ${m} kg car from ${v1} km/h to ${v2} km/h.`,
            answer: `${work} J (${work / 1000} kJ)`,
            steps: [
              `Convert speeds to m/s: u = 36 × (5/18) = ${u} m/s; v = 72 × (5/18) = ${v} m/s.`,
              `By Work-Energy Theorem: Work Done W = Change in Kinetic Energy = ½m(v² - u²).`,
              `Substitute: W = ½(${m})(20² - 10²) = 750 × (400 - 100) = 750 × 300 = ${work} J = ${work / 1000} kJ.`,
            ],
            solution: `Work done = ${work} J (${work / 1000} kJ).`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "s9-sound",
    track: "sci9",
    board: "Class 9 Science (Physics)",
    name: "Sound (Wave Speed, Echo Distance & Sonar)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const v = 342, t = pick([2, 3, 4]);
          const dist = (v * t) / 2;
          return {
            level: "hard",
            pattern: "CBSE • Echo / Cliff Distance",
            q: `A person claps near a cliff and hears the echo after ${t} s. If speed of sound in air is ${v} m/s, find the distance between the person and the cliff.`,
            answer: `${dist} m`,
            numericAnswer: dist,
            steps: [
              `Sound travels from the person to the cliff and back, covering total distance 2d in time t = ${t} s.`,
              `Use formula: 2d = v × t => d = (v × t) / 2.`,
              `Substitute: d = (${v} × ${t}) / 2 = ${v * t} / 2 = ${dist} m.`,
            ],
            solution: `Distance to cliff = ${dist} m.`,
          };
        },
        () => {
          const freq = 2000, wave = 0.35, dist = 1400;
          const speed = freq * wave, time = dist / speed;
          return {
            level: "standard",
            pattern: "Board • Wave Relation v = λν",
            q: `A sound wave has frequency ${freq} Hz and wavelength ${wave} m. How long will it take to travel ${dist} m?`,
            answer: `${time} s`,
            numericAnswer: time,
            steps: [
              `Calculate wave speed: v = λ × ν = ${wave} × ${freq} = ${speed} m/s.`,
              `Compute travel time: t = Distance / Speed = ${dist} / ${speed} = ${time} s.`,
            ],
            solution: `Speed = ${speed} m/s, Time = ${time} s.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "s9-atoms-structure",
    track: "sci9",
    board: "Class 9 Science (Chemistry)",
    name: "Atoms, Molecules & Atomic Structure (Valency, Isotopes & Mass)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "CBSE • Average Atomic Mass (Isotopes)",
          q: "Bromine occurs in two isotopic forms: ⁷⁹Br₃₅ (49.7%) and ⁸¹Br₃₅ (50.3%). Calculate the average atomic mass of bromine.",
          answer: "80.006 u",
          steps: [
            "Formula: Average Atomic Mass = (Mass₁ × %₁ + Mass₂ × %₂) / 100.",
            "Substitute: [79 × 49.7 + 81 × 50.3] / 100 = [3926.3 + 4074.3] / 100.",
            "Simplify: 8000.6 / 100 = 80.006 u.",
          ],
          solution: "Average atomic mass = 80.006 u.",
        }),
        () => ({
          level: "standard",
          pattern: "Board • Electronic Configuration & Valency",
          q: "An element X has atomic number Z = 17 and mass number A = 35. Find its electronic configuration, valence electrons, and valency.",
          answer: "2, 8, 7; Valence e⁻ = 7; Valency = 1",
          steps: [
            "Distribute 17 electrons across K, L, M shells: K = 2, L = 8, M = 7 (2, 8, 7).",
            "Outermost M shell has 7 valence electrons.",
            "Since 7 > 4, Valency = 8 - 7 = 1 (needs 1 electron to complete octet; Chlorine).",
          ],
          solution: "Config: 2, 8, 7; Valency = 1.",
        }),
      ], vIdx);
    },
  },

  // ==================== CLASS 10 BOARD EXAM SCIENCE (CBSE / ICSE — 8 TOPICS) ====================
  {
    id: "s10-chem-reactions",
    track: "sci10",
    board: "Class 10 Board Science (Chem)",
    name: "Chemical Reactions & Equations (Balancing, Redox & Decomposition)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 3-Mark Redox Identification",
          q: "In the reaction MnO₂ + 4HCl → MnCl₂ + 2H₂O + Cl₂, identify: (i) substance oxidized, (ii) substance reduced, (iii) oxidizing agent, and (iv) reducing agent.",
          answer: "Oxidized: HCl; Reduced: MnO₂; OA: MnO₂; RA: HCl",
          steps: [
            "Check oxidation changes: HCl loses hydrogen (oxidized to Cl₂); MnO₂ loses oxygen (reduced to MnCl₂).",
            "Substance Oxidized = HCl; Substance Reduced = MnO₂.",
            "Oxidizing Agent (undergoes reduction) = MnO₂; Reducing Agent (undergoes oxidation) = HCl.",
          ],
          solution: "HCl is oxidized (reducing agent) and MnO₂ is reduced (oxidizing agent).",
        }),
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • Thermal Decomposition (Pb(NO₃)₂)",
          q: "A white powder (lead nitrate) is heated strongly in a boiling tube, emitting brown fumes and leaving a yellow residue. Write the balanced chemical equation and name the gas.",
          answer: "2Pb(NO₃)₂ → 2PbO + 4NO₂ + O₂; Brown gas: NO₂",
          steps: [
            "Heating Lead(II) nitrate causes thermal decomposition into Lead(II) oxide (yellow residue), Nitrogen dioxide (brown fumes), and Oxygen.",
            "Balanced Equation: 2Pb(NO₃)₂(s) —(Heat)→ 2PbO(s) + 4NO₂(g) + O₂(g).",
            "Reaction type: Thermal Decomposition.",
          ],
          solution: "2Pb(NO₃)₂ → 2PbO + 4NO₂ + O₂ (brown gas is Nitrogen dioxide, NO₂).",
        }),
      ], vIdx);
    },
  },
  {
    id: "s10-acids-salts",
    track: "sci10",
    board: "Class 10 Board Science (Chem)",
    name: "Acids, Bases, Salts & pH Scale (Chlor-Alkali & Plaster of Paris)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 3-Mark Chlor-Alkali Process",
          q: "During electrolysis of brine (aqueous NaCl), gas X is liberated at anode and gas Y at cathode. Gas X reacts with dry slaked lime to form bleaching powder Z. Identify X, Y, Z and write reactions.",
          answer: "X = Cl₂, Y = H₂, Z = CaOCl₂",
          steps: [
            "Chlor-Alkali Electrolysis: 2NaCl(aq) + 2H₂O(l) → 2NaOH(aq) + Cl₂(g) + H₂(g).",
            "Gas at anode (X) = Chlorine (Cl₂); Gas at cathode (Y) = Hydrogen (H₂).",
            "Reaction with dry Ca(OH)₂: Ca(OH)₂ + Cl₂ → CaOCl₂ + H₂O. Thus Z is Bleaching Powder (CaOCl₂).",
          ],
          solution: "X = Cl₂, Y = H₂, Z = CaOCl₂ (Bleaching Powder).",
        }),
        () => ({
          level: "hard",
          pattern: "ICSE/CBSE PYQ • Plaster of Paris & Gypsum",
          q: "Write the chemical name, formula, and equation for setting of Plaster of Paris into a hard solid mass when mixed with water.",
          answer: "CaSO₄·½H₂O + 1½H₂O → CaSO₄·2H₂O (Gypsum)",
          steps: [
            "Chemical Name of Plaster of Paris: Calcium sulphate hemihydrate (CaSO₄·½H₂O).",
            "Mixing with water forms a hard crystalline mass called Gypsum (Calcium sulphate dihydrate).",
            "Balanced Equation: CaSO₄·½H₂O + 1½H₂O → CaSO₄·2H₂O.",
          ],
          solution: "CaSO₄·½H₂O + 1½H₂O → CaSO₄·2H₂O (Gypsum).",
        }),
      ], vIdx);
    },
  },
  {
    id: "s10-carbon-metals",
    track: "sci10",
    board: "Class 10 Board Science (Chem)",
    name: "Metals & Carbon Compounds (Esterification, IUPAC & Thermit)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 5-Mark Ethanol / Esterification",
          q: "An organic compound A (C₂H₆O) reacts with ethanoic acid in presence of conc. H₂SO₄ to give sweet-smelling ester B. Identify A, B and write the saponification equation of B.",
          answer: "A = Ethanol (C₂H₅OH), B = Ethyl ethanoate",
          steps: [
            "Compound A (C₂H₆O) forming a sweet-smelling ester with CH₃COOH is Ethanol (CH₃CH₂OH).",
            "Esterification: CH₃COOH + C₂H₅OH —(conc. H₂SO₄)→ CH₃COOC₂H₅ (Ethyl ethanoate, B) + H₂O.",
            "Saponification (alkali hydrolysis): CH₃COOC₂H₅ + NaOH → CH₃COONa + C₂H₅OH.",
          ],
          solution: "A = Ethanol, B = Ethyl ethanoate (CH₃COOC₂H₅).",
        }),
        () => ({
          level: "standard",
          pattern: "Board • Thermit Reaction & Extraction",
          q: "Write the balanced equation for the Thermit reaction used to join railway tracks and state why it is exothermic.",
          answer: "Fe₂O₃(s) + 2Al(s) → 2Fe(l) + Al₂O₃(s) + Heat",
          steps: [
            "Aluminium is more reactive than iron and reduces iron(III) oxide (Fe₂O₃).",
            "Balanced Equation: Fe₂O₃(s) + 2Al(s) → 2Fe(l) + Al₂O₃(s) + Heat.",
            "The reaction releases large heat, producing iron in molten state for welding.",
          ],
          solution: "Fe₂O₃ + 2Al → 2Fe(l) + Al₂O₃ + Heat.",
        }),
      ], vIdx);
    },
  },
  {
    id: "s10-life-processes",
    track: "sci10",
    board: "Class 10 Board Science (Bio)",
    name: "Life Processes (Heart Double Circulation, Nephron & Respiration)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 3-Mark Double Circulation",
          q: "Explain why humans have a 4-chambered heart and double circulation, and trace oxygenated blood from lungs to body tissues.",
          answer: "Prevents O₂/CO₂ blood mixing; Lungs → Pulmonary Vein → LA → LV → Aorta",
          steps: [
            "A 4-chambered heart completely separates oxygenated and deoxygenated blood, ensuring high oxygen supply for high energy needs (warm-blooded).",
            "Double Circulation: Blood passes twice through the heart per cycle (pulmonary + systemic).",
            "Pathway: Lungs → Pulmonary Vein → Left Atrium → Left Ventricle → Aorta → Body Tissues.",
          ],
          solution: "Lungs → Pulmonary Vein → Left Atrium → Left Ventricle → Aorta → Body.",
        }),
        () => ({
          level: "hard",
          pattern: "Board • 3-Mark Pyruvate Pathways",
          q: "Compare the three pathways of glucose breakdown (6-carbon → 3-carbon pyruvate) in (i) yeast (anaerobic), (ii) muscle cells (lack of O₂), and (iii) mitochondria (aerobic).",
          answer: "Yeast: Ethanol+CO₂; Muscle: Lactic Acid; Mitochondria: CO₂+H₂O+38 ATP",
          steps: [
            "In cytoplasm (all organisms): Glucose (6C) → Pyruvate (3C) + Energy.",
            "(i) Yeast (absence of O₂): Pyruvate → Ethanol (2C) + CO₂ + Energy.",
            "(ii) Muscle cells (lack of O₂): Pyruvate → Lactic acid (3C) + Energy (causes cramps).",
            "(iii) Mitochondria (presence of O₂): Pyruvate → CO₂ + H₂O + High Energy.",
          ],
          solution: "Ethanol+CO₂ (yeast), Lactic acid (muscle), CO₂+H₂O (mitochondria).",
        }),
      ], vIdx);
    },
  },
  {
    id: "s10-heredity",
    track: "sci10",
    board: "Class 10 Board Science (Bio)",
    name: "Heredity & Control (Mendelian Crosses, Sex Determination & Reflex)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => ({
          level: "hard",
          pattern: "CBSE PYQ • 3-Mark Mendelian F₂ Cross",
          q: "A pure tall pea plant (TT) is crossed with a pure dwarf pea plant (tt). State the F₁ phenotype and the F₂ phenotypic & genotypic ratios upon self-pollination.",
          answer: "F₁: All Tall (Tt); F₂ Phenotype 3:1, Genotype 1:2:1",
          steps: [
            "Parental cross: TT × tt produces F₁ gametes T and t -> F₁ genotype is 100% Tt (all Tall, Law of Dominance).",
            "Selfing F₁ (Tt × Tt) produces gametes T, t from each parent.",
            "F₂ Punnett square combinations: TT (Tall), Tt (Tall), Tt (Tall), tt (Dwarf).",
            "F₂ Phenotypic ratio = 3 Tall : 1 Dwarf; F₂ Genotypic ratio = 1 TT : 2 Tt : 1 tt.",
          ],
          solution: "F₁: All Tall (Tt); F₂ Phenotype 3:1; Genotype 1:2:1.",
        }),
        () => ({
          level: "standard",
          pattern: "Board • Dihybrid Independent Assortment",
          q: "In Mendel's dihybrid cross (RRYY × rryy) between round-yellow and wrinkled-green seeds, state the F₂ phenotypic ratio.",
          answer: "9 : 3 : 3 : 1",
          steps: [
            "F₁ generation is 100% RrYy (Round Yellow).",
            "Self-crossing RrYy × RrYy yields 16 combinations showing independent assortment.",
            "F₂ Phenotypic Ratio: 9 Round-Yellow : 3 Round-Green : 3 Wrinkled-Yellow : 1 Wrinkled-Green (9:3:3:1).",
          ],
          solution: "F₂ phenotypic ratio = 9 : 3 : 3 : 1.",
        }),
      ], vIdx);
    },
  },
  {
    id: "s10-light-optics",
    track: "sci10",
    board: "Class 10 Board Science (Physics)",
    name: "Light: Reflection & Refraction (Mirror/Lens Formula & Magnification)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const f = -15, u = -30;
          // 1/v = 1/f - 1/u = -1/15 + 1/30 = -1/30 => v = -30; let's vary f = -12, u = -24 or f = -10, u = -15 => v = -30
          const pair = pick([[-10, -15, -30, -2], [-15, -20, -60, -3], [-12, -18, -36, -2]]);
          const [fv, uv, vv, mag] = pair;
          return {
            level: "hard",
            pattern: "CBSE PYQ • 5-Mark Concave Mirror Numerical",
            q: `An object 4 cm tall is placed ${Math.abs(uv)} cm in front of a concave mirror of focal length ${Math.abs(fv)} cm. Find (i) screen position v, (ii) magnification m, and (iii) image size & nature.`,
            answer: `v = ${vv} cm, m = ${mag}, Real & Inverted (${Math.abs(mag) * 4} cm)`,
            steps: [
              `Apply New Cartesian Sign Convention: u = ${uv} cm, f = ${fv} cm (concave mirror), h₀ = +4 cm.`,
              `Mirror Formula: 1/f = 1/v + 1/u => 1/v = 1/(${fv}) - 1/(${uv}) = 1/(${vv}) => v = ${vv} cm (screen placed ${Math.abs(vv)} cm in front).`,
              `Magnification m = -v/u = -(${vv})/(${uv}) = ${mag}.`,
              `Image height hᵢ = m × h₀ = (${mag}) × 4 = ${mag * 4} cm. Since m is negative, image is Real, Inverted, and Enlarged (${Math.abs(mag * 4)} cm).`,
            ],
            solution: `v = ${vv} cm, m = ${mag}, Real & inverted (${Math.abs(mag * 4)} cm).`,
          };
        },
        () => {
          const [fv, uv, vv, mag] = pick([[10, -15, 30, -2], [12, -18, 36, -2], [15, -20, 60, -3]]);
          return {
            level: "hard",
            pattern: "ICSE/CBSE PYQ • Convex Lens Formula",
            q: `An object is placed ${Math.abs(uv)} cm from a convex lens of focal length +${fv} cm. Find the image distance v and magnification m.`,
            answer: `v = +${vv} cm, m = ${mag}`,
            steps: [
              `Sign Convention: f = +${fv} cm (convex lens), u = ${uv} cm.`,
              `Lens Formula: 1/f = 1/v - 1/u => 1/v = 1/${fv} + 1/(${uv}) = 1/${vv} => v = +${vv} cm (real image on opposite side).`,
              `Magnification for lens: m = v/u = (${vv}) / (${uv}) = ${mag} (real and inverted).`,
            ],
            solution: `v = +${vv} cm, m = ${mag} (Real & Inverted).`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "s10-human-eye",
    track: "sci10",
    board: "Class 10 Board Science (Physics)",
    name: "Human Eye & Colourful World (Myopia/Hypermetropia Power & Prism)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const farPt = pick([80, 100, 125, 200]); // in cm
          const fMeters = -(farPt / 100);
          const power = (1 / fMeters).toFixed(2);
          return {
            level: "hard",
            pattern: "CBSE PYQ • 3-Mark Myopia Corrective Lens",
            q: `A person with myopia cannot see distinctly beyond ${farPt} cm. What is the nature and power of the corrective lens required?`,
            answer: `Concave lens, P = ${power} D`,
            steps: [
              `Defect: Myopia (far point shifted from ∞ to ${farPt} cm). To see distant objects (u = -∞), virtual image must form at v = -${farPt} cm = ${fMeters} m.`,
              `Lens Formula: 1/f = 1/v - 1/u = 1/(${fMeters}) - 1/(-∞) => f = ${fMeters} m.`,
              `Power P = 1 / f(in meters) = 1 / (${fMeters}) = ${power} D. Negative sign indicates a Concave (diverging) lens.`,
            ],
            solution: `Concave lens of power ${power} D.`,
          };
        },
        () => {
          const nearPt = pick([50, 75, 100]); // in cm
          // 1/f = 1/(-nearPt) - 1/(-25) = (nearPt - 25)/(25*nearPt) cm^-1 => P = 100/f = 4 - 100/nearPt
          const power = (4 - 100 / nearPt).toFixed(2);
          return {
            level: "hard",
            pattern: "CBSE PYQ • 3-Mark Hypermetropia Power",
            q: `The near point of a hypermetropic eye is ${nearPt} cm. Calculate the power of the lens required to read a book at 25 cm.`,
            answer: `Convex lens, P = +${power} D`,
            steps: [
              `Given: Object distance u = -25 cm, image distance needed at eye's near point v = -${nearPt} cm.`,
              `Lens Formula: 1/f = 1/v - 1/u = 1/(-${nearPt}) - 1/(-25) = (${nearPt} - 25) / (${25 * nearPt}) cm⁻¹.`,
              `Power P = 100 / f(cm) = 100 × (${nearPt - 25}) / ${25 * nearPt} = +${power} D (Convex lens).`,
            ],
            solution: `Convex lens of power +${power} D.`,
          };
        },
      ], vIdx);
    },
  },
  {
    id: "s10-electricity",
    track: "sci10",
    board: "Class 10 Board Science (Physics)",
    name: "Electricity & Magnetic Effects (Ohm's Law, Resistors & Heating)",
    generate(_sym, vIdx) {
      return pickVariant([
        () => {
          const r1 = pick([6, 12]), r2 = pick([6, 12]), rSeries = pick([4, 6]), V = pick([12, 24]);
          const rPar = (r1 * r2) / (r1 + r2);
          const rTot = rPar + rSeries;
          const I = (V / rTot).toFixed(2);
          return {
            level: "hard",
            pattern: "CBSE/ICSE PYQ • 5-Mark Circuit Combination",
            q: `Two resistors ${r1} Ω and ${r2} Ω are connected in parallel, and this combination is connected in series with a ${rSeries} Ω resistor across a ${V} V battery. Find total resistance and circuit current.`,
            answer: `R_eq = ${rTot} Ω, I = ${I} A`,
            steps: [
              `Parallel combination: 1/Rₚ = 1/${r1} + 1/${r2} => Rₚ = (${r1}×${r2})/(${r1}+${r2}) = ${rPar} Ω.`,
              `Total Series Equivalent Resistance: R_eq = Rₚ + ${rSeries} = ${rPar} + ${rSeries} = ${rTot} Ω.`,
              `Apply Ohm's Law (I = V / R_eq): I = ${V} / ${rTot} = ${I} A.`,
            ],
            solution: `R_eq = ${rTot} Ω, Current I = ${I} A.`,
          };
        },
        () => {
          const R = pick([4, 8, 10]), H = pick([100, 200, 400]) * R;
          // H = I^2 R t with t = 1 s => I = sqrt(H/R), V = IR
          const I = Math.sqrt(H / R), V = I * R;
          return {
            level: "hard",
            pattern: "CBSE PYQ • Joule's Law of Heating (H = I²Rt)",
            q: `${H} J of heat is produced each second in a ${R} Ω resistor. Find the potential difference across the resistor.`,
            answer: `${V} V`,
            numericAnswer: V,
            steps: [
              `Given: Heat H = ${H} J, Resistance R = ${R} Ω, Time t = 1 s.`,
              `Joule's Law: H = I²Rt => I² = H / (R·t) = ${H} / (${R} × 1) = ${H / R} => I = √${H / R} = ${I} A.`,
              `Potential Difference by Ohm's Law: V = I · R = ${I} × ${R} = ${V} V.`,
            ],
            solution: `I = ${I} A, Potential difference V = ${V} V.`,
          };
        },
      ], vIdx);
    },
  },
];
