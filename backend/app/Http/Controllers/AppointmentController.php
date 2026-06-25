<?php

namespace App\Http\Controllers;

use App\Models\Dokter;
use App\Models\Pasien;
use App\Models\Appointment;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class AppointmentController extends Controller
{
    // Book an Appointment (Pasien Only)
    public function store(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'doctor_id' => 'required|exists:dokter,id',
            'tanggal_konsultasi' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()->first()], 400);
        }

        try {
            $pasien = $request->user()->pasien;
            if (!$pasien) {
                return response()->json(['error' => 'Patient profile not found'], 404);
            }

            $appointment = Appointment::create([
                'pasien_id' => $pasien->id,
                'doctor_id' => $request->doctor_id,
                'tanggal_konsultasi' => $request->tanggal_konsultasi,
                'status' => 'Pending'
            ]);

            return response()->json([
                'message' => 'Appointment booked successfully',
                'appointmentId' => $appointment->id
            ], 201);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Server error booking appointment: ' . $e->getMessage()], 500);
        }
    }

    // Get Appointments List (Filtered by Role)
    public function index(Request $request)
    {
        try {
            $user = $request->user();
            $query = Appointment::with(['pasien.user', 'dokter', 'payment']);

            if ($user->role === 'pasien') {
                $query->whereHas('pasien', function ($q) use ($user) {
                    $q->where('user_id', $user->id);
                });
            } elseif ($user->role === 'dokter') {
                $query->whereHas('dokter', function ($q) use ($user) {
                    $q->where('user_id', $user->id);
                });
            }

            $appointments = $query->orderBy('id', 'desc')->get()->map(function ($a) {
                return [
                    'id' => $a->id,
                    'tanggal_konsultasi' => $a->tanggal_konsultasi,
                    'status' => $a->status,
                    'pasien_id' => $a->pasien_id,
                    'nama_pasien' => $a->pasien->user->nama ?? '',
                    'no_hp_pasien' => $a->pasien->no_hp ?? '',
                    'doctor_id' => $a->doctor_id,
                    'nama_dokter' => $a->dokter->nama_dokter ?? '',
                    'spesialisasi' => $a->dokter->spesialisasi ?? '',
                    'status_pembayaran' => $a->payment->status ?? null,
                    'payment_id' => $a->payment->id ?? null,
                    'total_bayar' => $a->payment->total_bayar ?? null,
                ];
            });

            return response()->json($appointments);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Server error fetching appointments: ' . $e->getMessage()], 500);
        }
    }

    // Update Appointment Status (Dokter or Admin)
    public function updateStatus(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'status' => 'required|in:Approved,Rejected,Completed',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()->first()], 400);
        }

        try {
            $user = $request->user();
            if ($user->role !== 'dokter' && $user->role !== 'admin') {
                return response()->json(['error' => 'Access denied: insufficient permissions'], 403);
            }

            $appointment = Appointment::find($id);
            if (!$appointment) {
                return response()->json(['error' => 'Appointment not found'], 404);
            }

            $appointment->update([
                'status' => $request->status
            ]);

            // If Approved, automatically create Unpaid invoice if not exists
            if ($request->status === 'Approved') {
                $paymentExists = Payment::where('appointment_id', $id)->exists();
                if (!$paymentExists) {
                    Payment::create([
                        'appointment_id' => $id,
                        'metode_pembayaran' => 'Transfer Bank / E-Wallet',
                        'total_bayar' => 150000,
                        'status' => 'Unpaid'
                    ]);
                }
            }

            return response()->json([
                'message' => 'Appointment status updated to ' . $request->status
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Server error updating appointment status: ' . $e->getMessage()], 500);
        }
    }
}
