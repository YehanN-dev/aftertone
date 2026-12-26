# From a writing habit to a testable question

Can examples labelled by one writer help predict how that writer describes the intent of a new message, compared with a fixed set of rules? Does the answer change between everyday and professional writing?

## Why these choices

* [Buechel and Hahn, EmoBank, 2017](https://aclanthology.org/E17-2092/) distinguish reader and writer perspectives. A label supplied by the writer says what they intended. Another person could read the same line differently.
* [Brody and Diakopoulos, 2011](https://aclanthology.org/D11-1052/) studied repeated letters in microblogs. A stretch is observable, but its emotional meaning depends on context.
* [The Topic Confusion Task, 2021](https://aclanthology.org/2021.findings-emnlp.359/) addresses how topic and style can be confused in authorship research. The paired demos hold the broad situation steady while changing the wording. They are illustrations, not controlled data.
* [Alvarez-Gonzalez, Kaltenbrunner and Gómez, 2021](https://aclanthology.org/2021.findings-emnlp.219/) examine text based emotion detection with reader and writer labels. Results on social media datasets cannot establish how an individual writes.

## Method in this release

The first result uses an ordered set of English rules. For example, a negative phrase can suppress an apparent expression of excitement. Word matching cannot reliably resolve sarcasm, quotations, dialects, acronyms, mixed languages or the scope of a negation. A cue can be visible without determining the winning label. The scores below are design parameters, not fitted probabilities.

| Feature | Scale from 0 to 1 |
| --- | --- |
| Stretching | At least three identical consecutive letters in a word |
| Exclamations | Count divided by three, capped at one |
| Questions | Count divided by two, capped at one |
| Capitals | Words with at least three uppercase ASCII letters, divided by two and capped |
| Emoji | Extended pictographic code points divided by two and capped. A joined emoji can contribute several |
| Pauses | Repeated full stops, an ellipsis or a run of commas |
| Courtesy | Matched courtesy phrases divided by two and capped |
| Short phrasing | One minus word count divided by 24, floored at zero |

Within one audience, find the three nearest saved vectors by mean absolute difference. Include everyone tied at the third distance. Return the majority intent only when a strict majority exists and the nearest distance is below 0.30. Otherwise abstain. Distance and vote share are not confidence. Three labels only enable the demo. They cannot establish reliability. Repeated samples can bias the result.

## Proposed evaluation

1. Write fictional messages for distinct situations, each with an everyday and a professional variant. Label intent before looking at the app. Use only material explicitly approved for the study.
2. Reserve entire situations for testing so variants never straddle training and evaluation. Keep paraphrases and duplicates together. Freeze the rule order, features and distance threshold before testing.
3. Compare the fixed rules, the most common intent per audience and personalised voting on the same messages. Report sample counts, macro F1, confusion by intent, the share of examples receiving a prediction and the errors among those predictions. Report abstentions separately and as misses in the full set.
4. Separately ask consenting readers for interpretations without showing writer labels or model outputs. Report disagreement instead of declaring any reading the truth.
5. Inspect failures on sarcasm, code switching, formal abbreviations and short replies. Test whether dropping individual cues changes the result. Report limitations before considering a larger model.

No private chat corpus was used. The included deterministic fixtures test code behaviour. There are no measured human accuracy results yet.
