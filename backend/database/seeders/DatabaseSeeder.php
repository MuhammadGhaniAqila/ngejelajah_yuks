<?php

namespace Database\Seeders;

use App\Models\AntreanVirtual;
use App\Models\KuotaHarian;
use App\Models\PaketTiket;
use App\Models\ReservasiTiket;
use App\Models\User;
use App\Models\Wahana;
use Carbon\Carbon;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    public function run(): void
    {
        // 1. Tabel users (9 kolom exact ERD)
        User::updateOrCreate(
            ['email' => 'admin@jelajahin.id'],
            [
                'name' => 'Admin Kawasan Jelajahin',
                'password' => Hash::make('admin12345'),
                'nik' => null,
                'no_wa' => '081200000001',
                'role' => 'admin',
            ]
        );

        User::updateOrCreate(
            ['email' => 'operator@jelajahin.id'],
            [
                'name' => 'Operator Wahana & Gerbang',
                'password' => Hash::make('operator123'),
                'nik' => null,
                'no_wa' => '081200000002',
                'role' => 'operator',
            ]
        );

        $wisatawan = User::updateOrCreate(
            ['email' => 'wisatawan@jelajahin.id'],
            [
                'name' => 'Raka Pratama',
                'password' => Hash::make('password123'),
                'nik' => '3302011205080001',
                'no_wa' => '081234567890',
                'role' => 'wisatawan',
            ]
        );

        // 2. Tabel paket_tikets (9 kolom exact ERD)
        PaketTiket::updateOrCreate(
            ['nama_paket' => 'Tiket Masuk Terusan Reguler Jelajahin'],
            [
                'deskripsi' => 'Akses penuh ke seluruh wahana reguler Jelajahin Theme Park selama 1 hari kunjungan, lengkap dengan maksimal 2 slot antrean virtual aktif secara bersamaan.',
                'harga' => 275000,
                'jatah_antrean_aktif' => 2,
                'is_bundle' => false,
                'is_active' => true,
            ]
        );

        $paketBundle = PaketTiket::updateOrCreate(
            ['nama_paket' => 'Paket Bundling Hemat + Antrean Prioritas'],
            [
                'deskripsi' => 'Tiket terusan Jelajahin ditambah jatah hingga 4 slot antrean virtual aktif bersamaan untuk memaksimalkan waktu bermain tanpa antre panjang.',
                'harga' => 395000,
                'jatah_antrean_aktif' => 4,
                'is_bundle' => true,
                'is_active' => true,
            ]
        );

        // 3. Tabel kuota_harians (7 kolom exact ERD)
        $today = Carbon::today();
        $kuotaHariIni = null;
        for ($i = 0; $i < 14; $i++) {
            $date = $today->copy()->addDays($i)->format('Y-m-d');
            $kuota = KuotaHarian::updateOrCreate(
                ['tanggal' => $date],
                [
                    'kuota_maksimal' => 5000,
                    'kuota_terpakai' => $i === 0 ? 1250 : ($i % 3 === 0 ? 940 : 420),
                    'status_kawasan' => 'Buka',
                ]
            );
            if ($i === 0) {
                $kuotaHariIni = $kuota;
            }
        }

        // 4. Tabel wahanas (14 kolom exact ERD)
        $wahanaSeed = [
            [
                'nama_wahana' => 'Lintas Langit Coaster',
                'zona' => 'Ekstrem',
                'deskripsi' => 'Roller coaster berkecepatan tinggi dengan lintasan corkscrew dan loop ganda yang memacu adrenalin.',
                'gambar_url' => '/photos/unit-wahana.jpg',
                'tinggi_minimal_cm' => 125,
                'kategori_usia' => 'Remaja & Dewasa',
                'kapasitas_kloter' => 24,
                'durasi_menit' => 5,
                'status_lampu' => 'Merah',
                'crowd_meter' => 'Padat',
                'kloter_berjalan' => 2,
            ],
            [
                'nama_wahana' => 'Galeon Nusantara',
                'zona' => 'Ekstrem',
                'deskripsi' => 'Ayunan perahu raksasa yang mengayun hingga kemiringan tinggi dan memberi sensasi melayang.',
                'gambar_url' => '/photos/hero-jelajahin.jpg',
                'tinggi_minimal_cm' => 125,
                'kategori_usia' => 'Remaja & Dewasa',
                'kapasitas_kloter' => 30,
                'durasi_menit' => 4,
                'status_lampu' => 'Hijau',
                'crowd_meter' => 'Sedang',
                'kloter_berjalan' => 5,
            ],
            [
                'nama_wahana' => 'Bianglala Skyline',
                'zona' => 'Keluarga',
                'deskripsi' => 'Kincir ria ikonik setinggi 33 meter untuk menikmati panorama kawasan wisata pesisir dan laut utara.',
                'gambar_url' => '/photos/unit-wahana.jpg',
                'tinggi_minimal_cm' => 100,
                'kategori_usia' => 'Semua Usia (Pendamping <110cm)',
                'kapasitas_kloter' => 36,
                'durasi_menit' => 8,
                'status_lampu' => 'Hijau',
                'crowd_meter' => 'Sepi',
                'kloter_berjalan' => 3,
            ],
            [
                'nama_wahana' => 'Galeri Diorama Nusantara',
                'zona' => 'Keluarga',
                'deskripsi' => 'Perjalanan perahu menyusuri diorama budaya Nusantara dan mancanegara di ruangan sejuk ber-AC.',
                'gambar_url' => '/photos/unit-akuarium.jpg',
                'tinggi_minimal_cm' => 0,
                'kategori_usia' => 'Semua Usia & Balita',
                'kapasitas_kloter' => 50,
                'durasi_menit' => 10,
                'status_lampu' => 'Hijau',
                'crowd_meter' => 'Sepi',
                'kloter_berjalan' => 1,
            ],
            [
                'nama_wahana' => 'Arung Jeram Jelajahin',
                'zona' => 'Air',
                'deskripsi' => 'Petualangan perahu karet bundar menyusuri jeram buatan berarus deras bersama teman atau keluarga.',
                'gambar_url' => '/photos/unit-air.jpg',
                'tinggi_minimal_cm' => 110,
                'kategori_usia' => 'Anak, Remaja & Dewasa',
                'kapasitas_kloter' => 12,
                'durasi_menit' => 6,
                'status_lampu' => 'Merah',
                'crowd_meter' => 'Padat',
                'kloter_berjalan' => 4,
            ],
            [
                'nama_wahana' => 'Komidi Putar Klasik',
                'zona' => 'Keluarga',
                'deskripsi' => 'Komidi putar klasik berlampu hangat yang ramah bagi anak-anak maupun foto keluarga.',
                'gambar_url' => '/photos/unit-satwa.jpg',
                'tinggi_minimal_cm' => 90,
                'kategori_usia' => 'Anak & Keluarga',
                'kapasitas_kloter' => 40,
                'durasi_menit' => 3,
                'status_lampu' => 'Hijau',
                'crowd_meter' => 'Sepi',
                'kloter_berjalan' => 2,
            ],
        ];

        $coasterUtama = null;
        foreach ($wahanaSeed as $item) {
            $record = Wahana::updateOrCreate(
                ['nama_wahana' => $item['nama_wahana']],
                $item
            );
            if ($item['nama_wahana'] === 'Lintas Langit Coaster') {
                $coasterUtama = $record;
            }
        }

        // 5. Tabel reservasi_tikets (14 kolom exact ERD — pakai kuota_harian_id FK!)
        $reservasiDemo = ReservasiTiket::updateOrCreate(
            ['kode_booking' => 'JLJ-PARK-0001'],
            [
                'user_id' => $wisatawan->id,
                'paket_id' => $paketBundle->id,
                'kuota_harian_id' => $kuotaHariIni->id,
                'jumlah_tiket' => 2,
                'total_harga' => $paketBundle->harga * 2,
                'metode_pembayaran' => 'QRIS Instan',
                'qr_token' => 'JLJ-QR-DEMO-AKTIF-0001',
                'status_pembayaran' => 'Lunas',
                'status_kunjungan' => 'Aktif di Kawasan',
                'waktu_checkin' => now()->subMinutes(45),
            ]
        );

        // 6. Tabel antrean_virtuals (11 kolom exact ERD 3NF — TANPA user_id!)
        if ($coasterUtama) {
            AntreanVirtual::updateOrCreate(
                [
                    'reservasi_id' => $reservasiDemo->id,
                    'wahana_id' => $coasterUtama->id,
                    'nomor_antrean' => '#H-018',
                ],
                [
                    'nomor_kloter' => 3,
                    'estimasi_tunggu_menit' => 10,
                    'status_antrean' => 'Menunggu',
                    'waktu_daftar' => now()->subMinutes(8),
                    'waktu_selesai' => null,
                ]
            );
        }
    }
}
