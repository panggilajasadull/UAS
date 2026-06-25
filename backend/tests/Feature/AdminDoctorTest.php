<?php

namespace Tests\Feature;

use App\Models\User;
use App\Models\Dokter;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Laravel\Sanctum\Sanctum;
use Tests\TestCase;

class AdminDoctorTest extends TestCase
{
    use RefreshDatabase;

    public function test_admin_can_update_doctor()
    {
        // 1. Create an admin user
        $admin = User::create([
            'nama' => 'Admin Test',
            'email' => 'admin@test.com',
            'password' => bcrypt('password123'),
            'role' => 'admin',
        ]);

        // 2. Create a doctor user & details
        $doctorUser = User::create([
            'nama' => 'Dr. Old Name',
            'email' => 'old@dokter.com',
            'password' => bcrypt('password123'),
            'role' => 'dokter',
        ]);

        $doctor = Dokter::create([
            'user_id' => $doctorUser->id,
            'nama_dokter' => 'Dr. Old Name',
            'spesialisasi' => 'Spesialis Umum',
            'jadwal_praktek' => 'Senin - Jumat',
        ]);

        // 3. Authenticate as admin using Sanctum
        Sanctum::actingAs($admin);

        // 4. Send PUT request to update doctor
        $response = $this->putJson("/api/admin/doctors/{$doctor->id}", [
            'nama_dokter' => 'Dr. New Name',
            'email' => 'new@dokter.com',
            'password' => 'newpassword123',
            'spesialisasi' => 'Spesialis Anak (Pediatri)',
            'jadwal_praktek' => 'Selasa - Kamis',
        ]);

        // 5. Assert successful response and DB updates
        $response->assertStatus(200);
        $response->assertJson([
            'message' => 'Doctor updated successfully'
        ]);

        $this->assertDatabaseHas('dokter', [
            'id' => $doctor->id,
            'nama_dokter' => 'Dr. New Name',
            'spesialisasi' => 'Spesialis Anak (Pediatri)',
            'jadwal_praktek' => 'Selasa - Kamis',
        ]);

        $this->assertDatabaseHas('users', [
            'id' => $doctorUser->id,
            'nama' => 'Dr. New Name',
            'email' => 'new@dokter.com',
        ]);
    }

    public function test_non_admin_cannot_update_doctor()
    {
        // Create a regular patient user
        $patient = User::create([
            'nama' => 'Patient Test',
            'email' => 'patient@test.com',
            'password' => bcrypt('password123'),
            'role' => 'pasien',
        ]);

        $doctorUser = User::create([
            'nama' => 'Dr. Old Name',
            'email' => 'old@dokter.com',
            'password' => bcrypt('password123'),
            'role' => 'dokter',
        ]);

        $doctor = Dokter::create([
            'user_id' => $doctorUser->id,
            'nama_dokter' => 'Dr. Old Name',
            'spesialisasi' => 'Spesialis Umum',
            'jadwal_praktek' => 'Senin - Jumat',
        ]);

        Sanctum::actingAs($patient);

        $response = $this->putJson("/api/admin/doctors/{$doctor->id}", [
            'nama_dokter' => 'Dr. New Name',
            'email' => 'new@dokter.com',
            'spesialisasi' => 'Spesialis Anak (Pediatri)',
            'jadwal_praktek' => 'Selasa - Kamis',
        ]);

        $response->assertStatus(403);
    }
}
