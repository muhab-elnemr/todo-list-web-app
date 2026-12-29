# To-do list web app

A task list that runs entirely in the browser with HTML, Bootstrap 5 and plain JavaScript. Tasks are kept in `localStorage`, so they are still there after a reload.

Written for an Internet Programming course.

What it does:

- add a task with a title, date, time and priority
- separate Active, Done and Overdue boards, with a counter for each and for all tasks
- sort by newest, oldest, priority or due date
- edit and delete a task, mark it done, undo it, or clear all completed tasks
- switch between light and dark mode; the chosen theme is saved too

## Files

- `index.html` - the page: navbar with the view filters, the summary counters, the task form, the sort control and the three task tables.
- `css/style.css` - the styling, using CSS variables, plus the dark theme rules.
- `js/app.js` - task creation, rendering, sorting, filtering, theme switching and local storage.
- `logo.png` - the logo in the navbar.
- `To-Do-Website-Report.pdf` - the written report: objectives, technology stack, main features, file structure, an explanation of the HTML, CSS and JavaScript, the user interaction flow and a conclusion.

## Running

Open `index.html` in a browser. There is no build step and no server. Bootstrap is loaded from a CDN, so the styling needs an internet connection.
