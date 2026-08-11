# ste100-loop

Run every draft through ASD-STE100 Simplified Technical English, score it
against a first-principles writing rubric, and only ship what clears the bar.

The loop:

1. create a `/loop` that runs every draft through ASD-STE100 simplified
   technical english
2. it rates the output out of 10 for clarity against `first-principles-writing.md`
3. anything above an 8 ships, everything below goes back through the loop

## Setup

1. clone this repo
2. give `ste100-loop.png` to your agent
3. copy `loop.md`, `ste100-grader.md`, and `first-principles-writing.md` into
   the conversation
4. create `draft.md` with the text you want to clean up, then say:
   run this as a /loop automation

## Files

- `loop.md` - the loop driver
- `ste100-grader.md` - scores output against the rubric
- `first-principles-writing.md` - the rubric the grader checks
- `ste100-loop.png` - give this to your agent

Everything below an 8 goes back through the loop. The grader catches it first.
