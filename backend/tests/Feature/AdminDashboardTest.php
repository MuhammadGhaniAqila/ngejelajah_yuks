<?php

namespace Tests\Feature;

use App\Models\User;
use Database\Seeders\DatabaseSeeder;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Tests\TestCase;

class AdminDashboardTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_login_page_renders(): void
    {
        $response = $this->get('/admin/login');

        $response->assertStatus(200);
        $response->assertSee('Jelajahin');
    }

    public function test_admin_dashboard_renders_collapsible_sidebar_and_overview_widgets(): void
    {
        $this->seed(DatabaseSeeder::class);

        $admin = User::where('email', 'admin@jelajahin.id')->firstOrFail();

        $response = $this->actingAs($admin)->get('/admin');

        $response->assertStatus(200);
        $response->assertSee('Dashboard');
        $response->assertSee('Total Pendapatan');
        $response->assertSee('Pengguna Terdaftar');
        $response->assertSee('Antrean Virtual Aktif');
        $response->assertSee('Wahana Siap Operasi');
        $response->assertSee('Aktivitas Terbaru');
        $response->assertSee('Statistik Cepat');
        $response->assertSee('Wahana Terpopuler');
        $response->assertSee('Sembunyikan Sidebar');
        $response->assertDontSee('Lihat Website');
        $response->assertDontSee('Antrean Virtual Aktif"');
    }

    public function test_operator_dashboard_and_wahana_resource_render(): void
    {
        $this->seed(DatabaseSeeder::class);

        $operator = User::where('email', 'operator@jelajahin.id')->firstOrFail();

        $dashboard = $this->actingAs($operator)->get('/admin');
        $dashboard->assertStatus(200);
        $dashboard->assertSee('Sisa Kuota Hari Ini');
        $dashboard->assertSee('Aktivitas Terbaru');
        $dashboard->assertSee('Statistik Cepat');

        $wahanaPage = $this->actingAs($operator)->get('/admin/wahanas');
        $wahanaPage->assertStatus(200);
        $wahanaPage->assertSee('Lintas Langit Coaster');
    }
}
