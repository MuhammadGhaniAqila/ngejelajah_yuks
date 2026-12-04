-- ============================================================================
-- Basis Data : db_jelajahin (MySQL 8 / Laragon)
-- Struktur   : 6 Tabel · Bentuk Normal Ketiga (3NF) — 100% Sesuai ERD MK1
-- Kelompok 2 · XI PPLG 1 · SMK Telkom Purwokerto
-- ============================================================================

CREATE DATABASE IF NOT EXISTS `db_jelajahin`
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE `db_jelajahin`;

SET FOREIGN_KEY_CHECKS = 0;
DROP TABLE IF EXISTS `antrean_virtuals`;
DROP TABLE IF EXISTS `reservasi_tikets`;
DROP TABLE IF EXISTS `wahanas`;
DROP TABLE IF EXISTS `kuota_harians`;
DROP TABLE IF EXISTS `paket_tikets`;
DROP TABLE IF EXISTS `users`;
SET FOREIGN_KEY_CHECKS = 1;

CREATE TABLE `users` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `email` VARCHAR(255) NOT NULL,
    `password` VARCHAR(255) NOT NULL,
    `nik` VARCHAR(16) NULL,
    `no_wa` VARCHAR(25) NULL,
    `role` VARCHAR(20) NOT NULL DEFAULT 'wisatawan',
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `users_email_unique` (`email`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `paket_tikets` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `nama_paket` VARCHAR(255) NOT NULL,
    `deskripsi` TEXT NULL,
    `harga` INTEGER NOT NULL,
    `jatah_antrean_aktif` SMALLINT NOT NULL DEFAULT 2,
    `is_bundle` BOOLEAN NOT NULL DEFAULT FALSE,
    `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `kuota_harians` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `tanggal` DATE NOT NULL,
    `kuota_maksimal` INTEGER NOT NULL DEFAULT 5000,
    `kuota_terpakai` INTEGER NOT NULL DEFAULT 0,
    `status_kawasan` VARCHAR(20) NOT NULL DEFAULT 'Buka',
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `kuota_harians_tanggal_unique` (`tanggal`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `wahanas` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `nama_wahana` VARCHAR(255) NOT NULL,
    `zona` VARCHAR(30) NOT NULL,
    `deskripsi` TEXT NULL,
    `gambar_url` VARCHAR(255) NULL,
    `tinggi_minimal_cm` SMALLINT NOT NULL DEFAULT 0,
    `kategori_usia` VARCHAR(100) NULL,
    `kapasitas_kloter` SMALLINT NOT NULL DEFAULT 20,
    `durasi_menit` SMALLINT NOT NULL DEFAULT 5,
    `status_lampu` VARCHAR(20) NOT NULL DEFAULT 'Hijau',
    `crowd_meter` VARCHAR(20) NOT NULL DEFAULT 'Sepi',
    `kloter_berjalan` INTEGER NOT NULL DEFAULT 1,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `reservasi_tikets` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT UNSIGNED NOT NULL,
    `paket_id` BIGINT UNSIGNED NOT NULL,
    `kuota_harian_id` BIGINT UNSIGNED NOT NULL,
    `jumlah_tiket` SMALLINT NOT NULL DEFAULT 1,
    `total_harga` INTEGER NOT NULL,
    `metode_pembayaran` VARCHAR(50) NOT NULL,
    `kode_booking` VARCHAR(40) NOT NULL,
    `qr_token` VARCHAR(80) NOT NULL,
    `status_pembayaran` VARCHAR(20) NOT NULL DEFAULT 'Lunas',
    `status_kunjungan` VARCHAR(30) NOT NULL DEFAULT 'Belum Check-in',
    `waktu_checkin` TIMESTAMP NULL DEFAULT NULL,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    UNIQUE KEY `reservasi_tikets_kode_booking_unique` (`kode_booking`),
    UNIQUE KEY `reservasi_tikets_qr_token_unique` (`qr_token`),
    CONSTRAINT `reservasi_tikets_user_id_foreign` FOREIGN KEY (`user_id`) REFERENCES `users` (`id`) ON DELETE CASCADE,
    CONSTRAINT `reservasi_tikets_paket_id_foreign` FOREIGN KEY (`paket_id`) REFERENCES `paket_tikets` (`id`) ON DELETE RESTRICT,
    CONSTRAINT `reservasi_tikets_kuota_harian_id_foreign` FOREIGN KEY (`kuota_harian_id`) REFERENCES `kuota_harians` (`id`) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE `antrean_virtuals` (
    `id` BIGINT UNSIGNED NOT NULL AUTO_INCREMENT,
    `reservasi_id` BIGINT UNSIGNED NOT NULL,
    `wahana_id` BIGINT UNSIGNED NOT NULL,
    `nomor_antrean` VARCHAR(20) NOT NULL,
    `nomor_kloter` INTEGER NOT NULL,
    `estimasi_tunggu_menit` SMALLINT NOT NULL DEFAULT 0,
    `status_antrean` VARCHAR(20) NOT NULL DEFAULT 'Menunggu',
    `waktu_daftar` TIMESTAMP NOT NULL,
    `waktu_selesai` TIMESTAMP NULL DEFAULT NULL,
    `created_at` TIMESTAMP NULL DEFAULT NULL,
    `updated_at` TIMESTAMP NULL DEFAULT NULL,
    PRIMARY KEY (`id`),
    CONSTRAINT `antrean_virtuals_reservasi_id_foreign` FOREIGN KEY (`reservasi_id`) REFERENCES `reservasi_tikets` (`id`) ON DELETE CASCADE,
    CONSTRAINT `antrean_virtuals_wahana_id_foreign` FOREIGN KEY (`wahana_id`) REFERENCES `wahanas` (`id`) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
