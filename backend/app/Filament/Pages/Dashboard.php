<?php

namespace App\Filament\Pages;

use App\Filament\Widgets\JelajahinDashboardOverview;
use App\Models\User;
use BackedEnum;
use Filament\Pages\Dashboard as BaseDashboard;
use Filament\Support\Icons\Heroicon;
use Illuminate\Contracts\Support\Htmlable;

class Dashboard extends BaseDashboard
{
    protected static string | BackedEnum | null $navigationIcon = Heroicon::OutlinedHome;

    public function getTitle(): string | Htmlable
    {
        $user = auth()->user();

        if ($user instanceof User && $user->isAdmin()) {
            return 'Dashboard Admin';
        }

        if ($user instanceof User && $user->isOperator()) {
            return 'Dashboard Operator';
        }

        return 'Dashboard';
    }

    public function getSubheading(): string | Htmlable | null
    {
        $user = auth()->user();

        if ($user instanceof User && $user->isAdmin()) {
            return 'Selamat datang kembali di panel Admin Jelajahin — pantau operasional, reservasi, antrean, dan pengguna.';
        }

        if ($user instanceof User && $user->isOperator()) {
            return 'Selamat datang kembali di panel Operator Jelajahin — kelola wahana, antrean virtual, dan kuota harian.';
        }

        return 'Selamat datang kembali di dashboard Jelajahin.';
    }

    public function getColumns(): int | array
    {
        return 1;
    }

    public function getWidgets(): array
    {
        return [
            JelajahinDashboardOverview::class,
        ];
    }
}
