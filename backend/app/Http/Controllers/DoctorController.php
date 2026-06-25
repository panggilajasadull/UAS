<?php

namespace App\Http\Controllers;

use App\Models\Dokter;
use Illuminate\Http\Request;

class DoctorController extends Controller
{
    // Get All Doctors List
    public function index()
    {
        try {
            $doctors = Dokter::with('user')->get()->map(function ($dokter) {
                return [
                    'id' => $dokter->id,
                    'nama_dokter' => $dokter->nama_dokter,
                    'spesialisasi' => $dokter->spesialisasi,
                    'jadwal_praktek' => $dokter->jadwal_praktek,
                    'email' => $dokter->user->email ?? ''
                ];
            });

            return response()->json($doctors);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Server error fetching doctors: ' . $e->getMessage()], 500);
        }
    }
}
