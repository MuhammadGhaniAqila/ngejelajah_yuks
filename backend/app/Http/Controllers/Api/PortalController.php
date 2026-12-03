<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\KuotaHarian;
use App\Models\PaketTiket;
use App\Models\Wahana;
use Carbon\Carbon;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Cache;

class PortalController extends Controller
{
    public function home(): JsonResponse
    {
        $today = Carbon::today()->format('Y-m-d');
        $data = Cache::store('file')->remember("portal_home_erd6_{$today}", 10, function () use ($today) {
            $hariIni = KuotaHarian::firstOrCreate(
                ['tanggal' => $today],
                [
                    'kuota_maksimal' => 5000,
                    'kuota_terpakai' => 0,
                    'status_kawasan' => 'Buka',
                ]
            );

            $kalender = KuotaHarian::whereDate('tanggal', '>=', $today)
                ->orderBy('tanggal')
                ->limit(14)
                ->get()
                ->map(fn (KuotaHarian $k) => $k->toApiArray())
                ->values()
                ->all();

            $wahana = Wahana::query()
                ->withCount([
                    'antreanVirtuals as jumlah_antrean_aktif' => function ($q) {
                        $q->whereIn('status_antrean', ['Menunggu', 'Dipanggil']);
                    },
                ])
                ->orderBy('id')
                ->get()
                ->values()
                ->toArray();

            $staticPortal = config('jelajahin_portal', []);

            return [
                'kawasan' => [
                    'nama_kawasan' => 'Jelajahin Theme Park',
                    'jam_buka' => '09:00',
                    'jam_tutup' => '18:00',
                    'hari_ini' => $hariIni->toApiArray(),
                    'kalender_kuota' => $kalender,
                ],
                'paket_tiket' => PaketTiket::where('is_active', true)->orderBy('harga')->get()->values()->toArray(),
                'wahana' => $wahana,
                'promo' => array_values($staticPortal['promo'] ?? []),
                'acara' => array_values($staticPortal['acara'] ?? []),
                'venue' => array_values($staticPortal['venue'] ?? []),
                'kuliner' => array_values($staticPortal['kuliner'] ?? []),
                'blog' => array_values($staticPortal['blog'] ?? []),
            ];
        });

        return response()->json([
            'success' => true,
            'data' => $data,
        ]);
    }

    public function promos(Request $request): JsonResponse
    {
        return $this->filterStaticCollection('promo', $request->query('kategori'));
    }

    public function acaras(Request $request): JsonResponse
    {
        return $this->filterStaticCollection('acara', $request->query('kategori'));
    }

    public function venues(Request $request): JsonResponse
    {
        return $this->filterStaticCollection('venue', $request->query('kategori'));
    }

    public function kuliners(Request $request): JsonResponse
    {
        return $this->filterStaticCollection('kuliner', $request->query('kategori'));
    }

    public function blogs(Request $request): JsonResponse
    {
        return $this->filterStaticCollection('blog', $request->query('kategori'));
    }

    private function filterStaticCollection(string $key, ?string $kategori): JsonResponse
    {
        $items = collect(config("jelajahin_portal.{$key}", []));

        if ($kategori && $kategori !== 'Semua') {
            $items = $items->where('kategori', $kategori);
        }

        return response()->json([
            'success' => true,
            'data' => $items->values()->all(),
        ]);
    }
}
