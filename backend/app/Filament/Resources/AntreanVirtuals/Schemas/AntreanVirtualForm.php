<?php

namespace App\Filament\Resources\AntreanVirtuals\Schemas;

use App\Models\ReservasiTiket;
use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Schema;

class AntreanVirtualForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Select::make('reservasi_id')
                    ->label('Reservasi Tiket (reservasi_id)')
                    ->relationship('reservasi', 'kode_booking')
                    ->getOptionLabelFromRecordUsing(
                        fn (ReservasiTiket $record): string => "{$record->kode_booking} — " . ($record->user?->name ?? 'Wisatawan')
                    )
                    ->searchable()
                    ->preload()
                    ->required(),
                Select::make('wahana_id')
                    ->label('Wahana (wahana_id)')
                    ->relationship('wahana', 'nama_wahana')
                    ->searchable()
                    ->preload()
                    ->required(),
                TextInput::make('nomor_antrean')
                    ->label('Nomor Antrean')
                    ->required()
                    ->maxLength(20),
                TextInput::make('nomor_kloter')
                    ->label('Nomor Kloter')
                    ->required()
                    ->numeric()
                    ->minValue(1),
                TextInput::make('estimasi_tunggu_menit')
                    ->label('Estimasi Tunggu (Menit)')
                    ->required()
                    ->numeric()
                    ->default(10),
                Select::make('status_antrean')
                    ->label('Status Antrean')
                    ->options([
                        'Menunggu' => 'Menunggu',
                        'Dipanggil' => 'Dipanggil',
                        'Selesai' => 'Selesai',
                        'Dibatalkan' => 'Dibatalkan',
                    ])
                    ->required()
                    ->default('Menunggu'),
                DateTimePicker::make('waktu_daftar')
                    ->label('Waktu Daftar')
                    ->required()
                    ->default(now()),
                DateTimePicker::make('waktu_selesai')
                    ->label('Waktu Selesai'),
            ]);
    }
}
