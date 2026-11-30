-- liquibase formatted sql
-- changeset admin:init-schema
-- validCheckSum: ANY

-- 1. Системные таблицы (Безопасность и Статусы)

CREATE TABLE public.roles (
    id bigint NOT NULL,
    name character varying(50) NOT NULL
);
CREATE SEQUENCE public.roles_id_seq START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.roles_id_seq OWNED BY public.roles.id;

CREATE TABLE public.users (
    id bigint NOT NULL,
    username character varying(50) NOT NULL,
    password character varying(255) NOT NULL,
    full_name character varying(255),
    region character varying(255),
    is_active boolean DEFAULT true,
    created_at timestamp(6) without time zone DEFAULT CURRENT_TIMESTAMP
);
CREATE SEQUENCE public.users_id_seq START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.users_id_seq OWNED BY public.users.id;

CREATE TABLE public.user_roles (
    user_id bigint NOT NULL,
    role_id bigint NOT NULL
);

CREATE TABLE public.statuses (
    id bigint NOT NULL,
    name character varying(50) NOT NULL
);
CREATE SEQUENCE public.statuses_id_seq START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.statuses_id_seq OWNED BY public.statuses.id;

CREATE TABLE public.action_logs (
    id bigint NOT NULL,
    username character varying(255) NOT NULL,
    action_text character varying(500) NOT NULL,
    action_detail character varying(500),
    "timestamp" timestamp(6) without time zone NOT NULL
);
CREATE SEQUENCE public.action_logs_id_seq START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.action_logs_id_seq OWNED BY public.action_logs.id;

-- 2. Справочники логистики и нко

CREATE TABLE public.resource_categories (
    id bigint NOT NULL,
    name character varying(255) NOT NULL
);
CREATE SEQUENCE public.resource_categories_id_seq START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.resource_categories_id_seq OWNED BY public.resource_categories.id;

CREATE TABLE public.resources (
    id bigint NOT NULL,
    system_code character varying(50) NOT NULL,
    name character varying(255) NOT NULL,
    category_id bigint,
    weight_kg numeric(10,3) NOT NULL,
    volume_m3 numeric(10,3) NOT NULL
);
CREATE SEQUENCE public.resources_id_seq START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.resources_id_seq OWNED BY public.resources.id;

-- 3. Складская инфраструктура и пожертвования

CREATE TABLE public.warehouses (
    id bigint NOT NULL,
    name character varying(255) NOT NULL,
    region character varying(255),
    address character varying(255),
    capacity_m3 numeric(10,2)
);
CREATE SEQUENCE public.warehouses_id_seq START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.warehouses_id_seq OWNED BY public.warehouses.id;

CREATE TABLE public.inventory (
    id bigint NOT NULL,
    warehouse_id bigint NOT NULL,
    resource_id bigint NOT NULL,
    quantity numeric(10,2) NOT NULL,
    expiration_date date
);
CREATE SEQUENCE public.inventory_id_seq START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.inventory_id_seq OWNED BY public.inventory.id;

CREATE TABLE public.donations (
    id bigint NOT NULL,
    author_id bigint NOT NULL,
    resource_id bigint NOT NULL,
    quantity numeric(10,2) NOT NULL,
    status_id bigint NOT NULL,
    warehouse_id bigint
);
CREATE SEQUENCE public.donations_id_seq START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.donations_id_seq OWNED BY public.donations.id;

-- 4. Заявки и спецификации

CREATE TABLE public.aid_requests (
    id bigint NOT NULL,
    author_id bigint NOT NULL,
    driver_id bigint,
    affected_people integer NOT NULL,
    duration_days integer NOT NULL,
    status_id bigint NOT NULL,
    region character varying(255),
    description text,
    created_at timestamp(6) without time zone DEFAULT CURRENT_TIMESTAMP
);
CREATE SEQUENCE public.aid_requests_id_seq START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.aid_requests_id_seq OWNED BY public.aid_requests.id;

CREATE TABLE public.aid_request_items (
    id bigint NOT NULL,
    request_id bigint NOT NULL,
    resource_id bigint NOT NULL,
    quantity numeric(10,2) NOT NULL
);
CREATE SEQUENCE public.aid_request_items_id_seq START WITH 1 INCREMENT BY 1 NO MINVALUE NO MAXVALUE CACHE 1;
ALTER SEQUENCE public.aid_request_items_id_seq OWNED BY public.aid_request_items.id;


-- Автоинкременты

