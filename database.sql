--
-- PostgreSQL database dump
--

\restrict LpK8Y6CzGP8EjT8BrYb1RBmaWF8IV9Q43V8KxuRcdO5JE0fzSGOFkcFqHiOQM11

-- Dumped from database version 16.12 (7bcf9ab)
-- Dumped by pg_dump version 16.10

SET statement_timeout = 0;
SET lock_timeout = 0;
SET idle_in_transaction_session_timeout = 0;
SET client_encoding = 'UTF8';
SET standard_conforming_strings = on;
SELECT pg_catalog.set_config('search_path', '', false);
SET check_function_bodies = false;
SET xmloption = content;
SET client_min_messages = warning;
SET row_security = off;

DROP INDEX IF EXISTS _system.idx_replit_database_migrations_v1_build_id;
ALTER TABLE IF EXISTS ONLY public.site_settings DROP CONSTRAINT IF EXISTS site_settings_pkey;
ALTER TABLE IF EXISTS ONLY public.site_settings DROP CONSTRAINT IF EXISTS site_settings_key_unique;
ALTER TABLE IF EXISTS ONLY public.services DROP CONSTRAINT IF EXISTS services_pkey;
ALTER TABLE IF EXISTS ONLY public.quote_requests DROP CONSTRAINT IF EXISTS quote_requests_pkey;
ALTER TABLE IF EXISTS ONLY public.portfolio DROP CONSTRAINT IF EXISTS portfolio_pkey;
ALTER TABLE IF EXISTS ONLY public.job_types DROP CONSTRAINT IF EXISTS job_types_pkey;
ALTER TABLE IF EXISTS ONLY public.job_types DROP CONSTRAINT IF EXISTS job_types_name_ar_unique;
ALTER TABLE IF EXISTS ONLY public.job_applications DROP CONSTRAINT IF EXISTS job_applications_pkey;
ALTER TABLE IF EXISTS ONLY public.experience_levels DROP CONSTRAINT IF EXISTS experience_levels_pkey;
ALTER TABLE IF EXISTS ONLY public.experience_levels DROP CONSTRAINT IF EXISTS experience_levels_name_ar_unique;
ALTER TABLE IF EXISTS ONLY public.contact_messages DROP CONSTRAINT IF EXISTS contact_messages_pkey;
ALTER TABLE IF EXISTS ONLY public.clients DROP CONSTRAINT IF EXISTS clients_pkey;
ALTER TABLE IF EXISTS ONLY _system.replit_database_migrations_v1 DROP CONSTRAINT IF EXISTS replit_database_migrations_v1_pkey;
ALTER TABLE IF EXISTS public.site_settings ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.services ALTER COLUMN sort_order DROP DEFAULT;
ALTER TABLE IF EXISTS public.services ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.quote_requests ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.portfolio ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.job_types ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.job_applications ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.experience_levels ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.contact_messages ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS public.clients ALTER COLUMN id DROP DEFAULT;
ALTER TABLE IF EXISTS _system.replit_database_migrations_v1 ALTER COLUMN id DROP DEFAULT;
DROP SEQUENCE IF EXISTS public.site_settings_id_seq;
DROP TABLE IF EXISTS public.site_settings;
DROP SEQUENCE IF EXISTS public.services_sort_order_seq;
DROP SEQUENCE IF EXISTS public.services_id_seq;
DROP TABLE IF EXISTS public.services;
DROP SEQUENCE IF EXISTS public.quote_requests_id_seq;
DROP TABLE IF EXISTS public.quote_requests;
DROP SEQUENCE IF EXISTS public.portfolio_id_seq;
DROP TABLE IF EXISTS public.portfolio;
DROP SEQUENCE IF EXISTS public.job_types_id_seq;
DROP TABLE IF EXISTS public.job_types;
DROP SEQUENCE IF EXISTS public.job_applications_id_seq;
DROP TABLE IF EXISTS public.job_applications;
DROP SEQUENCE IF EXISTS public.experience_levels_id_seq;
DROP TABLE IF EXISTS public.experience_levels;
DROP SEQUENCE IF EXISTS public.contact_messages_id_seq;
DROP TABLE IF EXISTS public.contact_messages;
DROP SEQUENCE IF EXISTS public.clients_id_seq;
DROP TABLE IF EXISTS public.clients;
DROP SEQUENCE IF EXISTS _system.replit_database_migrations_v1_id_seq;
DROP TABLE IF EXISTS _system.replit_database_migrations_v1;
DROP SCHEMA IF EXISTS _system;
--
-- Name: _system; Type: SCHEMA; Schema: -; Owner: -
--

CREATE SCHEMA _system;


SET default_tablespace = '';

SET default_table_access_method = heap;

--
-- Name: replit_database_migrations_v1; Type: TABLE; Schema: _system; Owner: -
--

CREATE TABLE _system.replit_database_migrations_v1 (
    id bigint NOT NULL,
    build_id text NOT NULL,
    deployment_id text NOT NULL,
    statement_count bigint NOT NULL,
    applied_at timestamp with time zone DEFAULT CURRENT_TIMESTAMP
);


--
-- Name: replit_database_migrations_v1_id_seq; Type: SEQUENCE; Schema: _system; Owner: -
--

