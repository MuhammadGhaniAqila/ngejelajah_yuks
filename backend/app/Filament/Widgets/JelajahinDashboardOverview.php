<?php

namespace App\Filament\Widgets;

use App\Filament\Resources\AntreanVirtuals\AntreanVirtualResource;
use App\Filament\Resources\LoginLogs\LoginLogResource;
use App\Filament\Resources\ReservasiTikets\ReservasiTiketResource;
use App\Filament\Resources\Users\UserResource;
use App\Filament\Resources\Wahanas\WahanaResource;
use App\Models\AntreanVirtual;
use App\Models\KuotaHarian;
use App\Models\LoginLog;
use App\Models\ReservasiTiket;
use App\Models\User;
use App\Models\Wahana;
use Carbon\Carbon;
use Filament\Widgets\Widget;
use Illuminate\Support\Collection;

class JelajahinDashboardOverview extends Widget
{
    protected static ?int $sort = 1;

    protected static bool $isLazy = false;

    protected int | string | array $columnSpan = 'full';

    protected string $view = 'filament.widgets.jelajahin-dashboard-overview';

    protected function getViewData(): array
    {
        $user = auth()->user();
        $isAdmin = $user instanceof User && $user->isAdmin();

        // 1. KPI metrics pulled live from database
        $totalRevenue = (int) ReservasiTiket::where('status_pembayaran', 'Lunas')->sum('total_harga');
        $paidReservations = ReservasiTiket::where('status_pembayaran', 'Lunas')->count();
        $totalTicketsSold = (int) ReservasiTiket::where('status_pembayaran', 'Lunas')->sum('jumlah_tiket');

        $antreanMenunggu = AntreanVirtual::where('status_antrean', 'Menunggu')->count();
        $antreanDipanggil = AntreanVirtual::where('status_antrean', 'Dipanggil')->count();
        $antreanAktif = $antreanMenunggu + $antreanDipanggil;

        $totalWahana = Wahana::count();
        $wahanaHijau = Wahana::where('status_lampu', 'Hijau')->count();
        $wahanaPadat = Wahana::where('crowd_meter', 'Padat')->count();
        $wahanaMaintenance = Wahana::where('status_lampu', 'Maintenance')->count();

        $totalUsers = User::count();
        $totalWisatawan = User::where('role', 'wisatawan')->count();
        $loginHariIni = LoginLog::whereDate('logged_in_at', today())
            ->where('status', 'Berhasil')
            ->count();

        $kuotaHariIni = KuotaHarian::whereDate('tanggal', today())->first()
            ?? KuotaHarian::orderBy('tanggal')->first();
        $kuotaMaksimal = max(1, (int) ($kuotaHariIni?->kuota_maksimal ?? 5000));
        $kuotaTerpakai = (int) ($kuotaHariIni?->kuota_terpakai ?? 0);
        $sisaKuota = max(0, $kuotaMaksimal - $kuotaTerpakai);

        $kpis = [
            [
                'label' => 'Total Pendapatan',
                'value' => 'Rp ' . number_format($totalRevenue, 0, ',', '.'),
                'subtitle' => "{$paidReservations} transaksi · {$totalTicketsSold} tiket terjual",
                'tone' => 'sky',
                'icon' => 'currency',
                'url' => ReservasiTiketResource::getUrl('index'),
            ],
            $isAdmin
                ? [
                    'label' => 'Pengguna Terdaftar',
                    'value' => number_format($totalUsers, 0, ',', '.'),
                    'subtitle' => "{$totalWisatawan} wisatawan · {$loginHariIni} login hari ini",
                    'tone' => 'emerald',
                    'icon' => 'users',
                    'url' => UserResource::getUrl('index'),
                ]
                : [
                    'label' => 'Sisa Kuota Hari Ini',
                    'value' => number_format($sisaKuota, 0, ',', '.'),
                    'subtitle' => number_format($kuotaTerpakai, 0, ',', '.') . ' terpakai dari ' . number_format($kuotaMaksimal, 0, ',', '.'),
                    'tone' => 'emerald',
                    'icon' => 'users',
                    'url' => ReservasiTiketResource::getUrl('index'),
                ],
            [
                'label' => 'Antrean Virtual Aktif',
                'value' => number_format($antreanAktif, 0, ',', '.'),
                'subtitle' => "{$antreanMenunggu} menunggu · {$antreanDipanggil} dipanggil",
                'tone' => 'violet',
                'icon' => 'queue',
                'url' => AntreanVirtualResource::getUrl('index'),
            ],
            [
                'label' => 'Wahana Siap Operasi',
                'value' => "{$wahanaHijau}/{$totalWahana}",
                'subtitle' => $wahanaMaintenance > 0
                    ? "{$wahanaMaintenance} maintenance · {$wahanaPadat} padat"
                    : ($wahanaPadat > 0 ? "{$wahanaPadat} wahana sedang padat" : 'Semua wahana lancar'),
                'tone' => 'amber',
                'icon' => 'ride',
                'url' => WahanaResource::getUrl('index'),
            ],
        ];

        // 2. Unified chronological activity feed (Recent Activity)
        $activities = collect();

        ReservasiTiket::with(['user', 'paket'])
            ->latest('created_at')
            ->limit(4)
            ->get()
            ->each(function (ReservasiTiket $res) use ($activities): void {
                $activities->push([
                    'title' => 'Reservasi tiket baru',
                    'detail' => "{$res->kode_booking} · {$res->jumlah_tiket} tiket (" . ($res->user?->name ?? 'Pengunjung') . ')',
                    'time' => $res->created_at ?? now(),
                    'tone' => 'emerald',
                    'icon' => 'ticket',
                    'url' => ReservasiTiketResource::getUrl('edit', ['record' => $res]),
                ]);
            });

        AntreanVirtual::with(['wahana', 'user'])
            ->latest('waktu_daftar')
            ->limit(4)
            ->get()
            ->each(function (AntreanVirtual $q) use ($activities): void {
                $activities->push([
                    'title' => "Antrean {$q->nomor_antrean} · {$q->status_antrean}",
                    'detail' => ($q->wahana?->nama_wahana ?? 'Wahana') . " (Kloter #{$q->nomor_kloter}) — " . ($q->user?->name ?? 'Pengunjung'),
                    'time' => $q->waktu_daftar ?? $q->created_at ?? now(),
                    'tone' => 'sky',
                    'icon' => 'queue',
                    'url' => AntreanVirtualResource::getUrl('edit', ['record' => $q]),
                ]);
            });

        if ($isAdmin) {
            LoginLog::with('user')
                ->latest('logged_in_at')
                ->limit(4)
                ->get()
                ->each(function (LoginLog $log) use ($activities): void {
                    $activities->push([
                        'title' => "Login {$log->status} ({$log->channel})",
                        'detail' => ($log->user?->name ? "{$log->user->name} · " : '') . $log->email,
                        'time' => $log->logged_in_at ?? $log->created_at ?? now(),
                        'tone' => $log->status === 'Berhasil' ? 'violet' : 'rose',
                        'icon' => 'shield',
                        'url' => LoginLogResource::getUrl('index'),
                    ]);
                });
        } else {
            User::latest('created_at')
                ->limit(3)
                ->get()
                ->each(function (User $u) use ($activities): void {
                    $activities->push([
                        'title' => 'Pengguna baru terdaftar',
                        'detail' => "{$u->name} · {$u->email}",
                        'time' => $u->created_at ?? now(),
                        'tone' => 'violet',
                        'icon' => 'users',
                        'url' => null,
                    ]);
                });
        }

        /** @var Collection<int, array<string, mixed>> $recentActivities */
        $recentActivities = $activities
            ->sortByDesc(fn (array $item): int => $item['time'] instanceof Carbon ? $item['time']->getTimestamp() : 0)
            ->take(6)
            ->values()
            ->map(function (array $item): array {
                $time = $item['time'] instanceof Carbon ? $item['time']->copy()->locale('id') : now()->locale('id');
                $item['time_ago'] = $time->diffForHumans();

                return $item;
            });

        // 3. Quick Stats progress bars
        $quotaPercent = min(100, (int) round(($kuotaTerpakai / $kuotaMaksimal) * 100));
        $rideReadinessPercent = $totalWahana > 0
            ? (int) round(($wahanaHijau / $totalWahana) * 100)
            : 100;
        $totalCapacity = max(1, (int) Wahana::sum('kapasitas_kloter'));
        $queueLoadPercent = min(100, (int) round(($antreanAktif / $totalCapacity) * 100));

        $quickStats = [
            [
                'label' => 'Keterisian Kuota Hari Ini',
                'display' => "{$quotaPercent}%",
                'percent' => $quotaPercent,
                'barColor' => '#0ea5e9',
            ],
            [
                'label' => 'Kesiapan Wahana Aktif',
                'display' => "{$rideReadinessPercent}%",
                'percent' => $rideReadinessPercent,
                'barColor' => '#10b981',
            ],
            [
                'label' => 'Beban Antrean Kloter',
                'display' => "{$antreanAktif} org",
                'percent' => max($antreanAktif > 0 ? 8 : 0, $queueLoadPercent),
                'barColor' => '#f97316',
            ],
        ];

        // 4. Top Rides list (Top Products equivalent)
        $topRides = Wahana::query()
            ->withCount([
                'antreanVirtuals as active_queues_count' => fn ($query) => $query->whereIn('status_antrean', ['Menunggu', 'Dipanggil']),
            ])
            ->orderByDesc('active_queues_count')
            ->orderByDesc('kloter_berjalan')
            ->limit(5)
            ->get()
            ->map(fn (Wahana $wahana): array => [
                'name' => $wahana->nama_wahana,
                'zona' => $wahana->zona,
                'status' => $wahana->status_lampu,
                'metric' => $wahana->active_queues_count > 0
                    ? "{$wahana->active_queues_count} antrean"
                    : "Kloter #{$wahana->kloter_berjalan}",
                'url' => WahanaResource::getUrl('edit', ['record' => $wahana]),
            ]);

        return [
            'kpis' => $kpis,
            'recentActivities' => $recentActivities,
            'viewAllActivityUrl' => $isAdmin
                ? LoginLogResource::getUrl('index')
                : AntreanVirtualResource::getUrl('index'),
            'quickStats' => $quickStats,
            'topRides' => $topRides,
        ];
    }
}
