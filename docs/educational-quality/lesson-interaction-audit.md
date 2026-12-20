# Class 1 lesson interaction audit

Scope: the Class 1 prototype only. Reviewed the teaching lines and assessment prompts across Mathematics, English, Hindi and EVS. Preserved topic/activity IDs, the saved learner/profile format, and the existing mascot art.

## Findings and fixes

| Finding | Change |
| --- | --- |
| Narration was marked played after the first line of an activity. | Narration now follows the current activity and teaching line. Show me more and Next clue speak from the tap itself; changing screens cancels the previous line. The same cancellation rule applies to mute, restart and the microphone. |
| Objects could be pressed before the narration asked the child to interact. | Each teaching stop explicitly marks when to enable interaction. A child can reach the instruction without solving a puzzle first, but must finish the activity before leaving that stop. Picture and letter discovery can read the tapped item aloud. |
| The counting assessment accepted the internal found signal as the answer. | Find the apples first, then choose how many. The count and answer are not displayed during the search; 5 allows a retry, and 6 advances. |
| Some lesson greetings used a generic Explorer nickname for a named profile. | Both lesson runners use the active learner's saved name when the guide addresses the child. The default profile still works. |
| A correct subset plus an extra item could still pass a tapped answer. | Tap answers must match the full response; conversational tolerance applies only to voice answers. |
| The handwashing check read and pictured the answer in advance. | The assessment asks the child to order the steps, shows an empty slot until chosen, and provides feedback if a step is placed too early. |
| Default narration sounded rushed and artificial. | Slower delivery, neutral pitch, and a preference for natural voices in the requested language. Voice availability and pronunciation still depend on the browser/device. This is not a human recording. |

## Verification and boundaries

- Focused Chrome run: tap gating, narration on Show me more, hidden count during search, rejection of 5, acceptance of 6, and the saved name appearing and reaching the speech engine.
- Automated speech checks use a test double; they verify which text and language the app sends, not what an installed voice sounds like.
- Friendly Checks allow retries. The existing score reflects eventual completion, not independent first-try mastery. Scores already saved were not reinterpreted.
- The walkthrough checks the implemented screen flows. It is not a curriculum accreditation, a teacher review, or an observation study with children.

### Final walkthrough results

| Subject | Topics (lesson and check) | Activity screens completed |
| --- | ---: | ---: |
| Mathematics | 7 | 22 |
| English | 9 | 26 |
| Hindi | 10 | 29 |
| EVS | 9 | 27 |
| Total | 35 | 104 |

The isolated Chrome runs completed with no flow failures and no detected page overflow on activity entry at 390px. All 95 automated tests passed, as did TypeScript and ESLint. The local app returned HTTP 200. No learner data was changed outside the isolated test browser.

### Follow-up: shape hunt and next topic

The shape hunt counted every tapped tile even when Chacha asked the child to skip a shape. The visual now counts only the requested shapes and explains what to look for if the child taps a distractor. The teaching stop advances after the five target shapes, not all eight tiles. The Friendly Check results now link to the next topic in the same subject, without wrapping after the final topic. A fresh Chrome walkthrough reproduced the original triangle bug and then verified the corrected shape hunt, the Shapes check, and navigation into Addition.

### Follow-up: spoken grammar and teacher voice

Reviewed the main teaching lines, question narration, retry hints, and success feedback in all four subjects. Rephrased unclear prompts, removed instructions to answer by voice where only tiles work, named the Hindi matras rather than sending a bare combining mark to the speech engine, and kept Hindi retry narration in Hindi. Chrome confirmed the revised English and Hindi wording reached the speech engine. The full test suite passed (100 tests), along with TypeScript and ESLint. The browser voice itself has not changed; bundled teacher-style audio is pending a voice sample or a supplied recording. No generation credits were spent.

The user then approved one short audition. A separate Indian English Viraj sample was generated for 2 credits and delivered for review. It was not wired into the lessons. The installed browser voice remains the fallback and the currently active production of lesson speech.
