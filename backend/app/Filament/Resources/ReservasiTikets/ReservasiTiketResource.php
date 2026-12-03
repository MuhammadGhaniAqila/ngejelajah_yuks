<?php

namespace App\Filament\Resources\ReservasiTikets;

use App\Filament\Base\OperatorResource;
use App\Filament\Resources\ReservasiTikets\Pages\CreateReservasiTiket;
use App\Filament\Resources\ReservasiTikets\Pages\EditReservasiTiket;
use App\Filament\Resources\ReservasiTikets\Pages\ListReservasiTikets;
use App\Filament\Resources\ReservasiTikets\Schemas\ReservasiTiketForm;
use App\Filament\Resources\ReservasiTikets\Tables\ReservasiTiketsTable;
use App\Models\ReservasiTiket;
use BackedEnum;
use Filament\Schemas\Schema;
use Filament\Support\Icons\Heroicon;
use Filament\Tables\Table;
use UnitEnum;

class ReservasiTiketResource extends OperatorResource
{
    protected static ?string $model = ReservasiTiket::class;

    protected static ?string $navigationLabel = 'Reservasi Tiket';

    protected static ?string $modelLabel = 'Reservasi Tiket';

    protected static ?string $pluralModelLabel = 'Reservasi Tiket';

    protected static string | UnitEnum | null $navigationGroup = 'Operasional';

    protected static ?int $navigationSort = 3;

    protected static string|BackedEnum|null $navigationIcon = Heroicon::OutlinedTicket;

    public static function getNavigationBadge(): ?string
    {
        $count = ReservasiTiket::count();

        return $count > 0 ? (string) $count : null;
    }

    public static function form(Schema $schema): Schema
    {
        return ReservasiTiketForm::configure($schema);
    }

    public static function table(Table $table): Table
    {
        return ReservasiTiketsTable::configure($table);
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
            'index' => ListReservasiTikets::route('/'),
            'create' => CreateReservasiTiket::route('/create'),
            'edit' => EditReservasiTiket::route('/{record}/edit'),
        ];
    }
}
