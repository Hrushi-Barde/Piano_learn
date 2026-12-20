# Piano Learn

A beginner-friendly website for learning piano, built with HTML, CSS, JavaScript and Bootstrap 5. Visitors can read short lessons, play an on-screen keyboard, test their ear with quizzes and practise with a metronome. No installation or sign-up is needed.

## Features

- **Five guided lessons** in an expandable list, each with a goal, steps, a tip and a difficulty badge:
  1. Meet the Keyboard
  2. Notes C to B
  3. Your First Scale
  4. Your First Chord
  5. Ear Training and Rhythm
- **Mini piano keyboards** inside the lessons. Click a key to hear it, with highlighted keys and note names.
- **Listen buttons** that play the C major scale and the C major chord.
- **Quick-check quizzes** at the end of each lesson with instant feedback.
- **"Which note is this?" ear-training game** with a running score.
- **Metronome** with an adjustable speed from 40 to 200 beats per minute.
- **Progress tracker** with a progress bar. Completed lessons are saved in the browser, so progress is still there when you come back.
- **Responsive design** that works on phones, tablets and computers.

## Pages

| Page | Purpose |
|---|---|
| `index.html` | Home page |
| `lessons.html` | The five interactive lessons |
| `practice.html` | Practice keyboard |
| `contact.html` | Contact form |

## Built with

- HTML5 for the page structure
- CSS3 for custom styling
- JavaScript for the keyboards, quizzes, metronome and progress saving
- [Bootstrap 5.3.3](https://getbootstrap.com/) for the layout, navbar, accordion, buttons and progress bar
- Web Audio API for piano and metronome sounds (no audio files needed)
- `localStorage` for saving lesson progress

## Project structure

```
Piano_learn/
├── index.html
├── lessons.html
├── practice.html
├── contact.html
├── style.css
├── script.js
└── README.md
```

## How to run it

1. Download or clone this repository:
   ```
   git clone https://github.com/Hrushi-Barde/Piano_learn.git
   ```
2. Open the folder in VS Code.
3. Install the **Live Server** extension.
4. Right-click `index.html` and choose **Open with Live Server**.

You can also double-click `index.html` to open it in a browser. Bootstrap loads from the internet, so you need to be online for the styling to appear.

## How to use the site

1. Open **Lessons** and start with Lesson 1.
2. Click the keys on each mini keyboard to hear the notes.
3. Answer the quick check at the end of each lesson.
4. Tick **Mark as complete** to fill the progress bar.
5. Visit **Practice** to play freely on the keyboard.

## Ideas for future improvements

- Note-reading lesson with a simple staff diagram
- Short songs to play along with, such as "Twinkle Twinkle" or "Ode to Joy"
- Locked lessons that unlock as earlier ones are completed
- Video or audio clips from a teacher for each exercise
- A full-size keyboard that covers more octaves

## Author

Created by Hrushikesh Barde as a project at Yeshwantrao Chavan College of Engineering, Nagpur.
