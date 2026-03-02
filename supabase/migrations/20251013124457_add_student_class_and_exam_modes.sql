/*
  # Ajout de la classe étudiant et des modes d'examen

  ## 1. Modifications des Tables

  ### Table `users`
  Ajout de colonnes pour les étudiants:
  - `class_name` (text) - Nom de la classe (ex: "Bac+3 Digital")
  - `academic_year` (text) - Année académique (ex: "2024-2025")

  ### Table `exams`
  Ajout de colonnes pour les modes d'examen:
  - `exam_mode` (text) - Mode: 'official' (examen officiel) ou 'training' (entraînement)
  - `allow_pause` (boolean) - Autoriser la pause pendant l'examen
  - `instant_feedback` (boolean) - Afficher le feedback instantané après chaque question
  - `can_review_answers` (boolean) - Autoriser la révision des réponses

  ## 2. Valeurs par défaut
  - Mode par défaut: 'official'
  - Pause désactivée par défaut pour le mode officiel
  - Feedback instantané désactivé par défaut

  ## 3. Sécurité
  - Les contraintes CHECK garantissent des valeurs valides
  - Les politiques RLS existantes restent inchangées
*/

-- Ajouter les colonnes de classe et année aux utilisateurs
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'class_name'
  ) THEN
    ALTER TABLE users ADD COLUMN class_name text;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'users' AND column_name = 'academic_year'
  ) THEN
    ALTER TABLE users ADD COLUMN academic_year text;
  END IF;
END $$;

-- Ajouter les colonnes de mode d'examen
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'exams' AND column_name = 'exam_mode'
  ) THEN
    ALTER TABLE exams ADD COLUMN exam_mode text DEFAULT 'official' CHECK (exam_mode IN ('official', 'training'));
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'exams' AND column_name = 'allow_pause'
  ) THEN
    ALTER TABLE exams ADD COLUMN allow_pause boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'exams' AND column_name = 'instant_feedback'
  ) THEN
    ALTER TABLE exams ADD COLUMN instant_feedback boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'exams' AND column_name = 'can_review_answers'
  ) THEN
    ALTER TABLE exams ADD COLUMN can_review_answers boolean DEFAULT true;
  END IF;
END $$;

-- Ajouter une colonne pour le mode pause dans student_exams
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'student_exams' AND column_name = 'is_paused'
  ) THEN
    ALTER TABLE student_exams ADD COLUMN is_paused boolean DEFAULT false;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'student_exams' AND column_name = 'paused_at'
  ) THEN
    ALTER TABLE student_exams ADD COLUMN paused_at timestamptz;
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'student_exams' AND column_name = 'total_pause_time_seconds'
  ) THEN
    ALTER TABLE student_exams ADD COLUMN total_pause_time_seconds integer DEFAULT 0;
  END IF;
END $$;

-- Mettre à jour les données existantes avec des valeurs par défaut
UPDATE users 
SET class_name = 'Bac+3 Digital', 
    academic_year = '2024-2025'
WHERE role = 'student' AND class_name IS NULL;

-- Mettre à jour les examens existants avec le mode officiel par défaut
UPDATE exams 
SET exam_mode = 'official',
    allow_pause = false,
    instant_feedback = false,
    can_review_answers = true
WHERE exam_mode IS NULL;
