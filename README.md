<div align="center">

# 話 জাপানি শিখি (Japanese Shikhi)

**A zero-dependency, single-file JLPT N5 Japanese learning app in Bengali**

[![JLPT](https://img.shields.io/badge/JLPT-N5%20Ready-c8102e?style=for-the-badge)](https://github.com)
[![Stack](https://img.shields.io/badge/Stack-HTML%20%7C%20CSS%20%7C%20Vanilla%20JS-264e86?style=for-the-badge)](https://github.com)
[![Dependencies](https://img.shields.io/badge/Dependencies-Zero-2e7d5b?style=for-the-badge)](https://github.com)
[![Language](https://img.shields.io/badge/UI-বাংলা%20%2B%20日本語-14213d?style=for-the-badge)](https://github.com)

Clean indigo-ink reading UI with a hanko stamp mark, Web Speech API (`ja-JP`) audio, offline-friendly progress tracking via `localStorage`, and automatic/manual light & dark themes.

[Quick Start](#-quick-start) · [What's Inside](#-whats-inside) · [Roadmap](#-roadmap) · [Architecture](#-architecture)

</div>

---

## ✨ Why This Repo Hits Different

- **Zero build step:** Everything lives in `জাপানি শিখি _ N5 কোর্স.html`—no bundler, no framework bloat, no backend.
- **Built for Bangla speakers:** Explanations, translations, quizzes, and mock test prompts are written in natural Bengali (`Hind Siliguri` + `Noto Sans JP`).
- **Active recall baked in:** Interactive charts, flip flashcards, multiple-choice quizzes, sentence-level tap-to-hear audio, and roleplay blur mode.
- **Persistent progress:** Tracks read stories, known vocabulary, quiz/mock best scores, and 7-day kana challenge checkmarks in `localStorage`.

---

## 📦 What's Inside

| Module | What You Get | Interactive Modes |
| :--- | :--- | :--- |
| **কানা (Kana)** | Hiragana, Katakana, dakuten/handakuten, combos (`ゃゅょ`/`ャュョ`), small `っ`/`ッ` pairs, 20 greetings, numbers, time, intros, 7-day challenge | Charts, flashcards, MCQ quiz, tap-to-hear audio |
| **শব্দ (Vocabulary)** | Categorized N5 word banks, counters (`～つ`, `～人`, `～枚`, `～本`, etc.), 30-word challenge | Charts, flashcards, JP → BN quiz, BN → JP quiz |
| **ব্যাকরণ (Grammar)** | Core N5 patterns, `て`-form rules, particle cheat sheet, practice exercises | Reference cards, particle cloze quiz, reveal drills |
| **কানজি (Kanji)** | N5 kanji list with readings & examples + compound kanji vocabulary | Charts, flashcards, MCQ quiz |
| **কথা (Conversation)** | Everyday dialogues, short readings, situation drills | Line-by-line audio, A/B roleplay blur & reveal, comprehension checks |
| **গল্প (Graded Stories)** | Graded N5 stories with romaji & Bangla toggles, highlighted vocabulary | Read-along audio, story flashcards, grammar notes, story quiz |
| **মক টেস্ট (Mock Tests)** | Multi-section practice exams (vocab, grammar, reading, listening) with score guide & mistake review | Timed-style self-test, section breakdown, retry loop |

---

## 🚀 Quick Start

1. Download or clone the repository containing `জাপানি শিখি _ N5 কোর্স.html`.
2. Double-click **`জাপানি শিখি _ N5 কোর্স.html`** to open it in any modern browser (Chrome, Edge, Safari, Firefox).
3. Toggle **◐** in the header to switch between Light and Dark mode.

> **Audio note:** Pronunciation uses your browser's `speechSynthesis` (`ja-JP`). Install a Japanese voice pack in your OS/browser settings if audio is silent.

---

## 🗺️ Roadmap

- [x] **JLPT N5** — Complete interactive course, stories, drills, and mock tests
- [ ] **JLPT N4** — **Coming soon**
- [ ] **JLPT N3** — **Coming soon**
- [ ] **JLPT N2** — **Coming soon**
- [ ] **JLPT N1** — **Coming soon**

---

## 🧠 Architecture

- **Single-file HTML5 app:** Embedded CSS variables (`--ai`, `--red`, `--ok`, `--hl`) with `prefers-color-scheme` and `data-theme` support.
- **Client-side dataset (`D`):** Bundled N5 stories, vocabulary categories, counters, grammar patterns, dialogues, readings, kanji, and mock tests.
- **Storage keys:** `ns` (learning progress: read stories, known words, best scores, challenge checks) and `nst` (theme preference).

---

## 🤝 Contributing

PRs are welcome for typo fixes, cleaner kana/kanji examples, extra N5 mock questions, or accessibility improvements. If you're eyeing **N4, N3, N2, or N1**, open an issue to coordinate structure before drafting large datasets.

## 📄 License

Add your preferred license (e.g., MIT) in a `LICENSE` file if publishing publicly.
