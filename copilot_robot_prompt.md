# Copilot Prompt — Interactive Robot Page (Jinja2)

## 🎯 Goal
Generate a **Jinja2 HTML template** for an interactive page where a robot can be drawn and controlled via buttons.

The page starts empty.  
User can choose robot color and control actions via buttons.

---

## 🧱 Technical Constraints

- Template engine: **Jinja2**
- Page rendered by FastAPI (or any Jinja2 backend)
- No external frameworks (no React/Vue)
- Use **HTML + CSS + Vanilla JavaScript**
- Robot must be drawn using:
  - CSS shapes **OR**
  - SVG (preferred for animation)

---

## 🖥️ Page Behavior

### Initial State
- Page loads with **empty canvas/area**
- Robot appears only after selecting color

---

## 🎨 Robot Creation Buttons

### Buttons
- Draw Pink Robot
- Draw Blue Robot

### Behavior
- Clicking a button renders robot in selected color
- Only one robot exists at a time

---

## 🤖 Robot Actions

After robot is drawn, user can control it with buttons:

### 🚶 Walking
- Walk Left
- Walk Right
- Animate legs while walking
- Robot moves horizontally

### ✈️ Flying
- Fly Up
- Fall Down
- Animate hands while flying
- Robot moves vertically

### 🍽️ Eat
- Animate mouth opening/closing
- Optional: show food icon

### 💃 Dance
- Fun animation:
  - body rotation
  - leg movement
  - hand waving

---

## 🧩 Required Layout

### Structure

```
templates/
  robot.html
static/
  css/robot.css
  js/robot.js
```

---

## 🧾 Template Requirements (`robot.html`)

Copilot must generate:

- Jinja2 template extending a base layout (if provided)
- Robot display area
- Control panel with grouped buttons
- Proper IDs for JS targeting

### Required IDs

- `robot-canvas`
- `btn-pink`
- `btn-blue`
- `btn-left`
- `btn-right`
- `btn-up`
- `btn-down`
- `btn-eat`
- `btn-dance`

---

## 🎨 CSS Requirements

Copilot should:

- Create robot using CSS or SVG parts:
  - head
  - body
  - arms
  - legs
  - eyes
  - mouth
- Support color theme switch (pink/blue)
- Include keyframe animations for:
  - walking legs
  - flying hands
  - eating mouth
  - dancing motion

---

## ⚙️ JavaScript Behavior

Copilot must generate JS that:

### Robot Rendering
- Creates robot element dynamically
- Applies selected color class

### Movement
- Uses CSS transforms (`translateX`, `translateY`)
- Maintains robot position state

### Animations
- Adds/removes animation classes:
  - `.walk`
  - `.fly`
  - `.eat`
  - `.dance`

---

## 🧪 Accessibility & UX

- Disable action buttons until robot exists
- Smooth transitions
- Cursor pointer on buttons

---

## 📦 Expected Output

Copilot should generate:

1. `robot.html` (Jinja2 template)
2. `robot.css` (styles + animations)
3. `robot.js` (behavior)

---

## ✨ Extra (Optional)

- Sound effect placeholders
- Status text: “Robot is walking…”
- Reset button

---

## 🔒 Strict Instructions to Copilot

- Do NOT use frameworks
- Do NOT inline all CSS/JS inside HTML
- Use clean, modular structure
- Use semantic HTML
