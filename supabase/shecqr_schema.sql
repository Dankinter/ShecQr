-- ==============================================================================
-- SHECQR CORE DATABASE SCHEMA
-- ==============================================================================
-- Ejecutar en el SQL Editor del proyecto Supabase independiente de shecQR.

-- 1. EXTENSIONS
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- 2. ENUMS
CREATE TYPE shecqr_role AS ENUM ('MATRIZ', 'BRANCH');

-- 3. TABLES

-- Sucursales / Filiales
CREATE TABLE public.shecqr_branches (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    name TEXT NOT NULL,
    address TEXT,
    capital_assigned NUMERIC(15,2) DEFAULT 0,
    is_headquarters BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Perfiles de Usuarios (Mapeo a auth.users)
CREATE TABLE public.shecqr_profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    role shecqr_role NOT NULL DEFAULT 'BRANCH',
    branch_id UUID REFERENCES public.shecqr_branches(id) ON DELETE SET NULL,
    document_type TEXT,
    document_number TEXT UNIQUE,
    full_name TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Clientes (Prestatarios)
CREATE TABLE public.shecqr_clients (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    document_type TEXT NOT NULL, -- Ej: CPF, DNI, RUT
    document_number TEXT UNIQUE NOT NULL,
    full_name TEXT NOT NULL,
    phone TEXT,
    address TEXT,
    latitude NUMERIC(10,7),
    longitude NUMERIC(10,7),
    qr_identity TEXT UNIQUE,
    branch_id UUID REFERENCES public.shecqr_branches(id) ON DELETE SET NULL,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Préstamos (Esquema preliminar para el Dashboard)
CREATE TABLE public.shecqr_loans (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    client_id UUID REFERENCES public.shecqr_clients(id) ON DELETE CASCADE,
    branch_id UUID REFERENCES public.shecqr_branches(id) ON DELETE CASCADE,
    principal_amount NUMERIC(15,2) NOT NULL,
    interest_rate NUMERIC(5,2) NOT NULL,
    status TEXT DEFAULT 'ACTIVE', -- ACTIVE, PAID, DEFAULTED
    issued_at TIMESTAMPTZ DEFAULT NOW()
);

-- Pagos / Cobros en Terreno (Geocercados)
CREATE TABLE public.shecqr_payments (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    loan_id UUID REFERENCES public.shecqr_loans(id) ON DELETE CASCADE,
    worker_id UUID REFERENCES public.shecqr_profiles(id) ON DELETE SET NULL,
    amount NUMERIC(15,2) NOT NULL,
    latitude NUMERIC(10,7) NOT NULL,
    longitude NUMERIC(10,7) NOT NULL,
    distance_to_client NUMERIC(10,2), -- en metros
    photo_evidence TEXT,
    status TEXT DEFAULT 'COMPLETED', -- COMPLETED, SUSPICIOUS
    created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 4. ROW LEVEL SECURITY (RLS)

ALTER TABLE public.shecqr_branches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shecqr_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shecqr_clients ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shecqr_loans ENABLE ROW LEVEL SECURITY;

-- Políticas para Profiles
CREATE POLICY "Profiles can view own data" ON public.shecqr_profiles FOR SELECT USING (auth.uid() = id);

-- Políticas para Branches
CREATE POLICY "Branches visible to authenticated" ON public.shecqr_branches FOR SELECT USING (auth.role() = 'authenticated');

-- Políticas para Clients
CREATE POLICY "Clients visible to authenticated" ON public.shecqr_clients FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Clients insertable by authenticated" ON public.shecqr_clients FOR INSERT WITH CHECK (auth.role() = 'authenticated');

-- Políticas para Loans
CREATE POLICY "Loans visible to authenticated" ON public.shecqr_loans FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Loans insertable by authenticated" ON public.shecqr_loans FOR INSERT WITH CHECK (auth.role() = 'authenticated');
