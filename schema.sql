-- Run this script in your Supabase SQL Editor

-- 1. Create the Users Table
CREATE TABLE public.users (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    mobile TEXT UNIQUE NOT NULL,
    name TEXT,
    type TEXT CHECK (type IN ('guard', 'resident', 'admin', 'guest')),
    flat_number TEXT,
    joining_date TEXT,
    living_since_date TEXT,
    photo TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 2. Create the Visitors Table
CREATE TABLE public.visitors (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    mobile TEXT NOT NULL,
    reason TEXT,
    est_time TEXT,
    from_location TEXT,
    flat_number TEXT,
    photo TEXT,
    status TEXT DEFAULT 'pending'::text,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- 3. Temporarily disable Row Level Security (RLS) for testing purposes
-- Note: In a production app, you should securely configure RLS policies
ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
ALTER TABLE public.visitors DISABLE ROW LEVEL SECURITY;

-- 4. Enable Realtime on the tables so React can listen to inserts/updates seamlessly
ALTER PUBLICATION supabase_realtime ADD TABLE public.users;
ALTER PUBLICATION supabase_realtime ADD TABLE public.visitors;

-- 5. Insert Mock Data (The users you were relying on from Redux)
INSERT INTO public.users (mobile, type, name, joining_date, photo)
VALUES ('9307996477', 'guard', 'Ritik Parte', '15 Aug 2023', 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80')
ON CONFLICT (mobile) DO NOTHING;

INSERT INTO public.users (mobile, type, name, living_since_date, flat_number, photo)
VALUES ('7387912883', 'resident', 'Rithik S', '01 Jan 2022', '202', 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?ixlib=rb-1.2.1&auto=format&fit=facearea&facepad=2&w=256&h=256&q=80')
ON CONFLICT (mobile) DO NOTHING;
-- 3. Create the Deliveries Table
CREATE TABLE public.deliveries (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    flat_number TEXT NOT NULL,
    courier TEXT,
    status TEXT DEFAULT 'Waiting',
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Temporarily disable RLS for testing
ALTER TABLE public.deliveries DISABLE ROW LEVEL SECURITY;

-- Enable Realtime so Resident gets live updates
ALTER PUBLICATION supabase_realtime ADD TABLE public.deliveries;

-- 4. Create the Announcements Table
CREATE TABLE public.announcements (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    message TEXT NOT NULL,
    created_by TEXT,
    timestamp TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Disable RLS for testing
ALTER TABLE public.announcements DISABLE ROW LEVEL SECURITY;

-- 5. Create the Pre-approvals Table
CREATE TABLE public.pre_approvals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    resident_id UUID REFERENCES public.users(id),
    visitor_name TEXT NOT NULL,
    visitor_mobile TEXT NOT NULL,
    expected_date DATE NOT NULL,
    status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'used', 'expired')),
    pass_code TEXT UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Realtime for pre-approvals
ALTER PUBLICATION supabase_realtime ADD TABLE public.pre_approvals;
ALTER TABLE public.pre_approvals DISABLE ROW LEVEL SECURITY;

-- 6. Create the Service Requests Table
CREATE TABLE public.service_requests (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    resident_id UUID REFERENCES public.users(id),
    category TEXT NOT NULL CHECK (category IN ('Plumbing', 'Electrical', 'Cleaning', 'Carpentry', 'Other')),
    description TEXT,
    preferred_time TEXT,
    status TEXT DEFAULT 'open' CHECK (status IN ('open', 'in-progress', 'completed', 'cancelled')),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Realtime for service requests
ALTER PUBLICATION supabase_realtime ADD TABLE public.service_requests;
ALTER TABLE public.service_requests DISABLE ROW LEVEL SECURITY;

-- 7. Create the Panic Alerts Table
CREATE TABLE public.panic_alerts (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    resident_id UUID REFERENCES public.users(id),
    status TEXT DEFAULT 'active' CHECK (status IN ('active', 'resolved')),
    resolved_by UUID REFERENCES public.users(id),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Enable Realtime for panic alerts
ALTER PUBLICATION supabase_realtime ADD TABLE public.panic_alerts;
ALTER TABLE public.panic_alerts DISABLE ROW LEVEL SECURITY;
