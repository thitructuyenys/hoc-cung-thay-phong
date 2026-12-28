-- Máy chủ thi riêng (D1). Chạy nhiều lần không sao (if not exists).
create table if not exists phong (de_id integer primary key, ma_phong text not null, tieu_de text, du_lieu text not null, mo integer not null default 1, gv text, cap_nhat integer);
create index if not exists phong_ma on phong (ma_phong, mo);
create table if not exists hs (de_id integer not null, hs_id text not null, ma_bam text not null, ho_ten text, lop text, mo_rieng integer default 0, primary key (de_id, hs_id));
create index if not exists hs_ma on hs (de_id, ma_bam);
create table if not exists bai (de_id integer not null, hs_id text not null, ve text not null, may text, bat_dau integer not null, han integer not null,
  tra_loi text not null default '{}', cap_nhat integer, nop_luc integer, tu_dong integer default 0, dong_bo integer default 0, primary key (de_id, hs_id));
create unique index if not exists bai_ve on bai (ve);
create table if not exists gv (id text primary key, gv integer, qt integer, het integer);
create table if not exists sai (ip text, luc integer);
create index if not exists sai_ip on sai (ip, luc);
