<?php

namespace Database\Seeders;

use App\Models\User;
use App\Models\Dokter;
use App\Models\Pasien;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\Hash;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        // 1. Seed Admin
        User::create([
            'nama' => 'Admin Utama',
            'email' => 'admin@klinik.com',
            'password' => Hash::make('admin123'),
            'role' => 'admin'
        ]);

        // 2. Seed Doctors
        $doctors = [
            [
                'nama' => 'Dr. Budi Santoso',
                'email' => 'budi@klinik.com',
                'password' => 'doctor123',
                'spesialisasi' => 'Spesialis Anak (Pediatri)',
                'jadwal' => 'Senin - Rabu, 09:00 - 12:00'
            ],
            [
                'nama' => 'Dr. Ani Wijaya',
                'email' => 'ani@klinik.com',
                'password' => 'doctor123',
                'spesialisasi' => 'Spesialis Kandungan (Obgyn)',
                'jadwal' => 'Kamis - Sabtu, 13:00 - 16:00'
            ],
            [
                'nama' => 'Dr. Candra Kirana',
                'email' => 'candra@klinik.com',
                'password' => 'doctor123',
                'spesialisasi' => 'Spesialis Penyakit Dalam',
                'jadwal' => 'Senin - Jumat, 17:00 - 20:00'
            ]
        ];

        foreach ($doctors as $doc) {
            $user = User::create([
                'nama' => $doc['nama'],
                'email' => $doc['email'],
                'password' => Hash::make($doc['password']),
                'role' => 'dokter'
            ]);

            Dokter::create([
                'user_id' => $user->id,
                'nama_dokter' => $doc['nama'],
                'spesialisasi' => $doc['spesialisasi'],
                'jadwal_praktek' => $doc['jadwal']
            ]);
        }

        // 3. Seed Patient
        $patientUser = User::create([
            'nama' => 'Rudi Hermawan',
            'email' => 'rudi@gmail.com',
            'password' => Hash::make('patient123'),
            'role' => 'pasien'
        ]);

        Pasien::create([
            'user_id' => $patientUser->id,
            'tanggal_lahir' => '1995-08-12',
            'alamat' => 'Jl. Merdeka No. 45, Bandung',
            'no_hp' => '081234567890'
        ]);
    }
}
