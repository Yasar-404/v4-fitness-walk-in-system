# Contributing Guide

Thank you for your interest in contributing to the **V4 Fitness Hub – Walk-in Client Management System**.

Whether you're fixing a bug, improving the UI, enhancing accessibility, or suggesting new features, your contributions are appreciated.

---

# Development Setup

## 1. Fork the Repository

Click the **Fork** button on GitHub.

## 2. Clone the Repository

```bash
git clone https://github.com/Yasar007/V4-Fitness-Walk-In-System.git
```

## 3. Navigate to the Project

```bash
cd V4-Fitness-Walk-In-System
```

## 4. Open the Project

Open the project using your preferred editor.

Recommended:

- Visual Studio Code

---

# Project Structure

```
V4-Fitness-Walk-In-System
│
├── assets/
│
├── css/
│   └── style.css
│
├── js/
│   └── script.js
│
├── screenshots/
│
├── docs/
│
├── index.html
├── README.md
├── CHANGELOG.md
├── CONTRIBUTING.md
├── LICENSE
└── .gitignore
```

---

# Coding Standards

## HTML

- Use semantic HTML5 elements.
- Maintain proper indentation (4 spaces).
- Avoid inline styles.
- Use descriptive class names.
- Ensure accessibility with labels and ARIA attributes where appropriate.

Example:

```html
<section class="summary-section">
```

---

## CSS

- Organize styles by section.
- Use CSS variables for colors and spacing.
- Follow the existing file structure.
- Avoid duplicated styles.
- Prefer reusable utility classes.

Example:

```css
.card {
    border-radius: var(--radius-lg);
}
```

---

## JavaScript

- Use modern ES6+ syntax.
- Prefer `const` and `let`.
- Keep functions focused on a single responsibility.
- Avoid global variables.
- Use meaningful variable and function names.

Example:

```javascript
function calculateBMI(weight, height) {

}
```

---

# Commit Messages

Write clear, descriptive commit messages.

Examples:

```
Add PDF export functionality

Improve responsive layout

Fix BMI calculation bug

Refactor history component

Update documentation

Improve accessibility
```

Avoid messages like:

```
update

changes

fix

test
```

---

# Pull Request Guidelines

Before opening a Pull Request:

- Ensure the project works correctly.
- Test all calculations.
- Verify PDF generation.
- Check responsive layouts.
- Review code formatting.
- Update documentation if necessary.

Include in your Pull Request:

- Summary of changes
- Screenshots (if UI changes)
- Related issue (if applicable)

---

# Reporting Bugs

When reporting a bug, please include:

- Browser
- Operating System
- Steps to reproduce
- Expected behavior
- Actual behavior
- Screenshots (if applicable)

---

# Feature Requests

Feature requests should include:

- Problem statement
- Proposed solution
- Expected benefit
- Mockups or screenshots (optional)

---

# Code of Conduct

Please be respectful and constructive.

We aim to maintain a welcoming, collaborative, and inclusive environment for everyone.

---

# Roadmap

Upcoming improvements include:

- Dashboard
- Search
- Filters
- Authentication
- Backend Integration
- Firebase Support
- React Migration
- Analytics
- QR Code Support
- Email Reports

---

# Thank You

Thank you for helping improve this project.

Every contribution, no matter how small, is appreciated.

Happy coding! 🚀