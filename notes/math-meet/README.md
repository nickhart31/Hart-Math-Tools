# Notes on making new math meet problems

These are working notes for Hart and Claude. They say how the recipes were made, what makes a good one, and what to do next.
They are not part of the website. Each meet has a file of its own here, such as `meet-1.md`.

## Where things are

| What | Where |
| --- | --- |
| The recipes, and the real questions sorted into types | `site/math-meet/js/recipes/`, one file for each category |
| The same thing to read and try out | the Problem recipes page, `math-meet/#/recipes` (same password as the review page) |
| Pre-made problems | `site/math-meet/js/generate/written.js` (Meet 1), `written2.js` (Meet 2) and so on, found by category and code, such as `matrices` `3w1` |
| The words and steps of each problem | `site/math-meet/js/generate/meet1.js`, `meet2.js` and so on, by category and code, such as `matrices` `3a` |
| The checks on every answer | `CHECKS` in `tests/math-meet-new.test.js` (Meet 1), `math-meet-new-2.js` (Meet 2) and so on |

## How to change something

- **On the website:** open Problem recipes, change the numbers, press Show 3 examples, and leave a note. Then press Copy my
  changes and paste it in the chat. Nothing changes for students until Claude puts it in.
- **In words:** say the category and the code, such as “Matrices 3b is too easy. Let x be a fraction.”
- **On the review page:** confirm or deny the examples, with a note.

What can change without any new code: the numbers, how often a recipe comes up, whether it is on, its name and its notes.
What needs new code: new wording, new steps, or a new kind of problem.

## How a recipe is made

1. Read every real question in the category and sort each one into a **type**. A type is one idea a student has to know, not one
   kind of story. Each question goes in the type of its hardest step.
2. Count the types at 3, 4 and 5 points. A type that comes up often should get a recipe at those points.
3. Write the solution first, then pick numbers that keep every step reasonable.
4. Start from the **answer** and work back to the problem, so that the answer comes out well.
5. List the real questions it is based on, closest first.
6. Write a check that works the answer out a different way: by counting, trying every number, or a graph.

## What makes a good problem

- **The idea stays the same and the numbers change.** Some features change how hard a problem is (how many steps, negative
  numbers, whether factoring works). Others don't (names, the story, which fruit). Change the second kind freely. Change the
  first kind only inside the recipe's limits, so that 4 points stays 4 points.
- **Rounds 1 to 4 are without a calculator.** The numbers must be fine by hand. Round 5 and the Team Round can be worse.
- **Each problem has a trap.** Real meet questions nearly always have one place where a quick student slips. A recipe names its
  trap, and the numbers should not let a student get the right answer by making the mistake.
- **No special cases by accident.** A 0, a 1, two equal numbers or a repeated root can make a problem silly. Each recipe throws
  these out (the “Every problem has” line).
- **Not too many choices.** Five or six values for each letter already give thousands of problems.
- **Pictures are to scale,** or the problem says they aren't.
- **Some questions can't be a recipe.** Logic puzzles and one-time tricks only work once. Those are pre-made problems.

## What the research says

- People who write tests by computer call a recipe an *item model*. They keep two lists: features that change the difficulty, and
  features that don't. ([Automatic item generation](https://en.wikipedia.org/wiki/Automatic_item_generation))
- WebAssign's advice: pick the base numbers and work out the rest, use numbers from tested lists, keep the difficulty the
  same, avoid edge cases, and test the largest and smallest values.
  ([Best practices](https://webassign.net/manual/instructor_guide/webassign/c_i_randomization_best_practices.htm))
- Efofex's advice: write the solution before the question, and look at many examples.
  ([Consistent difficulty](https://efofex.azurewebsites.net/documentation/check_for_consistent_difficult.htm))
- Mixed practice works better than doing one kind at a time. In one study, students scored 61% against 38% on a test a month
  later, because they had to pick the method themselves.
  ([Rohrer and Hartwig](https://www.unh.edu/teaching-learning-resource-hub/sites/default/files/media/2023-06/itow-spaced-and-interleaved-mathematics-practice-rohrer-hartwig.pdf))
  This is why each kind takes its turn when a student presses Another problem.
- Changing one thing at a time helps students see what matters.
  ([Variation theory](https://cambridgemaths.org/Images/espresso_20_variation_theory_in_mathematics_education.pdf))

## Ideas for later

- **Mixed practice:** one button that mixes categories and points, like a real meet.
- **A whole new meet:** one 3, one 4 and one 5 point problem from each category, scored out of 60.
- **Practice a type:** let students pick a type, such as “Angle bisectors”, or start from a real question and get more like it.
- **Watch the traps:** when a student's answer is the one the trap gives, say so.
- **Harder versions:** each recipe has an idea for one in its `harder` line.
