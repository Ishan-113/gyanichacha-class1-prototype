# Recorded lesson voices

The Class 1 prototype can play local narration files per subject, then fall back to the current browser voice for missing, updated, or personalised lines. The same mute, replay, microphone and navigation controls apply to both kinds of speech. No speech provider is called at runtime.

| Subject | Proposed voice | Script entries counted for the estimate | Approximate credits |
| --- | --- | ---: | ---: |
| Mathematics | Viraj, smooth and gentle Indian English (audition approved) | 82 | 177 |
| English | Anika, lively Indian English | 97 | 140 |
| Hindi | Manu, calm Hindi storyteller | 105 | 129 |
| EVS | Raj, conversational Indian English | 99 | 155 |
| Total | | 383 | 601 |

The estimate covers the main teaching and question lines, hints and success feedback, priced by representative character counts in four grouped jobs. It does not include segmentation, rerenders, minor feedback/tile lines, or separate pronunciations. The balance at the time of the estimate was 5 credits. No new generation was charged for this change.

The only bundled recording so far is Viraj's approved apple-counting clip in Mathematics → Counting and Quantities → Start lesson → Show me more. The spoken line exactly matches the text on screen. Other lines remain on browser narration until their recordings are available.

For each additional reviewed clip, use a same-origin `public/audio/lessons/<subject>/` asset and register the exact script and URL under the correct subject in `src/lib/speech/recordedLessonSpeech.ts`. Do not send learner names, account data or progress to an audio provider. Verify that a recording matches the visible copy and stops on mute/navigation before marking that topic recorded.


## Hindi matra pilot
One Hindi teaching step in `hi-matra-introduce` uses `public/audio/lessons/hindi/matra-letter-forms.mp3`. The Sinha Hindi voice (101501) was rendered through the free TTSMaker website using only the fixed lesson text. The app plays the bundled file locally, with the existing browser narration fallback. [TTSMaker audio license](https://ttsmaker.com/copyright_and_commercial_license_terms/en). Do not roll out to more Hindi lessons without listening review of the vowel contrasts.



## English / EVS teacher voice packs
- **Polly (English):** Kokoro 82M `af_heart`, US English, speaker 3.
- **Tara (EVS):** Kokoro 82M UK English, speaker 24.
- Generated offline with sherpa-onnx 1.13.8 from [Kokoro multilingual v1.0](https://k2-fsa.github.io/sherpa/onnx/tts/all/Chinese-English/kokoro-multi-lang-v1_0.html) (Apache 2.0). No provider is contacted during lessons.
- Coverage: all authored teaching steps, questions, retries, success lines, and spoken item labels for these two subjects. Fixed narration omits personal names; on-screen text still uses them. Editing a script invalidates its exact-text audio match until rerendered. Missing or errored assets fall back to the existing browser narrator.
- Maths and Hindi audio are unchanged. Playback was verified, not a phoneme-by-phoneme listening audit.


## Ganit Gajju and Moru rollout
- **Ganit Gajju (Maths):** Michael, Kokoro multilingual v1.0 speaker 16 (en-US) at 0.92 speed, replaces the older Viraj pilot with 75 local clips.
- **Moru (Hindi):** Charvi, [Mithi v1 Edge](https://huggingface.co/Oomni/mithi-v1-edge), Apache 2.0, rendered locally from the published Hindi stock voice. 129 local clips including all ten topic Notes. The earlier Sinha clip is no longer selected.
- The app ships audio only and does not call a speech provider for authored lines. New or edited text may fall back to the browser until re-recorded. No pronunciation certification is implied by playback checks.
