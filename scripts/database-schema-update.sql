-- Add likes and comments tables for news interactions

-- News likes table
CREATE TABLE IF NOT EXISTS news_likes (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  news_id UUID REFERENCES news(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(news_id, user_id)
);

-- News comments table
CREATE TABLE IF NOT EXISTS news_comments (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  news_id UUID REFERENCES news(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Function to increment news views
CREATE OR REPLACE FUNCTION increment_news_views(news_id UUID)
RETURNS void AS $$
BEGIN
  UPDATE news 
  SET views = views + 1 
  WHERE id = news_id;
END;
$$ LANGUAGE plpgsql;

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_news_likes_news_id ON news_likes(news_id);
CREATE INDEX IF NOT EXISTS idx_news_likes_user_id ON news_likes(user_id);
CREATE INDEX IF NOT EXISTS idx_news_comments_news_id ON news_comments(news_id);
CREATE INDEX IF NOT EXISTS idx_news_comments_created_at ON news_comments(created_at);

-- Add job titles and functions tables for dynamic management
CREATE TABLE IF NOT EXISTS job_titles (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title VARCHAR(255) NOT NULL UNIQUE,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS job_functions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  job_title_id UUID REFERENCES job_titles(id) ON DELETE CASCADE,
  function_name VARCHAR(255) NOT NULL,
  description TEXT,
  is_active BOOLEAN DEFAULT true,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Insert default job titles
INSERT INTO job_titles (title, description) VALUES
('Médico', 'Profesional de la medicina'),
('Enfermero/a', 'Profesional de enfermería'),
('Matrona', 'Profesional especializada en obstetricia'),
('Kinesiólogo/a', 'Profesional de kinesiología y fisioterapia'),
('Psicólogo/a', 'Profesional de psicología'),
('Nutricionista', 'Profesional de nutrición'),
('Administrativo', 'Personal administrativo'),
('Auxiliar', 'Personal auxiliar'),
('Director/a', 'Cargo directivo'),
('Coordinador/a', 'Cargo de coordinación'),
('Técnico', 'Personal técnico especializado')
ON CONFLICT (title) DO NOTHING;

-- Insert sample functions for some job titles
INSERT INTO job_functions (job_title_id, function_name, description)
SELECT jt.id, 'Atención primaria', 'Atención médica de primer nivel'
FROM job_titles jt WHERE jt.title = 'Médico'
UNION ALL
SELECT jt.id, 'Medicina familiar', 'Especialización en medicina familiar'
FROM job_titles jt WHERE jt.title = 'Médico'
UNION ALL
SELECT jt.id, 'Cuidados de enfermería', 'Cuidados directos al paciente'
FROM job_titles jt WHERE jt.title = 'Enfermero/a'
UNION ALL
SELECT jt.id, 'Educación sanitaria', 'Educación en salud a la comunidad'
FROM job_titles jt WHERE jt.title = 'Enfermero/a';
