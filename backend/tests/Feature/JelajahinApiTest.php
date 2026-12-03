<?php

namespace Tests\Feature;

use App\Models\KuotaHarian;
use App\Models\PaketTiket;
use App\Models\ReservasiTiket;
use App\Models\User;
use App\Models\Wahana;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Illuminate\Support\Facades\Schema;
use Tests\TestCase;

class JelajahinApiTest extends TestCase
{
    use RefreshDatabase;

    protected function setUp(): void
    {
        parent::setUp();
        $this->seed(DatabaseSeeder::class);
    }

    public function test_database_schema_matches_exact_6_table_3nf_erd(): void
    {
        $expectedSchema = [
            'users' => [
                'id', 'name', 'email', 'password', 'nik', 'no_wa', 'role', 'created_at', 'updated_at',
            ],
            'paket_tikets' => [
                'id', 'nama_paket', 'deskripsi', 'harga', 'jatah_antrean_aktif', 'is_bundle', 'is_active', 'created_at', 'updated_at',
            ],
            'kuota_harians' => [
                'id', 'tanggal', 'kuota_maksimal', 'kuota_terpakai', 'status_kawasan', 'created_at', 'updated_at',
            ],
            'wahanas' => [
                'id', 'nama_wahana', 'zona', 'deskripsi', 'gambar_url', 'tinggi_minimal_cm',
                'kategori_usia', 'kapasitas_kloter', 'durasi_menit', 'status_lampu',
                'crowd_meter', 'kloter_berjalan', 'created_at', 'updated_at',
            ],
            'reservasi_tikets' => [
                'id', 'user_id', 'paket_id', 'kuota_harian_id', 'jumlah_tiket', 'total_harga',
                'metode_pembayaran', 'kode_booking', 'qr_token', 'status_pembayaran',
                'status_kunjungan', 'waktu_checkin', 'created_at', 'updated_at',
            ],
            'antrean_virtuals' => [
                'id', 'reservasi_id', 'wahana_id', 'nomor_antrean', 'nomor_kloter',
                'estimasi_tunggu_menit', 'status_antrean', 'waktu_daftar', 'waktu_selesai',
                'created_at', 'updated_at',
            ],
        ];

        $actualTables = collect(Schema::getTableListing())
            ->map(fn (string $name) => str_contains($name, '.') ? substr($name, strpos($name, '.') + 1) : $name)
            ->reject(fn (string $name) => in_array($name, ['migrations', 'sqlite_sequence'], true))
            ->sort()
            ->values()
            ->all();

        $expectedTables = array_keys($expectedSchema);
        sort($expectedTables);

        $this->assertSame($expectedTables, $actualTables, 'Database harus memiliki tepat 6 tabel sesuai ERD 3NF.');

        foreach ($expectedSchema as $table => $expectedColumns) {
            $actualColumns = Schema::getColumnListing($table);
            $this->assertSame(
                $expectedColumns,
                $actualColumns,
                "Kolom tabel {$table} harus persis sesuai ERD 3NF."
            );
        }
    }

    public function test_public_endpoints_and_filament_login_work(): void
    {
        $this->getJson('/api/kawasan')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonPath('data.nama_kawasan', 'Jelajahin Theme Park');

        $this->getJson('/api/paket-tiket')
            ->assertOk()
            ->assertJsonCount(2, 'data');

        $this->getJson('/api/wahana')
            ->assertOk()
            ->assertJsonCount(6, 'data');

        // Filter tinggi badan 110 cm mengecualikan wahana minimal 125 cm
        $this->getJson('/api/wahana?tinggi=110')
            ->assertOk()
            ->assertJsonCount(4, 'data');

        // Konten showcase portal tetap tersedia dari config statis (0 tabel tambahan)
        $this->getJson('/api/promo')->assertOk()->assertJsonCount(4, 'data');
        $this->getJson('/api/acara')->assertOk()->assertJsonCount(4, 'data');
        $this->getJson('/api/venue')->assertOk()->assertJsonCount(4, 'data');
        $this->getJson('/api/kuliner')->assertOk()->assertJsonCount(4, 'data');
        $this->getJson('/api/blog')->assertOk()->assertJsonCount(3, 'data');

        $this->getJson('/api/portal-home')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonCount(6, 'data.wahana')
            ->assertJsonCount(4, 'data.promo');

        $this->get('/admin/login')->assertOk();
    }

