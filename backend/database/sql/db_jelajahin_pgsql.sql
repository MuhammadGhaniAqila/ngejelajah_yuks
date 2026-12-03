-- ============================================================================
-- Basis Data : db_jelajahin (PostgreSQL)
-- Struktur   : 6 Tabel · Bentuk Normal Ketiga (3NF) — 100% Sesuai ERD MK1
-- Kelompok 2 · XI PPLG 1 · SMK Telkom Purwokerto
-- ============================================================================

DROP TABLE IF EXISTS antrean_virtuals CASCADE;
DROP TABLE IF EXISTS reservasi_tikets CASCADE;
DROP TABLE IF EXISTS wahanas CASCADE;
DROP TABLE IF EXISTS kuota_harians CASCADE;
DROP TABLE IF EXISTS paket_tikets CASCADE;
DROP TABLE IF EXISTS users CASCADE;

CREATE TABLE users (
    id BIGSERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    email VARCHAR(255) NOT NULL UNIQUE,
    password VARCHAR(255) NOT NULL,
    nik VARCHAR(16) NULL,
    no_wa VARCHAR(25) NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'wisatawan',
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL
);

CREATE TABLE paket_tikets (
    id BIGSERIAL PRIMARY KEY,
    nama_paket VARCHAR(255) NOT NULL,
    deskripsi TEXT NULL,
    harga INTEGER NOT NULL,
    jatah_antrean_aktif SMALLINT NOT NULL DEFAULT 2,
    is_bundle BOOLEAN NOT NULL DEFAULT FALSE,
    is_active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL
);

CREATE TABLE kuota_harians (
    id BIGSERIAL PRIMARY KEY,
    tanggal DATE NOT NULL UNIQUE,
    kuota_maksimal INTEGER NOT NULL DEFAULT 5000,
    kuota_terpakai INTEGER NOT NULL DEFAULT 0,
    status_kawasan VARCHAR(20) NOT NULL DEFAULT 'Buka',
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL
);

CREATE TABLE wahanas (
    id BIGSERIAL PRIMARY KEY,
    nama_wahana VARCHAR(255) NOT NULL,
    zona VARCHAR(30) NOT NULL,
    deskripsi TEXT NULL,
    gambar_url VARCHAR(255) NULL,
    tinggi_minimal_cm SMALLINT NOT NULL DEFAULT 0,
    kategori_usia VARCHAR(100) NULL,
    kapasitas_kloter SMALLINT NOT NULL DEFAULT 20,
    durasi_menit SMALLINT NOT NULL DEFAULT 5,
    status_lampu VARCHAR(20) NOT NULL DEFAULT 'Hijau',
    crowd_meter VARCHAR(20) NOT NULL DEFAULT 'Sepi',
    kloter_berjalan INTEGER NOT NULL DEFAULT 1,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL
);

CREATE TABLE reservasi_tikets (
    id BIGSERIAL PRIMARY KEY,
    user_id BIGINT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    paket_id BIGINT NOT NULL REFERENCES paket_tikets(id) ON DELETE RESTRICT,
    kuota_harian_id BIGINT NOT NULL REFERENCES kuota_harians(id) ON DELETE RESTRICT,
    jumlah_tiket SMALLINT NOT NULL DEFAULT 1,
    total_harga INTEGER NOT NULL,
    metode_pembayaran VARCHAR(50) NOT NULL,
    kode_booking VARCHAR(40) NOT NULL UNIQUE,
    qr_token VARCHAR(80) NOT NULL UNIQUE,
    status_pembayaran VARCHAR(20) NOT NULL DEFAULT 'Lunas',
    status_kunjungan VARCHAR(30) NOT NULL DEFAULT 'Belum Check-in',
    waktu_checkin TIMESTAMP NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL
);

CREATE TABLE antrean_virtuals (
    id BIGSERIAL PRIMARY KEY,
    reservasi_id BIGINT NOT NULL REFERENCES reservasi_tikets(id) ON DELETE CASCADE,
    wahana_id BIGINT NOT NULL REFERENCES wahanas(id) ON DELETE CASCADE,
    nomor_antrean VARCHAR(20) NOT NULL,
    nomor_kloter INTEGER NOT NULL,
    estimasi_tunggu_menit SMALLINT NOT NULL DEFAULT 0,
    status_antrean VARCHAR(20) NOT NULL DEFAULT 'Menunggu',
    waktu_daftar TIMESTAMP NOT NULL,
    waktu_selesai TIMESTAMP NULL,
    created_at TIMESTAMP NULL,
    updated_at TIMESTAMP NULL
);
