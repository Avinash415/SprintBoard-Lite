# com.avinash.sprintboard.SprintBoardLite

# SprintBoard Lite

A lightweight task management application built with **SAPUI5**. SprintBoard Lite helps users create, organize, track and manage team tasks through a clean dashboard and task-detail interface.

## Overview

SprintBoard Lite provides a centralized view of team tasks, including their categories, priorities, statuses and due dates. Users can create new tasks, update existing tasks, search and filter the task list, and monitor task progress.

The application uses SAPUI5 XML Views, JavaScript Controllers and JSONModel for client-side data management.

## Features

### 1. Task Dashboard
- View all available tasks in a structured table.
- Display task statistics:
  - Open Tasks
  - Due This Week
  - Completed Tasks
- View the total number of tasks.
- Navigate to a task's detail page by selecting its row.

### 2. Task Management
- Create new tasks.
- Edit existing task information.
- Delete tasks with confirmation.
- Mark tasks as completed.
- Add tasks to favorites.

### 3. Search and Filtering
- Search tasks by title.
- Filter tasks by status:
  - Open
  - In Progress
  - Done
- Filter tasks by category:
  - Learning
  - Planning
  - Onboarding
- Sort tasks by due date.
- Group tasks by category.
- Reset search, filters and sorting.

### 4. Task Details
- View complete task information.
- Display task ID, title, category, priority and status.
- View due date and description.
- View favorite status.
- Edit, delete or complete a task.
- Navigate back to the dashboard using application navigation or browser history.

### 5. Task Validation
- Task title must contain between 4 and 70 characters.
- Category is required.
- Due date is required.
- Priority is selected from Low, Medium and High.

## Technology Stack

| Technology | Purpose |
|---|---|
| SAPUI5 | Frontend application framework |
| XML Views | UI layout and declarative data binding |
| JavaScript | Application logic |
| JSONModel | Client-side data management |
| SAPUI5 Controls | Tables, dialogs, buttons, forms and status indicators |
| UI5 Routing | Navigation between dashboard and detail views |
| CSS3 | Custom styling |
| UI5 CLI | Local development and production builds |
| Git & GitHub | Version control and source-code hosting |

## Project Structure

```text
SprintBoardLite/
   ├── webapp/
   │   ├── controller/
   │   │   ├── Detail.controller.js
   │   │   └── Overview.controller.js
   │   │
   │   |── css/
   │   │   └── style.css
   │   │
   │   ├── fragment/
   │   │   ├── overview/
   │   │   │   ├── AppHeader.fragment.xml
   │   │   │   ├── FooterTip.fragment.xml
   │   │   │   ├── TaskManagement.fragment.xml
   │   │   │   └── TaskStatistics.fragment.xml
   │   │   └── TaskEditor.fragment.xml
   │   │
   │   ├── i18n/
   │   ├── model/
   │   │   ├── formatter.js
   │   │   ├── models.js
   │   │   └── tasks.json
   │   │
   │   │── service/
   │   │   └── TaskService.js
   │   │
   │   ├── view/
   │   │   ├── App.view.xml
   │   │   ├── Detail.view.xml
   │   │   └── Overview.view.xml
   │   │
   │   ├── Component.js
   │   ├── index.html
   │   └── manifest.json
   │
   ├── eslint.config.mjs
   ├── package.json
   └── ui5.yaml
```

## Task Data Structure

Tasks are currently stored in `webapp/model/tasks.json`.

Each task contains the following properties:

| Property | Description |
|---|---|
| id | Unique task identifier |
| title | Task title |
| category | Task category |
| priority | Low, Medium or High |
| status | Open, In Progress or Done |
| dueDate | Task due date |
| description | Task description |
| favorite | Favorite status (true/false) |

Example:

```json
{
  "id": "T101",
  "title": "Draft Kickoff Checklist",
  "category": "Onboarding",
  "priority": "High",
  "status": "Open",
  "dueDate": "2026-11-18",
  "description": "Prepare project kickoff agenda and checklist.",
  "favorite": false
}
```

## Application Architecture

```text
              SprintBoard Lite
                     |
                     |
              SAPUI5 Application
                     |
          +----------+----------+
          |                     |
     Overview Page         Detail Page
          |                     |
          |                     |
   Overview Controller    Detail Controller
          |                     |
          +----------+----------+
                     |
                  JSONModel
                     |
                 tasks.json
```

## Installation and Local Setup

### Prerequisites

Install the following tools:

- Node.js
- npm
- Visual Studio Code
- Git
- SAPUI5 CLI

### 1. Clone the Repository

```bash
git clone <YOUR_GITHUB_REPOSITORY_URL>
```

### 2. Navigate to the Application Directory

```bash
cd SprintBoard-Lite/SprintBoardLite
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Run the Application Locally

```bash
ui5 serve --open index.html
```

The UI5 development server will start. Open the local URL displayed in your terminal if your browser does not open automatically.

## Production Build

To generate the production build:

```bash
ui5 build --all
```

The generated production files are placed in the `dist/` directory.

## Author

**Avinash Kumar**

GitHub: [Avinash415](https://github.com/Avinash415)

---

*SprintBoard Lite — Plan, track and finish team tasks efficiently.*
