<?php

namespace App\Filament\Resources\ReservasiTikets\Schemas;

use App\Models\KuotaHarian;
use Filament\Forms\Components\DateTimePicker;
use Filament\Forms\Components\Select;
use Filament\Forms\Components\TextInput;
use Filament\Schemas\Schema;

class ReservasiTiketForm
{
    public static function configure(Schema $schema): Schema
    {
        return $schema
            ->components([
                Select::make('user_id')
                    ->label('Wisatawan (user_id)')
                    ->relationship('user', 'name')
                    ->searchable()
                    ->preload()
                    ->required(),
                Select::make('paket_id')
                    ->label('Paket Tiket (paket_id)')
                    ->relationship('paket', 'nama_paket')
                    ->preload()
                    ->required(),
                Select::make('kuota_harian_id')
                    ->label('Kuota Tanggal Kunjungan (kuota_harian_id)')
                    ->relationship('kuotaHarian', 'tanggal')
                    ->getOptionLabelFromRecordUsing(
                        fn (KuotaHarian $record): string => $record->tanggal->format('d M Y') . " · {$record->status_kawasan} (Sisa: {$record->sisa_kuota})"
                    )
                    ->searchable()
                    ->preload()
                    ->required(),
                TextInput::make('jumlah_tiket')
                    ->label('Jumlah Tiket')
                    ->required()
                    ->numeric()
                    ->minValue(1)
                    ->default(1),
                TextInput::make('total_harga')
                    ->label('Total Harga (IDR)')
                    ->required()
                    ->numeric()
                    ->minValue(0),
                TextInput::make('metode_pembayaran')
                    ->label('Metode Pembayaran')
                    ->required()
                    ->maxLength(50)
                    ->default('QRIS Instan'),
                TextInput::make('kode_booking')
                    ->label('Kode Booking')
                    ->required()
                    ->maxLength(40)
                    ->unique(ignoreRecord: true),
                TextInput::make('qr_token')
                    ->label('QR Token')
                    ->required()
                    ->maxLength(80)
                    ->unique(ignoreRecord: true),
                Select::make('status_pembayaran')
                    ->label('Status Pembayaran')
                    ->options([
                        'Menunggu' => 'Menunggu',
                        'Lunas' => 'Lunas',
                        'Dibatalkan' => 'Dibatalkan',
                    ])
                    ->required()
                    ->default('Lunas'),
                Select::make('status_kunjungan')
                    ->label('Status Kunjungan')
                    ->options([
                        'Belum Check-in' => 'Belum Check-in',
                        'Aktif di Kawasan' => 'Aktif di Kawasan',
                        'Selesai' => 'Selesai',
                    ])
                    ->required()
                    ->default('Belum Check-in'),
                DateTimePicker::make('waktu_checkin')
                    ->label('Waktu Check-in'),
            ]);
    }
}
