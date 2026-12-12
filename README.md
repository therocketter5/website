# ramirocavazos.com, Aqua edition

A new version of Ramiro Cavazos's personal portfolio, redesigned in the style of the early-2000s **Aqua** desktop look: glossy gel buttons, pinstripe panels, brushed window chrome with red, yellow and green window buttons, a segmented control, a menu bar and a Dock.

The content (experience, projects, leadership, skills, awards, education and contact) is the same as the current site. Only the design is new.

## What's in it

| File | What it does |
| --- | --- |
| `index.html` | The whole page, plus the three project windows |
| `style.css` | The Aqua look: pinstripes, gel buttons, window chrome, Dock, striped progress bars |
| `script.js` | Menu-bar clock, section highlighting in the toolbar, and opening/closing project windows |
| `img/` | Headshot and the APIG dashboard screenshot |
| `Ramiro_Cavazos_Resume.pdf` | The résumé the site links to, with contact details limited to email |
| `.nojekyll` | Tells GitHub Pages to serve the files as they are |

It's plain HTML, CSS and JavaScript, with no build step and no dependencies.

## Aqua details

- **Menu bar** across the top with a water-drop mark, section links and a live clock.
- **Window** with a gradient title bar and working-looking traffic-light buttons.
- **Segmented control** in the toolbar that lights up for the section you're reading.
- **Gel buttons**: the blue default button gently pulses, as Aqua's default button did.
- **Pinstripe** content area and inset "group boxes" for each section.
- **Project icons** drawn in SVG as glossy app icons; each opens a project window.
- **Project windows** at `#via`, `#apig` and `#vibra`. Close them with the red button, the Escape key or by clicking outside.
- **Striped progress bars** on the Route Planner window comparing 4 hours with 5 minutes.
- **Dock** at the bottom with Résumé, Email, LinkedIn, Tableau and GitHub, magnifying on hover.

## Easter eggs

- **Konami code:** type up, up, down, down, left, right, left, right, B, A. A short startup chord plays (made live with the Web Audio API) and the Dock icons spin. On a phone, swipe up, up, down, down, left, right, left, right, then tap twice.
- **Secret apps:** the Konami code also adds two icons to the Dock, and they stay unlocked in that browser (saved in localStorage):
  - **Lap Timer**, a top-down racing game on "Ramiro Raceway". Drive with the arrow keys or WASD, or the on-screen Gas, Brake and steering buttons on a phone. The best lap is saved in the browser.
  - **Terminal**, which answers `help`, `whoami`, `about`, `resume`, `projects`, `experience`, `leadership`, `skills`, `education`, `contact`, `open via|apig|vibra`, `clear` and `exit`.
- **Spinning beach ball:** click the water drop in the menu bar 7 times quickly. A rainbow wait cursor spins, then an alert says "Ramiro is thinking…". Press OK, Enter or Escape to close it.

No Apple logos or other trademarked artwork are used. Motion turns off for people who have reduced motion set on their device.

## Preview it locally

```
python3 -m http.server 8000
```

Then open http://localhost:8000.

## Publishing

GitHub Pages can serve this repository straight from the `main` branch, root folder. The résumé buttons open the PDF in this repository.

The live ramirocavazos.com domain is not connected to this repository. It still serves the current site.
