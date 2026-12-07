# PitchPal

A demo platform where remote entrepreneurs share startup pitches and connect with investors and mentors. Built as a team idea and prototyped with plain HTML, CSS and JavaScript (no frameworks, no backend).

> **Demo project.** All profiles and pitches are fictional sample data. Posts, reactions and comments are stored only in your browser (`localStorage`). There are no real accounts or passwords.

<!-- Add a screenshot to docs/ and uncomment:
![PitchPal feed](docs/feed.png)
-->

## Features
- Pitch feed with category, stage and "looking for" details
- Post your own pitch (and delete it)
- Like, mark **Interested**, comment, share (copies a link) and follow founders
- Category tabs and live search
- Demo profile: sign up with a name and role (entrepreneur, investor or mentor), log in and out
- AI assistant panel (embedded chatbot)
- Responsive layout (desktop, tablet, phone), keyboard-accessible buttons and visible focus styles
- All user-entered text is HTML-escaped before it is rendered

## Run locally
No build step. Open `index.html` in a browser, or serve the folder:
```
py -m http.server 8000      # or: python3 -m http.server 8000
```
then open http://localhost:8000.

## Structure
```
index.html     main page (feed, composer, profile card, assistant)
style.css      layout and theme
script.js      sample data, rendering, reactions, comments, search, local profile
login.html / signup.html / auth.js / auth.css    demo profile pages
login.svg      icon
```

## Limitations
- No backend: data is per browser, and nothing is shared between users
- The "Interested" button does not notify anyone in this demo
- The assistant panel depends on the external chatbot service staying available

## Ideas for next steps
- A real backend (accounts, database) behind the same UI
- Investor view with a shortlist of pitches marked Interested
- Image or deck upload for pitches