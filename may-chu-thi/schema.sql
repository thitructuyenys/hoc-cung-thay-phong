-- Máy chủ thi riêng (D1). Chạy nhiều lần không sao (if not exists).
-- Đợt AH 29/12: bảng hs2, bai2 thay hs, bai (thêm cột trộn đề, chia giờ, rời trang, hỏi thầy cô). Bảng cũ chỉ có dữ liệu thử, để nguyên.
create table if not exists phong (de_id integer primary key, ma_phong text not null, tieu_de text, du_lieu text not null, mo integer not null default 1, gv text, cap_nhat integer);
create index if not exists phong_ma on phong (ma_phong, mo);
create table if not exists hs2 (de_id integer not null, hs_id text not null, ma_bam text not null, ho_ten text, lop text, mo_rieng integer default 0, thu_tu text, ma_de integer, da_kiem integer default 0, primary key (de_id, hs_id));
create index if not exists hs2_ma on hs2 (de_id, ma_bam);
create table if not exists bai2 (de_id integer not null, hs_id text not null, ve text not null, may text, bat_dau integer not null, han integer not null,
  tra_loi text not null default '{}', cap_nhat integer, nop_luc integer, tu_dong integer default 0, dong_bo integer default 0,
  tl_phan text, thu_tu text, ma_de integer, han_tn integer, tn_nop integer, chi_tl integer default 0, so_roi integer default 0, so_vp integer default 0, nhat_ky text, mo_lai integer default 0, primary key (de_id, hs_id));
create unique index if not exists bai2_ve on bai2 (ve);
create table if not exists gv (id text primary key, gv integer, qt integer, het integer);
create table if not exists sai (ip text, luc integer);
create index if not exists sai_ip on sai (ip, luc);
create table if not exists hoi (id integer primary key autoincrement, de_id integer not null, hs_id text not null, noi_dung text not null, tra_loi text, luc integer, tra_luc integer);
create index if not exists hoi_de on hoi (de_id, hs_id);
-- Đợt AI 29/12: luyện đề. Đề luyện giữ sẵn (không đáp án) và quyền làm của từng em trong 1 giờ. Không giữ bài luyện tập.
create table if not exists lt_de (de_id integer primary key, du_lieu text not null, cap_nhat integer not null);
create table if not exists lt_quyen (de_id integer not null, hs_id text not null, thu_tu text, ma_de integer, het integer not null, primary key (de_id, hs_id));
