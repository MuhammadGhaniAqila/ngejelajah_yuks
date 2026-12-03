<?php

namespace App\Filament\Resources\AntreanVirtuals;

use App\Filament\Base\OperatorResource;
use App\Filament\Resources\AntreanVirtuals\Pages\CreateAntreanVirtual;
use App\Filament\Resources\AntreanVirtuals\Pages\EditAntreanVirtual;
use App\Filament\Resources\AntreanVirtuals\Pages\ListAntreanVirtuals;
use App\Filament\Resources\AntreanVirtuals\Schemas\AntreanVirtualForm;
use App\Filament\Resources\AntreanVirtuals\Tables\AntreanVirtualsTable;
use App\Models\AntreanVirtual;
use BackedEnum;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Table;
use UnitEnum;

class AntreanVirtualResource extends OperatorResource
{
    protected static ?string $model = AntreanVirtual::class;

    protected static ?string $navigationLabel = 'Antrean Virtual';

    protected static ?string $modelLabel = 'Antrean Virtual';

    protected static ?string $pluralModelLabel = 'Antrean Virtual';

    protected static string | UnitEnum | null $navigationGroup = 'Operasional';

    protected static ?int $navigationSort = 2;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedQueueList;

    public static function getNavigationBadge(): ?string
    {
        $count = AntreanVirtual::whereIn('status_antrean', ['Menunggu', 'Dipanggil'])->count();

        return $count > 0 ? (string) $count : null;
    }

    public static function form(Schema $schema): Schema
    {
        return AntreanVirtualForm::configure($schema);
    }

    public static function table(Table $table): Table
    {
        return AntreanVirtualsTable::configure($table);
    }

    public static function getRelations(): array
    {
        return [
            //
        ];
    }

    public static function getPages(): array
    {
        return [
            'index' => ListAntreanVirtuals::route('/'),
            'create' => CreateAntreanVirtual::route('/create'),
            'edit' => EditAntreanVirtual::route('/{record}/edit'),
        ];
    }
}
