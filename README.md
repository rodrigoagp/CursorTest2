# Glass Finance — Personal Finance Tracker

A beautiful personal finance web app with a **macOS Tahoe / glassmorphism** design — frosted glass cards, soft shadows, and a fluid ambient background.

![Glass Finance](https://img.shields.io/badge/Design-Liquid%20Glass-blue?style=for-the-badge)

## Features

### Dashboard
- Total balance, monthly income, monthly expenses, and savings
- Frosted glass stat cards with color-coded values
- Recent transactions preview

### Transactions
- Add income or expense transactions (title, amount, category, date, type)
- Search and filter by type or category
- Edit and delete transactions
- Clean glass table layout

### Categories
- Default categories: Salary, Food, Rent, Transport, Shopping, Subscriptions, Savings, Other
- Monthly spending per category

### Charts
- **Income vs Expenses** — 6-month bar chart
- **Expenses by Category** — donut chart for current month

### Design
- Transparent macOS-style glass interface
- Light and dark mode toggle
- Responsive layout for desktop and mobile
- Zero dependencies — pure HTML, CSS, and vanilla JavaScript

## Quick Start

Open `index.html` in any modern browser:

```bash
python3 -m http.server 8080
# Visit http://localhost:8080
```

Sample data loads automatically on first visit. All data is stored in **localStorage**.

## File Structure

```
├── index.html          # App shell
├── css/
│   ├── tokens.css      # Design tokens & themes
│   ├── glass.css       # Glass component primitives
│   ├── layout.css      # Ambient background & layout
│   └── finance.css     # Finance app styles
└── js/
    ├── store.js        # localStorage & sample data
    ├── charts.js       # Canvas charts
    └── app.js          # App logic & UI
```

## Browser Support

Requires `backdrop-filter` support (Safari 9+, Chrome 76+, Firefox 103+, Edge 79+).

## License

MIT
