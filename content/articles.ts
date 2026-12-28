// Short training articles. Written for the app; general information, not
// medical advice. Each block is a paragraph, a heading or a list, so no
// Markdown parser is needed.
export type Block = { h: string } | { p: string } | { list: string[] };

export interface Article {
  slug: string;
  title: string;
  summary: string;
  grade: "E" | "D" | "C";
  topic: string;
  blocks: Block[];
}

export const ARTICLES: Article[] = [
  {
    slug: "how-xp-works",
    title: "How your training turns into XP",
    summary: "Exactly what earns XP, how levels and ranks work, and why heavier sets count for more.",
    grade: "E",
    topic: "Using the app",
    blocks: [
      { p: "Every set you mark as done earns XP. This page explains the rules, so nothing about your progress is a mystery." },
      { h: "XP for each set" },
      { p: "A done set earns a base of 5 XP, plus a bonus that grows with the work in it. For a weighted set the bonus is half the square root of weight × reps, so 60 kg for 8 reps (480 kg of volume) adds about 11 XP. For a bodyweight set it's twice the square root of the reps." },
      { p: "Harder exercises are multiplied up: each step of difficulty above 1 adds 15%. A set is capped at 100 XP, so one silly-heavy set can't skip a level." },
      { h: "Finishing the workout" },
      { p: "Completing a session adds 25 XP. The first 40 done sets count, and a single session earns at most 2,000 XP. Those limits keep long marathon sessions from outscoring steady training." },
      { h: "Levels and ranks" },
      { list: ["Each level needs a little more XP than the last (100 × level^1.5).", "Ranks arrive at levels 10 (D), 20 (C), 35 (B), 50 (A) and 75 (S).", "Every level also gives a skill point for the skill trees."] },
      { h: "Stats" },
      { p: "Each exercise builds a mix of Strength, Endurance, Agility and Vitality. A done set adds points to that mix, scaled by difficulty. Train a variety of things and all four grow." },
      { h: "Quests and achievements" },
      { p: "Daily and weekly quests, and achievements, add bonus XP when you complete them. They're checked automatically when you finish a workout." },
    ],
  },
  {
    slug: "progressive-overload",
    title: "Progressive overload, without the jargon",
    summary: "The one idea behind getting stronger, and a simple way to apply it every week.",
    grade: "E",
    topic: "Training",
    blocks: [
      { p: "Your body adapts to the work you give it. To keep improving, the work has to grow over time. That's all progressive overload means." },
      { h: "A simple method: add reps, then weight" },
      { p: "Pick a rep range, such as 8–12. Start with a weight you can lift for 8 good reps on every set." },
      { list: ["Each session, try to add a rep to one or more sets.", "When you reach 12 reps on every set, add a little weight next time.", "The reps drop back to around 8, and you climb again."] },
      { p: "This is often called double progression. It works for almost any exercise and needs no maths in the gym." },
      { h: "Keep the jumps small" },
      { p: "Small increases, like 2.5 kg on a barbell or the next dumbbell up, add up fast. Big jumps usually cost you form and reps." },
      { h: "Log everything" },
      { p: "You can't add to what you don't remember. Logging each set is what lets you beat last week, and it's also how your personal records get tracked." },
      { h: "When progress stalls" },
      { p: "Stalls are normal. Check your sleep and recovery first, then try a lighter week, or change the rep range for a few weeks before coming back." },
    ],
  },
  {
    slug: "five-minute-warm-up",
    title: "A five-minute warm-up that actually helps",
    summary: "Raise your temperature, move through the ranges you'll use, then ramp up the weight.",
    grade: "E",
    topic: "Training",
    blocks: [
      { p: "A good warm-up gets you ready for your first real set without tiring you out. Five minutes is usually enough." },
      { h: "1. Get warm (2 minutes)" },
      { p: "Anything that raises your heart rate a little: brisk walking, easy rowing, or jump rope." },
      { h: "2. Move the joints you'll use (2 minutes)" },
      { p: "Controlled movements through the ranges of the day's lifts. Leg swings and bodyweight squats before squats, arm circles and band pull-aparts before pressing." },
      { h: "3. Ramp-up sets (as needed)" },
      { p: "Before your first heavy exercise, do a few lighter sets with fewer reps as the weight climbs. For example:" },
      { list: ["Empty bar or light weight × 8–10", "About 50% of your working weight × 5", "About 70% × 3", "About 85% × 1–2"] },
      { p: "Then start your working sets. Lighter sessions need fewer ramp-up sets." },
      { h: "Skip the long static stretches" },
      { p: "Long held stretches right before lifting don't help most people. Save them for after training if you enjoy them." },
    ],
  },
  {
    slug: "rest-days",
    title: "Rest days: where the progress actually happens",
    summary: "Why training breaks you down, recovery builds you up, and how to rest without losing your streak.",
    grade: "D",
    topic: "Recovery",
    blocks: [
      { p: "Training is the signal; recovery is when your body responds. Skip recovery and the signal keeps arriving with nothing built from it." },
      { h: "How much rest" },
      { p: "A common guide is to give a muscle group about 48 hours before training it hard again. That's why many plans alternate upper and lower body, or push and pull days." },
      { h: "Sleep comes first" },
      { p: "Most adults do best with 7–9 hours of sleep. Short sleep shows up as stalled lifts and low energy long before anything else does." },
      { h: "Signs you need more rest" },
      { list: ["Your usual weights feel unusually heavy for several sessions.", "Lasting soreness, or aches in the joints rather than the muscles.", "Poor sleep, or no motivation to train."] },
      { h: "Rest without breaking your streak" },
      { p: "A rest day doesn't have to be a zero day. An easy mobility session or a walk keeps you moving and still counts as a workout. Try the Recovery Flow starter workout." },
      { p: "If pain is sharp, or doesn't ease with rest, see a doctor or physiotherapist rather than training through it." },
    ],
  },
  {
    slug: "protein-basics",
    title: "How much protein do you need?",
    summary: "What the research suggests for people who lift, and how to hit it with normal food.",
    grade: "D",
    topic: "Nutrition",
    blocks: [
      { p: "Protein gives your body the building blocks to repair and build muscle after training. Most people who lift benefit from eating more than the minimum for general health." },
      { h: "A sensible target" },
      { p: "Research on people doing resistance training suggests gains level off at around 1.6 g of protein per kg of body weight per day. Many people aim for somewhere between 1.2 and 2.2 g/kg. For someone who weighs 70 kg, 1.6 g/kg is about 112 g a day." },
      { h: "Spread it out" },
      { p: "Three or four meals with a good protein source each is easier than one huge serving, and seems to work at least as well." },
      { h: "Good sources" },
      { list: ["Eggs, milk, curd and yoghurt, paneer and cheese", "Chicken, fish and meat", "Lentils, chickpeas, beans, soy and tofu", "Protein powder, if food alone is hard to manage"] },
      { h: "A note on health" },
      { p: "This is general information, not medical advice. If you have kidney disease or another medical condition, ask your doctor before changing how much protein you eat." },
    ],
  },
  {
    slug: "rpe-how-hard-was-that",
    title: "RPE: how hard was that set?",
    summary: "Rate each set from 1 to 10 to train hard enough, without going to failure every time.",
    grade: "C",
    topic: "Training",
    blocks: [
      { p: "RPE stands for rate of perceived exertion. In lifting it usually means: how many more good reps could you have done?" },
      { h: "The scale" },
      { list: ["10: nothing left. Another rep wasn't possible.", "9: one more rep was possible.", "8: two more were possible.", "7: three more. The bar moved quickly.", "6 and below: warm-up territory."] },
      { h: "Why it's useful" },
      { p: "Most of your working sets can sit around RPE 7–9. That's hard enough to drive progress, while leaving enough in the tank to recover and train again soon. Going to failure (RPE 10) on every set mostly adds fatigue." },
      { h: "Using it with progression" },
      { p: "If a set you planned at RPE 8 felt like a 6, the weight is probably too light: add a little next time. If it felt like a 10, hold the weight steady or drop it slightly." },
      { h: "A quick habit" },
      { p: "After each working set, ask yourself how many reps were left. Use the answer to pick next session's weight, then log the weight and reps as usual." },
    ],
  },
];

export function getArticle(slug: string) {
  return ARTICLES.find((a) => a.slug === slug);
}

export function readingMinutes(a: Article): number {
  const words = a.blocks.reduce((n, b) => n + ("p" in b ? b.p : "h" in b ? b.h : b.list.join(" ")).split(/\s+/).length, 0);
  return Math.max(2, Math.round(words / 200));
}