    public function test_full_ticketing_checkin_virtual_queue_and_logout_flow(): void
    {
        $regRes = $this->postJson('/api/auth/register', [
            'nama_lengkap' => 'Siti Lestari',
            'email' => 'siti@example.com',
            'password' => 'password123',
            'nik' => '3302011205080099',
            'no_wa' => '081299998888',
        ])->assertCreated();

        $userToken = $regRes->json('data.token');
        $paket = PaketTiket::firstOrFail();
        $wahana = Wahana::where('status_lampu', 'Hijau')->firstOrFail();
        $today = now()->format('Y-m-d');
        $kuotaBefore = KuotaHarian::whereDate('tanggal', $today)->firstOrFail();

        // 1. Pesan tiket — tersimpan dengan kuota_harian_id FK (3NF)
        $bookingRes = $this->withToken($userToken)
            ->postJson('/api/reservasi', [
                'paket_id' => $paket->id,
                'tanggal_kunjungan' => $today,
                'jumlah_tiket' => 2,
                'metode_pembayaran' => 'QRIS Instan',
            ])
            ->assertCreated()
            ->assertJsonPath('data.kuota_harian_id', $kuotaBefore->id)
            ->assertJsonPath('data.tanggal_kunjungan', $today);

        $qrToken = $bookingRes->json('data.qr_token');
        $reservasiId = $bookingRes->json('data.id');
        $this->assertEquals(
            $kuotaBefore->kuota_terpakai + 2,
            $kuotaBefore->fresh()->kuota_terpakai
        );

        // 2. Belum check-in -> ambil antrean harus ditolak 422
        $this->withToken($userToken)
            ->postJson('/api/antrean', ['wahana_id' => $wahana->id])
            ->assertStatus(422);

        // 3. Operator validasi check-in
        $operator = User::where('role', 'operator')->firstOrFail();
        $opToken = $operator->createApiToken();

        $this->withToken($opToken)
            ->postJson('/api/operator/check-in', ['kode' => $qrToken])
            ->assertOk()
            ->assertJsonPath('data.status_kunjungan', 'Aktif di Kawasan');

        // 3b. Verifikasi RBAC Dashboard Admin (/api/admin/overview & kuota)
        $this->withToken($userToken)
            ->getJson('/api/admin/overview')
            ->assertStatus(403);

        $this->withToken($opToken)
            ->getJson('/api/admin/overview')
            ->assertOk()
            ->assertJsonPath('success', true)
            ->assertJsonCount(6, 'data.wahana');

        $this->withToken($opToken)
            ->patchJson("/api/admin/kuota/{$today}", [
                'kuota_maksimal' => 5500,
                'status_kawasan' => 'Buka',
            ])
            ->assertOk()
            ->assertJsonPath('data.kuota_maksimal', 5500);

        // 4. Ambil antrean virtual (3NF: tanpa user_id, terhubung via reservasi_id)
        $queueRes = $this->withToken($userToken)
            ->postJson('/api/antrean', ['wahana_id' => $wahana->id])
            ->assertCreated()
            ->assertJsonPath('data.status_antrean', 'Menunggu')
            ->assertJsonPath('data.reservasi_id', $reservasiId);

        $antreanId = $queueRes->json('data.id');

        // Antrean ganda pada wahana yang sama ditolak 422
        $this->withToken($userToken)
            ->postJson('/api/antrean', ['wahana_id' => $wahana->id])
            ->assertStatus(422);

        // 4b. Pembatalan mandiri antrean Menunggu lalu ambil ulang
        $this->withToken($userToken)
            ->patchJson("/api/antrean/{$antreanId}/batal")
            ->assertOk()
            ->assertJsonPath('data.status_antrean', 'Dibatalkan');

        $queueRes2 = $this->withToken($userToken)
            ->postJson('/api/antrean', ['wahana_id' => $wahana->id])
            ->assertCreated();
        $antreanId2 = $queueRes2->json('data.id');

        // 5. Operator panggil kloter berikutnya
        $this->withToken($opToken)
            ->postJson("/api/operator/wahana/{$wahana->id}/panggil-kloter")
            ->assertOk();

        $this->withToken($userToken)
            ->getJson('/api/antrean/saya')
            ->assertOk()
            ->assertJsonPath('data.0.id', $antreanId2);

        // 6. Logout membatalkan token stateless secara permanen
        $this->withToken($userToken)
            ->postJson('/api/auth/logout')
            ->assertOk();

        $this->withToken($userToken)
            ->getJson('/api/auth/me')
            ->assertStatus(401);
    }

    public function test_admin_and_operator_dashboards_have_proper_rbac_hierarchy(): void
    {
        $admin = User::where('role', 'admin')->firstOrFail();
        $operator = User::where('role', 'operator')->firstOrFail();
        $wisatawan = User::where('role', 'wisatawan')->firstOrFail();
        $reservasi = ReservasiTiket::firstOrFail();

        // Admin memiliki akses penuh ke 6 Resource ERD
        $this->actingAs($admin)
            ->get('/admin')
            ->assertOk()
            ->assertSee('Dashboard Admin')
            ->assertSee('Akun Pengguna')
            ->assertSee('Wahana')
            ->assertSee('Reservasi Tiket')
            ->assertSee('Antrean Virtual')
            ->assertSee('Kuota Harian')
            ->assertSee('Paket Tiket');

        $this->actingAs($admin)->get('/admin/users')->assertOk();
        $this->actingAs($admin)->get('/admin/users/create')->assertOk();
        $this->actingAs($admin)->get("/admin/users/{$wisatawan->id}/edit")->assertOk();
        $this->actingAs($admin)->get('/admin/paket-tikets')->assertOk();
        $this->actingAs($admin)->get('/admin/kuota-harians')->assertOk();
        $this->actingAs($admin)->get('/admin/wahanas')->assertOk();
        $this->actingAs($admin)->get('/admin/reservasi-tikets')->assertOk();
        $this->actingAs($admin)->get("/admin/reservasi-tikets/{$reservasi->id}/edit")->assertOk();
        $this->actingAs($admin)->get('/admin/antrean-virtuals')->assertOk();

        // Operator hanya mengakses menu operasional, tanpa Manajemen Akun
        $this->flushSession();
        $this->actingAs($operator)
            ->get('/admin')
            ->assertOk()
            ->assertSee('Dashboard Operator')
            ->assertSee('Wahana')
            ->assertDontSee('Akun Pengguna');

        $this->actingAs($operator)->get('/admin/wahanas')->assertOk();
        $this->actingAs($operator)->get('/admin/users')->assertForbidden();

        // Wisatawan tidak dapat masuk panel staff
        $this->flushSession();
        $this->actingAs($wisatawan)->get('/admin')->assertForbidden();
    }
}
