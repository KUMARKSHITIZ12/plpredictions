# ⚽ PL1000 — Premier League Match Predictor

![Season](https://img.shields.io/badge/Season-2026--27-00E5A0?style=flat-square)
![Simulations](https://img.shields.io/badge/Engine-1%2C000%20Monte%20Carlo%20Runs-32C5FF?style=flat-square)
![Tech](https://img.shields.io/badge/Built%20With-HTML%20%7C%20CSS%20%7C%20Vanilla%20JS-9B7CFF?style=flat-square)

An interactive **2026–27 Premier League** match simulator powered by a Poisson & xG-calibrated Monte Carlo engine. Pick any two clubs, tweak tactical sliders, and run **1,000 match simulations** in milliseconds.

### 🔗 [Launch Live App →](https://kumarkshitiz12.github.io/plpredictions/)

---

## ✨ Features

* **⚡ 1,000-Run Monte Carlo Engine:** Calculates Win / Draw / Loss probabilities, expected goals (xG), and sample match timelines with goal minutes.
* **📊 Scoreline Matrix & Markets:** Displays a 0–5 goal probability heatmap, most likely scorelines, and simulated match markets.
* **⭐ Predicted Player of the Match:** Dynamically projects the highest-impact player and estimated match rating for the selected matchup.
* **🏆 2026–27 League Table & Golden Boot Race:** Full 20-club Premier League standings (highlighting your selected Home & Away sides) alongside the top goalscorers.
* **⚙️ Tactical Modifiers:** Customize Home Advantage, Recent Form Weight, Match Chaos/Variance, and Attack/Defense boosts.
* **🌓 Dark & Light Mode:** Sleek dark navy analytics dashboard with a one-click theme toggle.

---

## 🛠️ Tech Stack

* **Frontend:** HTML5, CSS3 (Custom Properties & Responsive Grid), Vanilla JavaScript (ES Modules)
* **Modeling:** Poisson Goal Distribution & Monte Carlo Simulation
* **Hosting:** GitHub Pages

---

## 📁 Project Structure

```text
plpredictions/
├── index.html          # Main dashboard layout
├── styles.css          # Dark/Light analytics theme & responsive styling
└── src/
    ├── app.js          # Core UI controller & event bindings
    ├── pl-widgets.js   # Player of the Match, Top Scorers & PL Table widgets
    ├── data/
    │   └── teams.js    # 2026–27 club ratings, xG baselines & recent form
    ├── engine/         # Poisson & Monte Carlo simulation logic
    └── ui/             # Scoreline matrix, markets & timeline renderers
