<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    use WithoutModelEvents;

    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Seed Users
        $petani = User::create([
            'name' => 'Pak Joko (Petani Sampang)',
            'email' => 'petani@leafflow.com',
            'password' => bcrypt('password'),
            'role' => 'petani',
        ]);

        $pengepul = User::create([
            'name' => 'H. Maduri (Pengepul Pamekasan)',
            'email' => 'pengepul@leafflow.com',
            'password' => bcrypt('password'),
            'role' => 'pengepul',
        ]);

        $gudang = User::create([
            'name' => 'Gudang Sentral Pamekasan',
            'email' => 'gudang@leafflow.com',
            'password' => bcrypt('password'),
            'role' => 'gudang',
        ]);

        $industri = User::create([
            'name' => 'PT Gudang Garam (Industri)',
            'email' => 'industri@leafflow.com',
            'password' => bcrypt('password'),
            'role' => 'industri',
        ]);

        // 2. Seed Tobaccos
        $t1 = \App\Models\Tobacco::create([
            'nama' => 'Tembakau Virginia Pamekasan',
            'jenis' => 'Virginia',
            'asal' => 'Pamekasan',
            'kadar_air' => 12,
            'stok' => 200,
            'harga' => 38000,
            'kualitas' => 'Kualitas A',
            'foto' => 'https://res.cloudinary.com/demo/image/upload/v1625068000/tobacco1.jpg'
        ]);

        $t2 = \App\Models\Tobacco::create([
            'nama' => 'Tembakau Na-Oogst Sumenep',
            'jenis' => 'Na-Oogst',
            'asal' => 'Sumenep',
            'kadar_air' => 14,
            'stok' => 500,
            'harga' => 45000,
            'kualitas' => 'Kualitas A',
            'foto' => 'https://res.cloudinary.com/demo/image/upload/v1625068000/tobacco2.jpg'
        ]);

        $t3 = \App\Models\Tobacco::create([
            'nama' => 'Tembakau Rajangan Sampang',
            'jenis' => 'Rajangan',
            'asal' => 'Sampang',
            'kadar_air' => 11,
            'stok' => 300,
            'harga' => 35000,
            'kualitas' => 'Kualitas B',
            'foto' => 'https://res.cloudinary.com/demo/image/upload/v1625068000/tobacco3.jpg'
        ]);

        // 3. Seed Orders
        $o1 = \App\Models\Order::create([
            'invoice' => 'INV-2024-05-001',
            'user_id' => $industri->id,
            'tanggal' => '2026-05-15',
            'total' => 7600000, // 200 kg * 38000
            'status' => 'Selesai',
        ]);

        $o2 = \App\Models\Order::create([
            'invoice' => 'INV-2024-05-002',
            'user_id' => $industri->id,
            'tanggal' => '2026-05-16',
            'total' => 5700000, // 150 kg * 38000
            'status' => 'Diproses',
        ]);

        $o3 = \App\Models\Order::create([
            'invoice' => 'INV-2024-05-003',
            'user_id' => $pengepul->id,
            'tanggal' => '2026-05-17',
            'total' => 10500000, // 300 kg * 35000
            'status' => 'Menunggu',
        ]);

        // 4. Seed Shipments for active orders (INV-2024-05-002 is Diproses)
        \App\Models\Shipment::create([
            'order_id' => $o2->id,
            'resi' => 'TRK-MD-09871',
            'kurir' => 'Truk Supply Chain LeafFlow',
            'latitude' => -7.1850,
            'longitude' => 113.3500,
            'status' => 'dikirim',
            'estimasi_tiba' => '16 Mei 2026, 10:30 WIB',
        ]);
    }
}
