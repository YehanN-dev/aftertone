![Aftertone studio showing how lettering and punctuation can change a reader’s impression](site/share.png)

# Aftertone

[Open Studio](https://yehann-dev.github.io/aftertone/) · [Compare drafts](https://yehann-dev.github.io/aftertone/#compare) · [My voice](https://yehann-dev.github.io/aftertone/#voice) · [Checks](https://github.com/YehanN-dev/aftertone/actions)

What changes when I take a message I would send to a friend and write it for a colleague?

Aftertone is a small writing experiment by [Yehan Namarathna](https://github.com/YehanN-dev). I wanted to keep the personality in a message while making it easier to see how a reader might take it. The first example starts with someone remembering a coffee order.

## A minute in the studio

1. Switch the coffee example between **Everyday** and **Professional**. Open a cue to see the exact word or punctuation behind it.
2. Choose **Compare**. Edit one draft and watch eight cues change independently. Draft A stays in sync with Studio.
3. In Studio, label three different fictional messages for one audience. Try a fourth. The note under **What did you mean?** compares your new pattern with previous labels.
4. Visit **My voice** to review counts or clear the examples. Refreshing starts a new session.

## What it measures

Two distinct outputs keep the experiment honest. English rules offer one possible reading. A separate nearest neighbour comparison uses your selected labels. They can disagree. The ribbon responds to the text and the rule result. It is decorative.

The app has no model API, account or database. It holds drafts in the page, keeps only eight numbers, one audience and one intent for each saved example, and makes no request with your text. The web host still processes ordinary page requests. Use invented or non sensitive examples.

[Research, limitations and evaluation plan](docs/Research.md) · [Reusable release checklist](docs/ReleaseChecklist.md)

## Run and check

Use Node.js 22 or later. The static site needs no runtime packages. For a quick local preview run `npm start` and open http://127.0.0.1:4173/ in your browser.

```sh
npm ci --ignore-scripts
npx playwright install chromium --only-shell
npm run check
npm audit --audit-level=high
```

The smoke suite runs a local server and an isolated browser with four viewport widths, a simulated delay, input checks, reduced motion, voice reset and a storage check. To regenerate the social preview, set the SHARE_IMAGE environment variable to 1 when running the smoke suite.

| File | Responsibility |
| --- | --- |
| [engine.js](site/engine.js) | Text features, rule order and neighbour voting |
| [studio.js](site/studio.js) | Audience, draft comparison and session controls |
| [art.js](site/art.js) | Animated waveform, pause and reduced motion |
| [tests](tests) | Unit, regression, packaging and browser checks |
| [release.yml](.github/workflows/release.yml) | Checks on pull requests, deployment of site/ from main |

The public site uses GitHub Pages with GitHub Actions as its source. Only the site directory is deployed. Manrope and Instrument Serif are bundled with their licences in [site/fonts](site/fonts). Built with assistance from OpenAI Codex.
