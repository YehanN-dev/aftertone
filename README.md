# Aftertone

**How much of my voice lives in two extra letters?**

[Open the studio](https://yehann-dev.github.io/aftertone/)　 · 　[Compare two drafts](https://yehann-dev.github.io/aftertone/#compare)　 · 　[Explore the research](docs/Research.md)　 · 　[View the latest checks](https://github.com/YehanN-dev/aftertone/actions/workflows/release.yml)

If you remember my cappuccino order, there’s a very good chance I’ll stretch a word when I thank you. If I’m writing to a colleague, I’ll probably use a full sentence. I’m just as grateful either way.

I built Aftertone to explore what changes between those two versions of me. It’s a writing studio that lets you change one detail, inspect what the software picked up and tell it what you actually meant.

[![Aftertone Studio with the coffee example, its animated ribbon and a possible reading of playful warmth](site/share.png)](https://yehann-dev.github.io/aftertone/)

## Try the two letter experiment

Open **Coffee** in [Studio](https://yehann-dev.github.io/aftertone/). Delete the last two letters of `orderrr`. Keep the rest exactly as it is.

| Draft | Aftertone’s reading |
| :--- | :--- |
| You remembered my coffee orderrr! 🥹 | Playful warmth |
| You remembered my coffee order! 🥹 | Quiet warmth |

Only one of the eight measured cues changes. The exclamation mark and emoji stay. The stretched spelling disappears. [This test](tests/engine.test.cjs) checks both the reading and the seven cues that should stay the same.

Now select **Coffee** again and open **Compare**. The professional version changes the wording, sentence length and punctuation together. That’s a different experiment, and it’s why I wanted both views.

## My approach

Public speaking taught me how much a pause can change a sentence. In a message, I get a few dots, a capital letter or an extra syllable to do the same job. My work on [language models and university support](https://doi.org/10.1109/ICARC68737.2026.11453838) also made me interested in how we check the answers a system gives.

For Aftertone I started with three questions.

| Design question | Decision | Tradeoff |
| :--- | :--- | :--- |
| Can I explain why a reading changed? | Ordered English rules show the phrases and punctuation they recognised. | I can trace an output to a rule. Sarcasm, mixed languages and private jokes can still fool it. |
| Can I keep my everyday and professional voices distinct? | Each audience has its own set of labelled examples. | The comparison needs at least three examples **per audience** and can decline to pick a label. |
| How much of a message do I need to keep? | A saved example contains eight numbers, an audience and an intent label. | Refreshing clears the session. There is no long term writing history. |

### What the reader might hear and what I meant

**Possible reading** comes from the text rules. **My voice** compares the current pattern with examples I chose to label. Those answers can disagree. That disagreement is the part I’m most interested in.

To try it, label three different fictional messages for one audience under **What did you mean?** Then write a fourth. The comparison appears below the cues. [My voice](https://yehann-dev.github.io/aftertone/#voice) shows the label counts and lets you clear them.

## Software design

I kept the analysis independent of the interface. The same functions run in the browser and in the Node.js tests. The animation consumes the result, so pausing it has no effect on the analysis.

```mermaid
flowchart TD
    A["Draft and audience"] --> B["Extract writing cues"]
    B --> C["Apply English rules"]
    B --> D["Eight numerical features"]
    C --> E["Possible reading and explanation"]
    D --> F["Compare within one audience"]
    D --> G["Save only when labelled"]
    G --> H["Examples in tab memory"]
    H --> F
    F --> I["Majority label or no match"]
```

| Component | Responsibility |
| :--- | :--- |
| [Analysis engine](site/engine.js) | Normalise text, detect cues, apply rules and compare feature vectors. |
| [Studio controller](site/studio.js) | Manage drafts, audience changes, deliberate saves, navigation and deletion. |
| [Ribbon renderer](site/art.js) | Draw the strands, respect reduced motion and pause when the page is hidden. |
| [Interface](site/index.html) and [styles](site/style.css) | Provide labelled controls, keyboard focus, small screen layouts and local fonts. |

<details>
<summary><b>Inside the comparison algorithm</b></summary>

The features capture stretched letters, exclamations, questions, capitals, emoji, pauses, courtesy phrases and brevity. Each is scaled to the range 0 to 1.

1. Keep only examples for the selected audience. Wait for at least three.
2. Compute the mean absolute difference across all eight features.
3. Select the three closest examples, including everyone tied with the third.
4. Return a label only when it has a strict majority and the closest distance is below 0.30. Otherwise show why the result is unclear.

I capped the session at 100 examples and each draft at 800 characters. Sorting at this scale keeps the implementation easy to inspect. The distance threshold is a design choice. A vote count is not a probability.

[Feature definitions, research sources and evaluation plan](docs/Research.md)

</details>

## How I check a release

| What could go wrong? | How I check it |
| :--- | :--- |
| A small edit reverses a reading or a tied vote becomes arbitrary. | [Unit and regression tests](tests/engine.test.cjs) cover negation, spelling, audience isolation, distance and ties. |
| A narrow screen hides a control or a slow request breaks the page. | [Chromium smoke tests](tests/smoke.cjs) exercise 320, 390, 768 and 1,400 pixel widths. The 390 pixel run delays requests and enables reduced motion. |
| A draft is stored or sent unexpectedly. | The browser suite checks requests, storage, cookies, text rendering and deletion. The page blocks outbound data connections. |
| A release grows too large or loses its preview. | [Packaging tests](tests/release.test.cjs) enforce a 250 KB initial asset budget and check metadata, structured data, sitemap, preview dimensions and the missing page. |

[GitHub Actions](.github/workflows/release.yml) installs locked dependencies, audits packages and runs the suites. Pull requests stop after verification. A successful main branch run publishes only `site/` to GitHub Pages and checks the public page for the studio heading.

**Recovery.** If a deployment breaks, revert the offending commit on a branch, run the checks and merge the fix. Verify the public page and repeat the coffee experiment. The app has no server database to restore.

**Still open.** Physical device testing, screen reader checks, continuous uptime monitoring and a rehearsed rollback. I track those separately in the [release checklist](docs/ReleaseChecklist.md).

## Privacy and limits

The browser holds open drafts in memory. The app uses no account, cookies, tracking scripts or remote model service. GitHub Pages serves the files and may log ordinary requests. Browser extensions and keyboards operate independently. Please use fictional examples when exploring personal topics.

The tests check whether the software behaves as designed. I haven’t measured how often its readings agree with people. My next experiment is to collect writer intentions and independent reader judgements separately, then test on situations neither method has seen.

## Run locally

Use Node.js 22 or later. The preview server uses only built in Node modules.

```sh
git clone https://github.com/YehanN-dev/aftertone.git
cd aftertone
npm start
```

Open [the local studio](http://127.0.0.1:4173/). In another terminal in the project directory, run the verification suite.

```sh
npm ci --ignore-scripts
npx playwright install chromium --only-shell
npm run check
npm audit --audit-level=high
```

For a fresh social preview, set `SHARE_IMAGE` to `1` when running `npm run smoke`. The [workflow](.github/workflows/release.yml) includes the Linux browser setup.

Built by [Yehan Namarathna](https://github.com/YehanN-dev) in Sri Lanka with assistance from OpenAI Codex. Manrope and Instrument Serif are bundled with their [licences](site/fonts).
