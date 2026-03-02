# IRIS Online Exam Platform

Modern, responsive exam platform for IRIS higher education students.

## Features

- **Authentication**: Role-based access for students and teachers with session management
- **Exam Management**: View assigned exams with status filtering (upcoming, ongoing, completed)
- **Exam Taking**:
  - Persistent timer with 5-minute and 1-minute warnings
  - Autosave every 30 seconds
  - Progress tracking and question navigation
  - Support for multiple question types (single-choice, multiple-choice, true/false, short text)
  - Optional notes for each question
  - Image support for questions and answers
- **Results**: Detailed feedback with scores, percentages, ranking, and answer review
- **Anti-Cheating**: Right-click disabled, copy prevention, tab switch detection
- **Design**: IRIS branded with primary color #f9b104, clean and fluid interface

## Setup

### 1. Seed Sample Data

Call the seed endpoint to create sample users and exams:

```bash
curl -X POST ${VITE_SUPABASE_URL}/functions/v1/seed-data \
  -H "Authorization: Bearer ${VITE_SUPABASE_ANON_KEY}"
```

This creates:
- **Student**: email: `etudiant@iris.com`, username: `etudiant`, password: `password123`
- **Teacher**: email: `prof@iris.com`, username: `prof`, password: `password123`
- Two sample exams with questions

### 2. Login

Use student credentials to access the exam platform:
- Username or Email: `etudiant` or `etudiant@iris.com`
- Password: `password123`

## Technology Stack

- Vue 3 + TypeScript
- Tailwind CSS
- Pinia (state management)
- Vue Router
- Supabase (database + edge functions)
- Axios

## Development

```bash
npm install
npm run dev
```

## Build

```bash
npm run build
```
