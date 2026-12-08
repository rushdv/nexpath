# NexPath — Entity-Relationship (ER) Diagram

> **Recommended for Academic Report (Chen Notation):**  
> Open [`docs/er_diagram_chen.drawio`](er_diagram_chen.drawio) in [app.diagrams.net](https://app.diagrams.net) (**File → Open from → Device**) and export as **PNG (300%)** or **PDF**. It uses textbook **Chen Notation** (Rectangles for Entities, Diamonds for Relationships, Ovals for Attributes with underlined Primary Keys, and `1`/`N`/`M` cardinalities).

---

## 1. Visual ER Diagram (Mermaid Crow's Foot)

> Preview directly on GitHub, VS Code, or paste into [mermaid.live](https://mermaid.live/).

```mermaid
erDiagram
    DEPARTMENTS ||--o{ STUDENTS : "enrolls"
    STUDENTS ||--o{ STUDENT_COURSES : "takes"
    COURSES ||--o{ STUDENT_COURSES : "enrolled in"
    STUDENTS ||--o{ STUDENT_SKILLS : "assessed in"
    SKILLS ||--o{ STUDENT_SKILLS : "rated by"
    STUDENTS ||--o{ STUDENT_TECHNOLOGIES : "uses"
    TECHNOLOGIES ||--o{ STUDENT_TECHNOLOGIES : "adopted by"
    STUDENTS ||--o{ PREDICTIONS : "receives"
    CAREER_PATHS ||--o{ PREDICTIONS : "matched in"
    CAREER_PATHS ||--o{ CAREER_SKILL_REQUIREMENTS : "requires"
    SKILLS ||--o{ CAREER_SKILL_REQUIREMENTS : "weighted for"
    SKILLS ||--o{ LEARNING_RESOURCES : "covered by"

    DEPARTMENTS {
        int dept_id PK
        nvarchar dept_code UK
        nvarchar dept_name
        nvarchar faculty_name
    }

    STUDENTS {
        int student_id PK
        nvarchar student_code UK
        nvarchar full_name
        nvarchar email UK
        nvarchar password_hash
        decimal cgpa
        int semester
        int dept_id FK
        nvarchar role
        bit is_active
        datetime2 created_at
    }

    COURSES {
        int course_id PK
        nvarchar course_code UK
        nvarchar course_name
        nvarchar category
        int credit_hours
    }

    STUDENT_COURSES {
        int student_id PK, FK
        int course_id PK, FK
        nvarchar grade
        nvarchar status
        int completed_semester
    }

    SKILLS {
        int skill_id PK
        nvarchar skill_name UK
        nvarchar category
        nvarchar description
    }

    STUDENT_SKILLS {
        int student_id PK, FK
        int skill_id PK, FK
        decimal proficiency_score
        nvarchar skill_level
        datetime2 assessed_at
    }

    TECHNOLOGIES {
        int tech_id PK
        nvarchar tech_name UK
        nvarchar tech_type
    }

    STUDENT_TECHNOLOGIES {
        int student_id PK, FK
        int tech_id PK, FK
        nvarchar experience_level
        decimal years_used
    }

    CAREER_PATHS {
        int career_id PK
        nvarchar career_name UK
        nvarchar domain
        int avg_salary_usd
        nvarchar demand_level
        nvarchar description
    }

    CAREER_SKILL_REQUIREMENTS {
        int career_id PK, FK
        int skill_id PK, FK
        decimal required_score
        decimal weight
    }

    PREDICTIONS {
        int prediction_id PK
        int student_id FK
        int career_id FK
        decimal match_score
        nvarchar ai_summary
        datetime2 predicted_at
    }

    LEARNING_RESOURCES {
        int resource_id PK
        int skill_id FK
        nvarchar title
        nvarchar platform
        nvarchar difficulty
        nvarchar resource_url
    }
```

---

## 2. Relationship Cardinality Summary

| Parent Entity | Child / Junction Entity | Cardinality | Description |
| :--- | :--- | :---: | :--- |
| `Departments` | `Students` | **1 : N** | One department has many students; each student belongs to one department. |
| `Students` ↔ `Courses` | `Student_Courses` | **M : N** | A student completes many courses; a course is taken by many students (stores grade & status). |
| `Students` ↔ `Skills` | `Student_Skills` | **M : N** | A student has proficiency scores across many skills; each skill is assessed across many students. |
| `Students` ↔ `Technologies` | `Student_Technologies` | **M : N** | A student knows multiple languages/tools; each technology is used by many students. |
| `Career_Paths` ↔ `Skills` | `Career_Skill_Requirements` | **M : N** | Each career path requires multiple skills with specific target scores and weights. |
| `Students` | `Predictions` | **1 : N** | A student can generate multiple career prediction runs over time. |
| `Career_Paths` | `Predictions` | **1 : N** | A career path can be predicted as a top match for many students. |
| `Skills` | `Learning_Resources` | **1 : N** | Each skill has multiple curated learning resources for closing skill gaps. |
