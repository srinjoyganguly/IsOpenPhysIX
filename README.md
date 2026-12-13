# IsOpenPhysIX

Imagine a teacher recording a digital display. Two light patterns have the same average. Can one give a higher peak?

[Try the experiment](https://srinjoyganguly.github.io/IsOpenPhysIX/). Start with five slots, predict what happens at seven, then try all 18.

To work offline, [open the HTML file](docs/index.html), select **Download raw file** and open the saved file in a browser.

The simulation assigns 0.95 to each `0` and 1.05 to each `1`. Both patterns spend half their time at each level. Even the counts of every four-slot sequence agree when we include windows that cross the end of the cycle. Longer windows can group the high readings differently. A peak alone cannot tell us whether someone can read the display.

The [conceptual Optical Memory Bench](https://srinjoyganguly.github.io/IsOpenPhysIX/#bench) shows how a test sensor and a reference sensor could check this prediction.

## Check the calculation

With Node.js installed, run this from the repository root.

```sh
node tests/check.mjs
```

The test checks the page’s calculation against an independent count of high readings at every starting slot and width. AI assisted with the code, tests and explanation. The values are simulated. No physical measurements or reader trials were made.