CREATE SEQUENCE _system.replit_database_migrations_v1_id_seq
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: replit_database_migrations_v1_id_seq; Type: SEQUENCE OWNED BY; Schema: _system; Owner: -
--

ALTER SEQUENCE _system.replit_database_migrations_v1_id_seq OWNED BY _system.replit_database_migrations_v1.id;


--
-- Name: clients; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.clients (
    id integer NOT NULL,
    name_ar text DEFAULT ''::text NOT NULL,
    name_en text DEFAULT ''::text NOT NULL,
    logo_url text NOT NULL,
    website text,
    sort_order integer DEFAULT 0 NOT NULL,
    active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: clients_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.clients_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: clients_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.clients_id_seq OWNED BY public.clients.id;


--
-- Name: contact_messages; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.contact_messages (
    id integer NOT NULL,
    name text NOT NULL,
    phone text NOT NULL,
    email text NOT NULL,
    subject text NOT NULL,
    message text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: contact_messages_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.contact_messages_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: contact_messages_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.contact_messages_id_seq OWNED BY public.contact_messages.id;


--
-- Name: experience_levels; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.experience_levels (
    id integer NOT NULL,
    name_ar text NOT NULL,
    name_en text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: experience_levels_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.experience_levels_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: experience_levels_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.experience_levels_id_seq OWNED BY public.experience_levels.id;


--
-- Name: job_applications; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.job_applications (
    id integer NOT NULL,
    full_name text NOT NULL,
    phone text NOT NULL,
    email text NOT NULL,
    "position" text NOT NULL,
    experience text NOT NULL,
    cover_letter text NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    cv_url text
);


--
-- Name: job_applications_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.job_applications_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: job_applications_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.job_applications_id_seq OWNED BY public.job_applications.id;


--
-- Name: job_types; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.job_types (
    id integer NOT NULL,
    name_ar text NOT NULL,
    name_en text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: job_types_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.job_types_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: job_types_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.job_types_id_seq OWNED BY public.job_types.id;


--
-- Name: portfolio; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.portfolio (
    id integer NOT NULL,
    title_ar text DEFAULT ''::text NOT NULL,
    title_en text DEFAULT ''::text NOT NULL,
    image_url text NOT NULL,
    sort_order integer DEFAULT 0 NOT NULL,
    active boolean DEFAULT true NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    description_ar text DEFAULT ''::text NOT NULL,
    category text DEFAULT ''::text NOT NULL,
    subcategory text DEFAULT ''::text NOT NULL,
    media_type text DEFAULT 'image'::text NOT NULL,
    category_en text DEFAULT ''::text NOT NULL,
    subcategory_en text DEFAULT ''::text NOT NULL
);


--
-- Name: portfolio_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.portfolio_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: portfolio_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.portfolio_id_seq OWNED BY public.portfolio.id;


--
-- Name: quote_requests; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.quote_requests (
    id integer NOT NULL,
    full_name text NOT NULL,
    company text,
    phone text NOT NULL,
    email text NOT NULL,
    service_type text NOT NULL,
    message text NOT NULL,
    status text DEFAULT 'pending'::text NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: quote_requests_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.quote_requests_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: quote_requests_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.quote_requests_id_seq OWNED BY public.quote_requests.id;


--
-- Name: services; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.services (
    id integer NOT NULL,
    name_ar text NOT NULL,
    name_en text NOT NULL,
    description_ar text NOT NULL,
    description_en text DEFAULT ''::text NOT NULL,
    category text DEFAULT 'general'::text NOT NULL,
    icon text DEFAULT 'star'::text NOT NULL,
    image_url text,
    active boolean DEFAULT true NOT NULL,
    sort_order integer NOT NULL,
    created_at timestamp without time zone DEFAULT now() NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL,
    features_ar text DEFAULT '[]'::text NOT NULL,
    features_en text DEFAULT '[]'::text NOT NULL
);


--
-- Name: services_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.services_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: services_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.services_id_seq OWNED BY public.services.id;


--
-- Name: services_sort_order_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.services_sort_order_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: services_sort_order_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.services_sort_order_seq OWNED BY public.services.sort_order;


--
-- Name: site_settings; Type: TABLE; Schema: public; Owner: -
--

CREATE TABLE public.site_settings (
    id integer NOT NULL,
    key text NOT NULL,
    value text NOT NULL,
    updated_at timestamp without time zone DEFAULT now() NOT NULL
);


--
-- Name: site_settings_id_seq; Type: SEQUENCE; Schema: public; Owner: -
--

CREATE SEQUENCE public.site_settings_id_seq
    AS integer
    START WITH 1
    INCREMENT BY 1
    NO MINVALUE
    NO MAXVALUE
    CACHE 1;


--
-- Name: site_settings_id_seq; Type: SEQUENCE OWNED BY; Schema: public; Owner: -
--

ALTER SEQUENCE public.site_settings_id_seq OWNED BY public.site_settings.id;


--
-- Name: replit_database_migrations_v1 id; Type: DEFAULT; Schema: _system; Owner: -
--

ALTER TABLE ONLY _system.replit_database_migrations_v1 ALTER COLUMN id SET DEFAULT nextval('_system.replit_database_migrations_v1_id_seq'::regclass);


--
-- Name: clients id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.clients ALTER COLUMN id SET DEFAULT nextval('public.clients_id_seq'::regclass);


--
-- Name: contact_messages id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contact_messages ALTER COLUMN id SET DEFAULT nextval('public.contact_messages_id_seq'::regclass);


--
-- Name: experience_levels id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experience_levels ALTER COLUMN id SET DEFAULT nextval('public.experience_levels_id_seq'::regclass);


--
-- Name: job_applications id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.job_applications ALTER COLUMN id SET DEFAULT nextval('public.job_applications_id_seq'::regclass);


--
-- Name: job_types id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.job_types ALTER COLUMN id SET DEFAULT nextval('public.job_types_id_seq'::regclass);


--
-- Name: portfolio id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.portfolio ALTER COLUMN id SET DEFAULT nextval('public.portfolio_id_seq'::regclass);


--
-- Name: quote_requests id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quote_requests ALTER COLUMN id SET DEFAULT nextval('public.quote_requests_id_seq'::regclass);


--
-- Name: services id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.services ALTER COLUMN id SET DEFAULT nextval('public.services_id_seq'::regclass);


--
-- Name: services sort_order; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.services ALTER COLUMN sort_order SET DEFAULT nextval('public.services_sort_order_seq'::regclass);


--
-- Name: site_settings id; Type: DEFAULT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.site_settings ALTER COLUMN id SET DEFAULT nextval('public.site_settings_id_seq'::regclass);


--
-- Data for Name: replit_database_migrations_v1; Type: TABLE DATA; Schema: _system; Owner: -
--

COPY _system.replit_database_migrations_v1 (id, build_id, deployment_id, statement_count, applied_at) FROM stdin;
1	6cdffc7c-44d7-489f-bc09-bece21eb1a6a	a79cd3d2-4c66-43b8-a808-ef30dbba74d9	2	2026-05-09 16:24:42.458785+00
2	209572ff-da90-416d-b482-881e511b1cf0	a79cd3d2-4c66-43b8-a808-ef30dbba74d9	2	2026-05-09 17:50:18.816201+00
3	7b148e16-59a9-465b-9bb7-0a54cd0266ec	a79cd3d2-4c66-43b8-a808-ef30dbba74d9	2	2026-05-09 18:48:27.964428+00
4	8cafb328-3085-47cc-88bc-93fbc14b3b98	a79cd3d2-4c66-43b8-a808-ef30dbba74d9	15	2026-05-09 21:20:49.0519+00
5	946f455c-d83f-4ef8-be9c-ec2f9c58690b	a79cd3d2-4c66-43b8-a808-ef30dbba74d9	2	2026-05-09 21:53:34.194324+00
6	452ba981-3b86-45df-8151-8596d68733ac	a79cd3d2-4c66-43b8-a808-ef30dbba74d9	14	2026-05-10 00:45:26.806828+00
\.


--
-- Data for Name: clients; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.clients (id, name_ar, name_en, logo_url, website, sort_order, active, created_at) FROM stdin;
1	شركة هلا اوتو	Hala Auto Co.	/api/storage/objects/media/fcb71f27-0207-49b9-8e50-2838daec353b.png	\N	1	t	2026-05-10 01:08:37.346967
2	شركة مفروشات المطلق	Almutlaq Furniture Co.	/api/storage/objects/media/703f155b-cc4f-4ef3-8786-eca36f75e269.png	\N	2	t	2026-05-10 01:08:38.677732
\.


--
-- Data for Name: contact_messages; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.contact_messages (id, name, phone, email, subject, message, created_at) FROM stdin;
1	Amr Elsayed Rashad	0581213137	amrrashadit@gmail.com	استفسار عام	ضضضضضضضضضضضضضضضضضضضضضضضضضضضضضض	2026-05-09 22:23:46.334202
\.


--
-- Data for Name: experience_levels; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.experience_levels (id, name_ar, name_en, created_at) FROM stdin;
35	أقل من سنة	Less than 1 year	2026-05-09 18:48:39.949827
36	1 - 2 سنة	1 - 2 years	2026-05-09 18:48:39.949827
37	3 - 5 سنوات	3 - 5 years	2026-05-09 18:48:39.949827
38	6 - 9 سنوات	6 - 9 years	2026-05-09 18:48:39.949827
39	10 - 14 سنة	10 - 14 years	2026-05-09 18:48:39.949827
40	+15 سنة	+15 years	2026-05-09 18:48:39.949827
\.


--
-- Data for Name: job_applications; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.job_applications (id, full_name, phone, email, "position", experience, cover_letter, status, created_at, cv_url) FROM stdin;
7	Sara Abd Eltawab Mostafa	01003615740	sam09@fayoum.edu.eg	مدير البنية التحتية	+15 سنة	Ddfcdsf gf ddddddcvjascgv. Cvb	accepted	2026-05-09 22:25:06.952884	/objects/cv/a24f4d83-083f-4bc2-b056-e7a3c22e348c.pdf
6	Ahmed Nasr	0562693901	a.a.nasr@hotmail.com	مدير الدعم الفني	+15 سنة	The only way I could do that was if you had to do 	accepted	2026-05-09 20:38:31.656914	/objects/cv/e32f779d-1762-4bf2-a0c7-9ff42a438911.pdf
5	Amr Rashad	0581213137	amrrashadit@gmail.com	مدير الشبكات	6 - 9 سنوات	The only way I could do that was if you had to do a lot 	accepted	2026-05-09 20:07:11.676871	/objects/cv/78338e46-95a4-4279-aa21-5c9df97c78ac.pdf
4	Sara Abd Eltawab Mostafa	01003615740	sam09@fayoum.edu.eg	مدير تقنية المعلومات	+15 سنة	تستستنمسحكسنستاسنسممميتتنيم	accepted	2026-05-09 19:02:51.687759	/api/uploads/cv-1778353352812-558912.pdf
3	Amr Rashad	0581213137	amrrashadit@gmail.com	مهندس DevOps	10 - 14 سنة	أنا ما أعرف كيف أتعامل معاه و أنا من وجهة نظره 	accepted	2026-05-09 18:53:33.375096	/api/uploads/cv-1778352810942-375145.pdf
2	Sara Abd Eltawab Mostafa	01003615740	sam09@fayoum.edu.eg	فني شبكات تقنية	2	هلاااااااااااااا\nخبره كبيره فى مجال الشبكات 	accepted	2026-05-09 18:25:03.373323	/api/uploads/cv-1778351050535-810445.pdf
1	Amr Rashad	0581213137	amrrashadit@gmail.com	فني شبكات تقنية	2	أنا ما أعرف شي بس أنا عندي سؤال هل ممكن 	accepted	2026-05-09 18:18:57.390658	/api/uploads/cv-1778350735418-525845.pdf
8	Amr Rashad	0581213137	amrrashadit@gmail.com	محلل شبكات	1 - 2 سنة	ععععهههههههههنننننننننننننووننووووورووووووووو	accepted	2026-05-10 04:16:09.252959	/objects/cv/Amr-Rashad-1778386566229.pdf
\.


--
-- Data for Name: job_types; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.job_types (id, name_ar, name_en, created_at) FROM stdin;
2	مدير تقنية المعلومات	IT Manager	2026-05-09 18:48:39.892314
3	مدير البنية التحتية	Infrastructure Manager	2026-05-09 18:48:39.892314
4	مدير الشبكات	Network Manager	2026-05-09 18:48:39.892314
5	مدير مركز البيانات	Data Center Manager	2026-05-09 18:48:39.892314
6	مدير أمن المعلومات	Information Security Manager	2026-05-09 18:48:39.892314
7	مدير الأمن السيبراني	Cybersecurity Manager	2026-05-09 18:48:39.892314
8	مدير الدعم الفني	Technical Support Manager	2026-05-09 18:48:39.892314
9	مدير الأنظمة	Systems Manager	2026-05-09 18:48:39.892314
10	مدير مشاريع تقنية المعلومات	IT Project Manager	2026-05-09 18:48:39.892314
11	مدير التحول الرقمي	Digital Transformation Manager	2026-05-09 18:48:39.892314
12	مدير الحوسبة السحابية	Cloud Manager	2026-05-09 18:48:39.892314
13	مدير قواعد البيانات	Database Manager	2026-05-09 18:48:39.892314
14	مدير الاتصالات الموحدة	Unified Communications Manager	2026-05-09 18:48:39.892314
15	مدير عمليات تقنية المعلومات	IT Operations Manager	2026-05-09 18:48:39.892314
16	مهندس شبكات	Network Engineer	2026-05-09 18:48:39.892314
17	مهندس شبكات أول	Senior Network Engineer	2026-05-09 18:48:39.892314
18	مهندس بنية تحتية	Infrastructure Engineer	2026-05-09 18:48:39.892314
19	مهندس أنظمة	Systems Engineer	2026-05-09 18:48:39.892314
20	مهندس سيرفرات	Server Engineer	2026-05-09 18:48:39.892314
21	مهندس أمن سيبراني	Cybersecurity Engineer	2026-05-09 18:48:39.892314
22	مهندس أمن معلومات	Information Security Engineer	2026-05-09 18:48:39.892314
23	مهندس سحابة	Cloud Engineer	2026-05-09 18:48:39.892314
24	مهندس دعم فني	Technical Support Engineer	2026-05-09 18:48:39.892314
25	مهندس اتصالات	Telecommunications Engineer	2026-05-09 18:48:39.892314
26	مهندس واي فاي	Wireless Engineer	2026-05-09 18:48:39.892314
27	مهندس VoIP	VoIP Engineer	2026-05-09 18:48:39.892314
28	مهندس مراكز بيانات	Data Center Engineer	2026-05-09 18:48:39.892314
29	مهندس افتراضية	Virtualization Engineer	2026-05-09 18:48:39.892314
30	مهندس نسخ احتياطي	Backup Engineer	2026-05-09 18:48:39.892314
31	مهندس تخزين	Storage Engineer	2026-05-09 18:48:39.892314
32	مهندس فايروول	Firewall Engineer	2026-05-09 18:48:39.892314
33	مهندس NOC	NOC Engineer	2026-05-09 18:48:39.892314
34	مهندس SOC	SOC Engineer	2026-05-09 18:48:39.892314
35	محلل شبكات	Network Analyst	2026-05-09 18:48:39.892314
36	محلل نظم	Systems Analyst	2026-05-09 18:48:39.892314
37	محلل أمن سيبراني	Cybersecurity Analyst	2026-05-09 18:48:39.892314
38	محلل مركز عمليات الأمن	SOC Analyst	2026-05-09 18:48:39.892314
39	محلل بيانات	Data Analyst	2026-05-09 18:48:39.892314
40	محلل أعمال تقنية المعلومات	IT Business Analyst	2026-05-09 18:48:39.892314
41	مسؤول شبكات	Network Administrator	2026-05-09 18:48:39.892314
42	مسؤول أنظمة	System Administrator	2026-05-09 18:48:39.892314
43	مسؤول سيرفرات	Server Administrator	2026-05-09 18:48:39.892314
44	مسؤول قواعد بيانات	Database Administrator (DBA)	2026-05-09 18:48:39.892314
45	مسؤول أمن معلومات	Information Security Administrator	2026-05-09 18:48:39.892314
46	مسؤول Active Directory	Active Directory Administrator	2026-05-09 18:48:39.892314
47	مسؤول Office 365	Microsoft 365 Administrator	2026-05-09 18:48:39.892314
48	مسؤول VMware	VMware Administrator	2026-05-09 18:48:39.892314
49	مسؤول لينكس	Linux Administrator	2026-05-09 18:48:39.892314
50	مسؤول ويندوز سيرفر	Windows Server Administrator	2026-05-09 18:48:39.892314
51	فني شبكات	Network Technician	2026-05-09 18:48:39.892314
52	فني تقنية معلومات	IT Technician	2026-05-09 18:48:39.892314
53	فني دعم فني	Help Desk Technician	2026-05-09 18:48:39.892314
54	فني أنظمة مراقبة	CCTV Technician	2026-05-09 18:48:39.892314
55	فني سنترال واتصالات	Telecom Technician	2026-05-09 18:48:39.892314
56	فني كابلات وشبكات	Cabling Technician	2026-05-09 18:48:39.892314
57	فني ألياف بصرية	Fiber Optic Technician	2026-05-09 18:48:39.892314
58	فني تركيب كاميرات	CCTV Installer	2026-05-09 18:48:39.892314
59	فني صيانة حاسب آلي	Computer Maintenance Technician	2026-05-09 18:48:39.892314
60	أخصائي أمن سيبراني	Cybersecurity Specialist	2026-05-09 18:48:39.892314
61	أخصائي دعم فني	Technical Support Specialist	2026-05-09 18:48:39.892314
62	أخصائي شبكات	Network Specialist	2026-05-09 18:48:39.892314
63	أخصائي أنظمة	Systems Specialist	2026-05-09 18:48:39.892314
64	أخصائي بنية تحتية	Infrastructure Specialist	2026-05-09 18:48:39.892314
65	أخصائي سحابة	Cloud Specialist	2026-05-09 18:48:39.892314
66	أخصائي مراكز بيانات	Data Center Specialist	2026-05-09 18:48:39.892314
67	أخصائي نسخ احتياطي واستعادة	Backup & Recovery Specialist	2026-05-09 18:48:39.892314
68	مسؤول مكتب المساعدة	Help Desk Administrator	2026-05-09 18:48:39.892314
69	مسؤول مراقبة الشبكات	Network Monitoring Administrator	2026-05-09 18:48:39.892314
70	مراقب شبكات	Network Operator	2026-05-09 18:48:39.892314
71	مراقب مركز عمليات الشبكات	NOC Operator	2026-05-09 18:48:39.892314
72	مراقب مركز عمليات الأمن	SOC Operator	2026-05-09 18:48:39.892314
73	مهندس حلول	Solutions Engineer	2026-05-09 18:48:39.892314
74	مهندس ما قبل البيع	Presales Engineer	2026-05-09 18:48:39.892314
75	استشاري تقنية معلومات	IT Consultant	2026-05-09 18:48:39.892314
76	استشاري شبكات	Network Consultant	2026-05-09 18:48:39.892314
77	استشاري أمن سيبراني	Cybersecurity Consultant	2026-05-09 18:48:39.892314
78	مدقق أمن معلومات	Information Security Auditor	2026-05-09 18:48:39.892314
79	مختبر اختراق	Penetration Tester	2026-05-09 18:48:39.892314
80	مختبر أمن تطبيقات	Application Security Tester	2026-05-09 18:48:39.892314
81	مستجيب للحوادث الأمنية	Incident Response Specialist	2026-05-09 18:48:39.892314
82	أخصائي إدارة الهوية والصلاحيات	IAM Specialist	2026-05-09 18:48:39.892314
83	أخصائي GRC	GRC Specialist	2026-05-09 18:48:39.892314
84	مدير خدمة تقنية المعلومات	IT Service Delivery Manager	2026-05-09 18:48:39.892314
85	مدير مكتب إدارة المشاريع	PMO Manager	2026-05-09 18:48:39.892314
86	مدير الجودة التقنية	IT Quality Manager	2026-05-09 18:48:39.892314
87	مهندس DevOps	DevOps Engineer	2026-05-09 18:48:39.892314
88	مهندس Site Reliability	Site Reliability Engineer (SRE)	2026-05-09 18:48:39.892314
89	مطور تكامل الأنظمة	Systems Integration Developer	2026-05-09 18:48:39.892314
90	مطور تطبيقات	Application Developer	2026-05-09 18:48:39.892314
91	مطور ويب	Web Developer	2026-05-09 18:48:39.892314
92	مطور قواعد بيانات	Database Developer	2026-05-09 18:48:39.892314
93	مطور ذكاء اصطناعي	AI Developer	2026-05-09 18:48:39.892314
94	أخصائي ذكاء أعمال	Business Intelligence Specialist	2026-05-09 18:48:39.892314
95	مسؤول ERP	ERP Administrator	2026-05-09 18:48:39.892314
96	مستشار ERP	ERP Consultant	2026-05-09 18:48:39.892314
97	مسؤول Odoo	Odoo Administrator	2026-05-09 18:48:39.892314
98	مطور Odoo	Odoo Developer	2026-05-09 18:48:39.892314
\.


--
-- Data for Name: portfolio; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.portfolio (id, title_ar, title_en, image_url, sort_order, active, created_at, description_ar, category, subcategory, media_type, category_en, subcategory_en) FROM stdin;
\.


--
-- Data for Name: quote_requests; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.quote_requests (id, full_name, company, phone, email, service_type, message, status, created_at) FROM stdin;
5	ساره	المسره	٠١٠٠٣٦١٥٧٤٠	sam09@fayoum.edu.eg	خدمات تقنية المعلومات	خدمات تقنيه موسعه 	completed	2026-05-09 17:12:20.297251
4	Amr Rashad		0581213137	amrrashadit@gmail.com	أنظمة الإنذار	الًوووالاااترر	completed	2026-05-09 16:33:38.499999
3	Aaaa	Wwww	55555554	sss@sd.xxd	أجهزة البصمة والحضور	Sfdsddjdjdjddjdjd	completed	2026-05-07 22:08:56.955996
2	Amr Elsayed Rashad	Almsara Network	0581213137	amrrashadit@gmail.com	أنظمة الإنذار	dsfsdfsfsf	completed	2026-05-07 21:52:16.019934
1	عمرو	Almsara Network	0581213137	amrrashadit@gmail.com	أجهزة البصمة والحضور	محتاج عرض سعر 	completed	2026-05-07 21:23:43.058582
6	Ahmed Nasr	Designtech	0562693901	a.a.nasr@hotmail.com	أجهزة البصمة والحضور	أنا ما أعرف شي بس 	completed	2026-05-09 20:17:07.517617
7	Amr Elsayed Rashad		0581213137	amrrashadit@gmail.com	عقود الصيانة الدورية	صصصصصصصصصصصصصصصصصصص	completed	2026-05-09 22:24:32.508701
8	Amr Rashad		0581213137	amrrashadit@gmail.com	أخرى	صصصصصصصصصثىوبوبنذوذوذممطوذح	completed	2026-05-10 04:08:56.886753
9	مصطفى محمود السيد	نجيب	0580405552	mkhalifa@najeeb-auto.com	أنظمة الأمن والمراقبة	كاميراتثثثثثثثثثثثثثثثثثثثثثثثثثثثثثثثثثثثثثثث	completed	2026-05-13 11:52:28.636337
\.


--
-- Data for Name: services; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.services (id, name_ar, name_en, description_ar, description_en, category, icon, image_url, active, sort_order, created_at, updated_at, features_ar, features_en) FROM stdin;
1	أنظمة الأمن والمراقبة	Security & Surveillance Systems	توريد وتركيب كاميرات المراقبة بأحدث التقنيات لضمان أعلى مستويات الأمان لمنشآتك.	Supply and installation of surveillance cameras using the latest technology.	security	camera	https://images.unsplash.com/photo-1557597774-9d273605dfa9?w=800&h=500&fit=crop&q=80	t	1	2026-05-09 16:32:57.679718	2026-05-09 16:32:57.679718	[]	[]
3	أجهزة البصمة والحضور	Fingerprint & Attendance Devices	توريد وتركيب أجهزة البصمة وأنظمة الحضور والانصراف والتحكم في الدخول.	Supply and installation of fingerprint and access control systems.	access	fingerprint	https://images.unsplash.com/photo-1614064641938-3bbee52942c7?w=800&h=500&fit=crop&q=80	t	3	2026-05-09 16:32:57.679718	2026-05-09 16:32:57.679718	[]	[]
4	شبكات الحاسب والبنية التحتية	Computer Networks & Infrastructure	تصميم وتنفيذ شبكات LAN/WAN وتركيب البنية التحتية للاتصالات بأعلى معايير الجودة.	Design and implementation of LAN/WAN networks and communications infrastructure.	network	network	https://images.unsplash.com/photo-1558494949-ef010cbdcc31?w=800&h=500&fit=crop&q=80	t	4	2026-05-09 16:32:57.679718	2026-05-09 16:32:57.679718	[]	[]
7	خدمات تقنية المعلومات	IT Services	دعم فني شامل، صيانة الحاسبات، وحلول تقنية المعلومات للشركات والمؤسسات.	Comprehensive technical support, computer maintenance, and IT solutions.	it	monitor	https://images.unsplash.com/photo-1518770660439-4636190af475?w=800&h=500&fit=crop&q=80	t	7	2026-05-09 16:32:57.679718	2026-05-09 16:32:57.679718	[]	[]
8	عقود الصيانة الدورية	Maintenance Contracts	عقود صيانة دورية شاملة لجميع الأنظمة المثبتة لضمان استمرارية العمل.	Comprehensive periodic maintenance contracts for all installed systems.	maintenance	wrench	https://images.unsplash.com/photo-1581091226825-a6a2a5aee158?w=800&h=500&fit=crop&q=80	t	8	2026-05-09 16:32:57.679718	2026-05-09 16:32:57.679718	[]	[]
9	أعمال الكهرباء	Electrical Works	تصميم وتنفيذ أعمال الكهرباء للمنشآت التجارية والصناعية، من لوحات الكهرباء والأسلاك الكهربائية وأنظمة الإضاءة وصولاً إلى التأريض والحماية الكهربائية.	Design and implementation of electrical works for commercial and industrial facilities.	electrical	zap	https://images.unsplash.com/photo-1558618666-fcd25c85cd64?w=800&h=500&fit=crop&q=80	t	9	2026-05-09 16:32:57.679718	2026-05-09 16:32:57.679718	[]	[]
5	تجهيز غرف الداتا والسيرفرات	Data Centers & Server Rooms	تصميم وتجهيز غرف الخوادم ومراكز البيانات بمعدات احترافية وأنظمة تبريد وطاقة.	Design and setup of server rooms and data centers.	datacenter	server	/api/storage/objects/media/e1b8bee6-11c7-4f0c-acbf-7f4c92fc43f4.webp	t	5	2026-05-09 16:32:57.679718	2026-05-10 02:11:47.156	[]	[]
6	أجهزة UPS وإمداد الطاقة	UPS & Power Supply	توريد وتركيب أجهزة UPS وحلول إمداد الطاقة غير المنقطعة لحماية معداتك.	Supply and installation of UPS and uninterruptible power solutions.	power	zap	/api/storage/objects/media/eb18b19c-ff60-4a85-ae0f-ca3ff125ade8.webp	t	6	2026-05-09 16:32:57.679718	2026-05-10 02:14:15.437	[]	[]
2	أنظمة الإنذار	Fire Alarm Systems	تصميم وتركيب أنظمة إنذار الحريق والاقتحام مع عقود صيانة دورية.	Design and installation of fire and intrusion alarm systems.	security	bell	/api/storage/objects/media/3832b4a3-0cc4-4800-be13-5d1855d24b20.webp	t	2	2026-05-09 16:32:57.679718	2026-05-10 04:49:46.802	[]	[]
19	تصميم المواقع وتطبيقات الجوال	Web Design & Mobile Application	تصميم المواقع وتطبيقات الجوال بواجهات عصرية وسهلة الاستخدام تتناسب مع هوية النشاط.	Web and mobile application design with modern interfaces tailored to business identity.	it	code-2	/api/storage/objects/media/87d30c82-07e9-4800-815e-60d9e56e5ac5.webp	t	10	2026-05-10 01:05:38.351537	2026-05-10 01:09:35.516	[]	[]
20	السنترال وشبكة الهواتف	PBX system and telephone network	توريد وتركيب وبرمجة وصيانة أنظمة السنترال وشبكات الهواتف، بما يشمل إعداد الهواتف الداخلية، تحويل المكالمات، البريد الصوتي، أنظمة الإنتركم، وربطها مع البنية التحتية للشبكات لضمان اتصالات مستقرة وفعّالة داخل المنشأة	Installation, configuration, and maintenance of PBX systems and telephone networks, including IP phones, extensions setup, call routing, voicemail, intercom systems, and integration with existing IT infrastructure to ensure reliable and efficient communication across the organization.	general	phone	/api/storage/objects/media/السنترال-وشبكة-الهواتف-1778790353746.webp	t	20	2026-05-14 20:01:37.627286	2026-05-14 20:26:41.674	["تحسين جودة وسرعة التواصل الداخلي والخارجي","تنظيم المكالمات وتحويلها بين الأقسام بسهولة","إمكانية إضافة وتوسعة الخطوط الداخلية حسب الحاجة","دعم أنظمة الهواتف التقليدية وIP Phone","تقليل تكاليف الاتصالات والإدارة","سهولة المراقبة وإدارة المكالمات","توفير حلول اتصال مستقرة وآمنة","التكامل مع أنظمة الشبكات وتقنية المعلومات","دعم خاصية التسجيل والبريد الصوتي والاجتماعات الهاتفية","صيانة ودعم فني لضمان استمرارية العمل بكفاءة"]	["Improved internal and external communication efficiency","Easy call routing and transfer between departments","Scalable extensions and telephone lines as needed","Support for both traditional and IP phone systems","Reduced communication and management costs","Easy monitoring and call management","Reliable and secure communication solutions","Integration with IT infrastructure and network systems","Support for call recording, voicemail, and conference calls","Maintenance and technical support to ensure continuous operation efficiency"]
\.


--
-- Data for Name: site_settings; Type: TABLE DATA; Schema: public; Owner: -
--

COPY public.site_settings (id, key, value, updated_at) FROM stdin;
1	phone	0581213137	2026-05-10 02:01:30.271
2	whatsapp	966581213137	2026-05-10 02:01:30.338
3	email	amr@almsara.com	2026-05-10 02:01:30.404
24	callmebot_apikey		2026-05-10 00:46:09.63348
4	address	الرياض، المملكة العربية السعودية	2026-05-10 02:01:30.471
22	addressEn	Riyadh, Saudi Arabia	2026-05-10 02:01:30.537
5	workingHours	السبت – الخميس: 8 صباحاً – 5 مساءً	2026-05-10 02:01:30.604
23	workingHoursEn	Saturday – Thursday: 8 AM – 5 PM	2026-05-10 02:01:30.671
25	mapLat	24.7136	2026-05-10 02:01:30.739
26	mapLng	46.6753	2026-05-10 02:01:30.806
7	twitter	https://x.com/	2026-05-10 02:01:30.875
8	linkedin		2026-05-10 02:01:30.941
9	instagram	https://www.instagram.com/?hl=en	2026-05-10 02:01:31.008
10	facebook		2026-05-10 02:01:31.075
11	youtube		2026-05-10 02:01:31.143
12	snapchat		2026-05-10 02:01:31.21
13	tiktok		2026-05-10 02:01:31.276
19	smtp_pass		2026-05-10 01:06:23.424
27	crNumber		2026-05-10 04:38:55.670976
28	vatNumber		2026-05-10 04:38:55.747939
6	visitorCount	5237	2026-05-18 22:32:27.883
14	smtp_host		2026-05-09 22:18:06.854
15	smtp_port		2026-05-09 22:18:06.917
16	smtp_servername		2026-05-09 22:18:06.979
18	smtp_user		2026-05-09 22:18:07.042
20	ultramsg_instance	instance174241	2026-05-09 22:18:07.166
21	ultramsg_token	tpttq2128wgk6n8s	2026-05-09 22:18:07.227
\.


--
-- Name: replit_database_migrations_v1_id_seq; Type: SEQUENCE SET; Schema: _system; Owner: -
--

SELECT pg_catalog.setval('_system.replit_database_migrations_v1_id_seq', 6, true);


--
-- Name: clients_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.clients_id_seq', 2, true);


--
-- Name: contact_messages_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.contact_messages_id_seq', 1, true);


--
-- Name: experience_levels_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.experience_levels_id_seq', 76, true);


--
-- Name: job_applications_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.job_applications_id_seq', 8, true);


--
-- Name: job_types_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.job_types_id_seq', 680, true);


--
-- Name: portfolio_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.portfolio_id_seq', 4, true);


--
-- Name: quote_requests_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.quote_requests_id_seq', 9, true);


--
-- Name: services_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.services_id_seq', 20, true);


--
-- Name: services_sort_order_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.services_sort_order_seq', 20, true);


--
-- Name: site_settings_id_seq; Type: SEQUENCE SET; Schema: public; Owner: -
--

SELECT pg_catalog.setval('public.site_settings_id_seq', 28, true);


--
-- Name: replit_database_migrations_v1 replit_database_migrations_v1_pkey; Type: CONSTRAINT; Schema: _system; Owner: -
--

ALTER TABLE ONLY _system.replit_database_migrations_v1
    ADD CONSTRAINT replit_database_migrations_v1_pkey PRIMARY KEY (id);


--
-- Name: clients clients_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.clients
    ADD CONSTRAINT clients_pkey PRIMARY KEY (id);


--
-- Name: contact_messages contact_messages_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.contact_messages
    ADD CONSTRAINT contact_messages_pkey PRIMARY KEY (id);


--
-- Name: experience_levels experience_levels_name_ar_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experience_levels
    ADD CONSTRAINT experience_levels_name_ar_unique UNIQUE (name_ar);


--
-- Name: experience_levels experience_levels_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.experience_levels
    ADD CONSTRAINT experience_levels_pkey PRIMARY KEY (id);


--
-- Name: job_applications job_applications_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.job_applications
    ADD CONSTRAINT job_applications_pkey PRIMARY KEY (id);


--
-- Name: job_types job_types_name_ar_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.job_types
    ADD CONSTRAINT job_types_name_ar_unique UNIQUE (name_ar);


--
-- Name: job_types job_types_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.job_types
    ADD CONSTRAINT job_types_pkey PRIMARY KEY (id);


--
-- Name: portfolio portfolio_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.portfolio
    ADD CONSTRAINT portfolio_pkey PRIMARY KEY (id);


--
-- Name: quote_requests quote_requests_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.quote_requests
    ADD CONSTRAINT quote_requests_pkey PRIMARY KEY (id);


--
-- Name: services services_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.services
    ADD CONSTRAINT services_pkey PRIMARY KEY (id);


--
-- Name: site_settings site_settings_key_unique; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.site_settings
    ADD CONSTRAINT site_settings_key_unique UNIQUE (key);


--
-- Name: site_settings site_settings_pkey; Type: CONSTRAINT; Schema: public; Owner: -
--

ALTER TABLE ONLY public.site_settings
    ADD CONSTRAINT site_settings_pkey PRIMARY KEY (id);


--
-- Name: idx_replit_database_migrations_v1_build_id; Type: INDEX; Schema: _system; Owner: -
--

CREATE UNIQUE INDEX idx_replit_database_migrations_v1_build_id ON _system.replit_database_migrations_v1 USING btree (build_id);


--
-- PostgreSQL database dump complete
--

\unrestrict LpK8Y6CzGP8EjT8BrYb1RBmaWF8IV9Q43V8KxuRcdO5JE0fzSGOFkcFqHiOQM11

