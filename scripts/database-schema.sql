-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Users table
CREATE TABLE users (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  rut VARCHAR(12) UNIQUE NOT NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) UNIQUE NOT NULL,
  birth_date DATE NOT NULL,
  job_title VARCHAR(255) NOT NULL,
  functions TEXT NOT NULL,
  avatar_url TEXT,
  is_active BOOLEAN DEFAULT true,
  role VARCHAR(50) DEFAULT 'user',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- News table
CREATE TABLE news (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title VARCHAR(500) NOT NULL,
  description TEXT NOT NULL,
  content TEXT NOT NULL,
  category VARCHAR(100) NOT NULL,
  author_id UUID REFERENCES users(id),
  featured BOOLEAN DEFAULT false,
  published BOOLEAN DEFAULT false,
  image_url TEXT,
  video_url TEXT,
  views INTEGER DEFAULT 0,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Events table
CREATE TABLE events (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  description TEXT,
  event_date TIMESTAMP WITH TIME ZONE NOT NULL,
  location VARCHAR(255),
  max_attendees INTEGER,
  created_by UUID REFERENCES users(id),
  category VARCHAR(100),
  is_recurring BOOLEAN DEFAULT false,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Event attendees table
CREATE TABLE event_attendees (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  event_id UUID REFERENCES events(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  status VARCHAR(20) DEFAULT 'registered',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(event_id, user_id)
);

-- Programs table
CREATE TABLE programs (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  coordinator_id UUID REFERENCES users(id),
  status VARCHAR(50) DEFAULT 'active',
  start_date DATE,
  end_date DATE,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Program members table
CREATE TABLE program_members (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  program_id UUID REFERENCES programs(id) ON DELETE CASCADE,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  role VARCHAR(100),
  joined_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(program_id, user_id)
);

-- Notifications table
CREATE TABLE notifications (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  message TEXT NOT NULL,
  type VARCHAR(50) NOT NULL,
  read BOOLEAN DEFAULT false,
  action_url TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX idx_users_rut ON users(rut);
CREATE INDEX idx_news_category ON news(category);
CREATE INDEX idx_news_published ON news(published);
CREATE INDEX idx_events_date ON events(event_date);
CREATE INDEX idx_notifications_user_read ON notifications(user_id, read);

-- Insert sample data
INSERT INTO users (rut, name, email, birth_date, job_title, functions, role) VALUES
('12345678-9', 'Dr. María González', 'maria.gonzalez@cesfam.cl', '1985-03-15', 'Médico', 'Atención primaria, medicina familiar', 'admin'),
('98765432-1', 'Enf. Carmen Silva', 'carmen.silva@cesfam.cl', '1990-07-22', 'Enfermero/a', 'Cuidados de enfermería, educación sanitaria', 'user'),
('11111111-1', 'Psic. Roberto Martínez', 'roberto.martinez@cesfam.cl', '1988-12-03', 'Psicólogo/a', 'Salud mental comunitaria, terapia familiar', 'user'),
('22222222-2', 'Dr. Luis Fernández', 'luis.fernandez@cesfam.cl', '1982-09-18', 'Médico', 'Medicina interna, investigación clínica', 'user');

INSERT INTO programs (name, description, coordinator_id, status) VALUES
('Programa Cardiovascular', 'Prevención y tratamiento de enfermedades cardiovasculares', (SELECT id FROM users WHERE rut = '12345678-9'), 'active'),
('Programa Diabetes', 'Control y seguimiento de pacientes diabéticos', (SELECT id FROM users WHERE rut = '98765432-1'), 'active'),
('Programa Salud Mental', 'Apoyo psicológico y salud mental comunitaria', (SELECT id FROM users WHERE rut = '11111111-1'), 'active');

INSERT INTO news (title, description, content, category, author_id, featured, published) VALUES
('Nuevo Protocolo Cardiovascular Implementado', 'Se ha implementado el nuevo protocolo de atención para pacientes cardiovasculares, mejorando la eficiencia en un 30%', 'El nuevo protocolo cardiovascular incluye técnicas avanzadas de diagnóstico y tratamiento que han demostrado mejorar significativamente los resultados en pacientes...', 'Protocolos', (SELECT id FROM users WHERE rut = '12345678-9'), true, true),
('Taller de Actualización en Diabetes Tipo 2', 'Nuevas técnicas de manejo y seguimiento de pacientes diabéticos según las últimas guías clínicas', 'El taller abordará las últimas actualizaciones en el manejo de diabetes tipo 2, incluyendo nuevos medicamentos y técnicas de monitoreo...', 'Capacitación', (SELECT id FROM users WHERE rut = '98765432-1'), false, true);

INSERT INTO events (title, description, event_date, location, max_attendees, created_by, category) VALUES
('Reunión Equipo Cardiovascular', 'Revisión mensual de casos y protocolos', '2025-01-30 09:00:00+00', 'Sala de Juntas', 15, (SELECT id FROM users WHERE rut = '12345678-9'), 'Reunión'),
('Capacitación Diabetes', 'Taller práctico sobre manejo de diabetes', '2025-01-30 11:30:00+00', 'Auditorio Principal', 25, (SELECT id FROM users WHERE rut = '98765432-1'), 'Capacitación'),
('Evaluación Mensual', 'Evaluación de indicadores del mes', '2025-01-30 14:00:00+00', 'Oficina Administrativa', 8, (SELECT id FROM users WHERE rut = '12345678-9'), 'Evaluación');
