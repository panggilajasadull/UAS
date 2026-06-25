<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\MedicalRecord;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class MedicalRecordController extends Controller
{
    // Get Medical Records List (Filtered by Role)
    public function index(Request $request)
    {
        try {
            $user = $request->user();
            $query = MedicalRecord::with(['pasien.user', 'dokter']);

            if ($user->role === 'pasien') {
                $query->whereHas('pasien', function ($q) use ($user) {
                    $q->where('user_id', $user->id);
                });
            } elseif ($user->role === 'dokter') {
                $query->whereHas('dokter', function ($q) use ($user) {
                    $q->where('user_id', $user->id);
                });
            }

            $records = $query->orderBy('tanggal', 'desc')->orderBy('id', 'desc')->get()->map(function ($mr) {
                return [
                    'id' => $mr->id,
                    'diagnosis' => $mr->diagnosis,
                    'resep' => $mr->resep,
                    'tanggal' => $mr->tanggal,
                    'pasien_id' => $mr->pasien_id,
                    'nama_pasien' => $mr->pasien->user->nama ?? '',
                    'tanggal_lahir' => $mr->pasien->tanggal_lahir ?? '',
                    'alamat' => $mr->pasien->alamat ?? '',
                    'doctor_id' => $mr->doctor_id,
                    'nama_dokter' => $mr->dokter->nama_dokter ?? '',
                    'spesialisasi' => $mr->dokter->spesialisasi ?? '',
                ];
            });

            return response()->json($records);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Server error fetching medical records: ' . $e->getMessage()], 500);
        }
    }

    // Create Medical Record (Dokter Only)
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'appointment_id' => 'required|integer',
            'diagnosis' => 'required|string',
            'resep' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()->first()], 400);
        }

        try {
            $user = $request->user();
            if ($user->role !== 'dokter') {
                return response()->json(['error' => 'Access denied: insufficient permissions'], 403);
            }

            // Verify appointment and verify it belongs to this doctor
            $appointment = Appointment::where('id', $request->appointment_id)
                ->whereHas('dokter', function ($q) use ($user) {
                    $q->where('user_id', $user->id);
                })->first();

            if (!$appointment) {
                return response()->json(['error' => 'Active appointment not found or unauthorized'], 404);
            }

            $tanggal = date('Y-m-d');

            $record = MedicalRecord::create([
                'pasien_id' => $appointment->pasien_id,
                'doctor_id' => $appointment->doctor_id,
                'diagnosis' => $request->diagnosis,
                'resep' => $request->resep,
                'tanggal' => $tanggal
            ]);

            // Update appointment status to Completed
            $appointment->update([
                'status' => 'Completed'
            ]);

            return response()->json([
                'message' => 'Medical record created and appointment marked completed',
                'recordId' => $record->id
            ], 201);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Server error creating medical record: ' . $e->getMessage()], 500);
        }
    }
}
