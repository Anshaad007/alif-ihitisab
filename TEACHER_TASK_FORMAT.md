# Teacher Task Import Format

This document explains the JSON format for creating custom tasks that students can import into their ALIF Tracker.

## JSON Structure

```json
{
  "teacherName": "Teacher Name",
  "class": "Grade 5",
  "description": "Special tasks for Ramadan month",
  "tasks": [
    {
      "id": 15,
      "text": "Did you read Quran for 30 minutes today?",
      "category": "quran",
      "icon": "📖",
      "translationKey": "ramadanQuran30"
    },
    {
      "id": 16,
      "text": "Did you help your parents with iftar preparation?",
      "category": "akhlaq",
      "icon": "🤲",
      "translationKey": "helpIftar"
    }
  ]
}
```

## Required Fields

### Main Object
- `teacherName` (string): Name of the teacher creating the tasks
- `class` (string, optional): Class or grade level
- `description` (string, optional): Description of the task set
- `tasks` (array): Array of task objects

### Task Object
Each task must contain:
- `id` (number): Unique identifier (use numbers 15+ to avoid conflicts with default tasks)
- `text` (string): The question/task text that students will see
- `category` (string): Category of the task (ibadah, akhlaq, quran, study, salah, character, or custom)
- `icon` (string): Emoji icon for the task
- `translationKey` (string): Unique key for translations

## Categories

Standard categories:
- `ibadah` - Worship activities
- `akhlaq` - Character and manners
- `quran` - Quran-related tasks
- `study` - Academic tasks
- `salah` - Prayer activities
- `character` - Character building
- `custom` - Custom categories

## ID Guidelines

- Use IDs 15 and above to avoid conflicts with default tasks (0-14)
- Each task must have a unique ID
- IDs should be consecutive but don't have to be

## Example Complete File

```json
{
  "teacherName": "Ustadh Ahmed",
  "class": "Grade 4 Boys",
  "description": "Ramadan Special Tasks 2026",
  "tasks": [
    {
      "id": 15,
      "text": "Did you attend Taraweeh prayers at the mosque?",
      "category": "salah",
      "icon": "🕌",
      "translationKey": "taraweehMosque"
    },
    {
      "id": 16,
      "text": "Did you give charity (sadaqa) today?",
      "category": "akhlaq",
      "icon": "💝",
      "translationKey": "dailySadaqa"
    },
    {
      "id": 17,
      "text": "Did you memorize the new Quran verse assigned today?",
      "category": "quran",
      "icon": "🧠",
      "translationKey": "memorizeVerse"
    },
    {
      "id": 18,
      "text": "Did you control your anger when provoked?",
      "category": "character",
      "icon": "😌",
      "translationKey": "controlAnger"
    }
  ]
}
```

## How to Share with Students

1. Create the JSON file using the format above
2. Save it with a descriptive name (e.g., "ramadan-tasks-grade4.json")
3. Share the file with students via email, messaging apps, or classroom platforms
4. Students will import it using the "Import Teacher Tasks" button in the Setup tab

## Best Practices

- Keep task questions clear and simple
- Use appropriate emojis that students can understand
- Choose meaningful categories for better organization
- Test the JSON file before sharing with students
- Include your name and class information for identification

## Validation

The system will validate:
- JSON format is correct
- Required fields are present
- Task IDs are unique
- All required task properties exist

Invalid files will show error messages to help identify issues.