ALTER TABLE ONLY public.roles ALTER COLUMN id SET DEFAULT nextval('public.roles_id_seq'::regclass);
ALTER TABLE ONLY public.users ALTER COLUMN id SET DEFAULT nextval('public.users_id_seq'::regclass);
ALTER TABLE ONLY public.statuses ALTER COLUMN id SET DEFAULT nextval('public.statuses_id_seq'::regclass);
ALTER TABLE ONLY public.action_logs ALTER COLUMN id SET DEFAULT nextval('public.action_logs_id_seq'::regclass);
ALTER TABLE ONLY public.resource_categories ALTER COLUMN id SET DEFAULT nextval('public.resource_categories_id_seq'::regclass);
ALTER TABLE ONLY public.resources ALTER COLUMN id SET DEFAULT nextval('public.resources_id_seq'::regclass);
ALTER TABLE ONLY public.warehouses ALTER COLUMN id SET DEFAULT nextval('public.warehouses_id_seq'::regclass);
ALTER TABLE ONLY public.inventory ALTER COLUMN id SET DEFAULT nextval('public.inventory_id_seq'::regclass);
ALTER TABLE ONLY public.donations ALTER COLUMN id SET DEFAULT nextval('public.donations_id_seq'::regclass);
ALTER TABLE ONLY public.aid_requests ALTER COLUMN id SET DEFAULT nextval('public.aid_requests_id_seq'::regclass);
ALTER TABLE ONLY public.aid_request_items ALTER COLUMN id SET DEFAULT nextval('public.aid_request_items_id_seq'::regclass);

ALTER TABLE ONLY public.roles ADD CONSTRAINT roles_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.roles ADD CONSTRAINT uk_roles_name UNIQUE (name);

ALTER TABLE ONLY public.users ADD CONSTRAINT users_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.users ADD CONSTRAINT uk_users_username UNIQUE (username);

ALTER TABLE ONLY public.user_roles ADD CONSTRAINT user_roles_pkey PRIMARY KEY (user_id, role_id);

ALTER TABLE ONLY public.statuses ADD CONSTRAINT statuses_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.statuses ADD CONSTRAINT uk_statuses_name UNIQUE (name);

ALTER TABLE ONLY public.action_logs ADD CONSTRAINT action_logs_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.resource_categories ADD CONSTRAINT resource_categories_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.resources ADD CONSTRAINT resources_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.resources ADD CONSTRAINT uk_resources_syscode UNIQUE (system_code);

ALTER TABLE ONLY public.warehouses ADD CONSTRAINT warehouses_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.inventory ADD CONSTRAINT inventory_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.donations ADD CONSTRAINT donations_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.aid_requests ADD CONSTRAINT aid_requests_pkey PRIMARY KEY (id);
ALTER TABLE ONLY public.aid_request_items ADD CONSTRAINT aid_request_items_pkey PRIMARY KEY (id);

ALTER TABLE ONLY public.user_roles ADD CONSTRAINT fk_ur_role FOREIGN KEY (role_id) REFERENCES public.roles(id);
ALTER TABLE ONLY public.user_roles ADD CONSTRAINT fk_ur_user FOREIGN KEY (user_id) REFERENCES public.users(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.resources ADD CONSTRAINT fk_res_category FOREIGN KEY (category_id) REFERENCES public.resource_categories(id);

ALTER TABLE ONLY public.inventory ADD CONSTRAINT fk_inv_warehouse FOREIGN KEY (warehouse_id) REFERENCES public.warehouses(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.inventory ADD CONSTRAINT fk_inv_resource FOREIGN KEY (resource_id) REFERENCES public.resources(id) ON DELETE CASCADE;

ALTER TABLE ONLY public.donations ADD CONSTRAINT fk_don_author FOREIGN KEY (author_id) REFERENCES public.users(id);
ALTER TABLE ONLY public.donations ADD CONSTRAINT fk_don_resource FOREIGN KEY (resource_id) REFERENCES public.resources(id);
ALTER TABLE ONLY public.donations ADD CONSTRAINT fk_don_status FOREIGN KEY (status_id) REFERENCES public.statuses(id);
ALTER TABLE ONLY public.donations ADD CONSTRAINT fk_don_warehouse FOREIGN KEY (warehouse_id) REFERENCES public.warehouses(id);

ALTER TABLE ONLY public.aid_requests ADD CONSTRAINT fk_req_author FOREIGN KEY (author_id) REFERENCES public.users(id);
ALTER TABLE ONLY public.aid_requests ADD CONSTRAINT fk_req_driver FOREIGN KEY (driver_id) REFERENCES public.users(id);
ALTER TABLE ONLY public.aid_requests ADD CONSTRAINT fk_req_status FOREIGN KEY (status_id) REFERENCES public.statuses(id);

ALTER TABLE ONLY public.aid_request_items ADD CONSTRAINT fk_req_item_req FOREIGN KEY (request_id) REFERENCES public.aid_requests(id) ON DELETE CASCADE;
ALTER TABLE ONLY public.aid_request_items ADD CONSTRAINT fk_req_item_res FOREIGN KEY (resource_id) REFERENCES public.resources(id);