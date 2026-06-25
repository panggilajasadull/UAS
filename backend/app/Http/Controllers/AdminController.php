<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Dokter;
use App\Models\Pasien;
use App\Models\Appointment;
use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class AdminController extends Controller
{
    // Admin Dashboard stats
    public function stats(Request $request)
    {
        try {
            $user = $request->user();
            if ($user->role !== 'admin') {
                return response()->json(['error' => 'Access denied: insufficient permissions'], 403);
            }

            $totalDoctors = Dokter::count();
            $totalPatients = Pasien::count();
            $totalAppointments = Appointment::count();
            $completedAppointments = Appointment::where('status', 'Completed')->count();
            $pendingAppointments = Appointment::where('status', 'Pending')->count();
            $totalRevenue = Payment::where('status', 'Paid')->sum('total_bayar');

            return response()->json([
                'totalDoctors' => $totalDoctors,
                'totalPatients' => $totalPatients,
                'totalAppointments' => $totalAppointments,
                'completedAppointments' => $completedAppointments,
                'pendingAppointments' => $pendingAppointments,
                'totalRevenue' => (int)($totalRevenue ?: 0)
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Server error fetching stats: ' . $e->getMessage()], 500);
        }
    }

    // Admin Doctors management - Get all detailed doctors
    public function doctors(Request $request)
    {
        try {
            $user = $request->user();
            if ($user->role !== 'admin') {
                return response()->json(['error' => 'Access denied: insufficient permissions'], 403);
            }

            $doctors = Dokter::with('user')->orderBy('id', 'desc')->get()->map(function ($d) {
                return [
                    'id' => $d->id,
                    'nama_dokter' => $d->nama_dokter,
                    'spesialisasi' => $d->spesialisasi,
                    'jadwal_praktek' => $d->jadwal_praktek,
                    'email' => $d->user->email ?? '',
                    'user_id' => $d->user_id
                ];
            });

            return response()->json($doctors);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Server error fetching doctors: ' . $e->getMessage()], 500);
        }
    }

    // Admin Doctors management - Create Doctor
    public function storeDoctor(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nama_dokter' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:6',
            'spesialisasi' => 'required|string',
            'jadwal_praktek' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()->first()], 400);
        }

        try {
            $user = $request->user();
            if ($user->role !== 'admin') {
                return response()->json(['error' => 'Access denied: insufficient permissions'], 403);
            }

            // Create user
            $newUser = User::create([
                'nama' => $request->nama_dokter,
                'email' => $request->email,
                'password' => Hash::make($request->password),
                'role' => 'dokter'
            ]);

            // Create doctor details
            $doctor = Dokter::create([
                'user_id' => $newUser->id,
                'nama_dokter' => $request->nama_dokter,
                'spesialisasi' => $request->spesialisasi,
                'jadwal_praktek' => $request->jadwal_praktek
            ]);

            return response()->json([
                'message' => 'Doctor created successfully',
                'doctorId' => $doctor->id
            ], 201);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Server error creating doctor: ' . $e->getMessage()], 500);
        }
    }

    // Admin Doctors management - Update Doctor
    public function updateDoctor(Request $request, $id)
    {
        try {
            $user = $request->user();
            if ($user->role !== 'admin') {
                return response()->json(['error' => 'Access denied: insufficient permissions'], 403);
            }

            $doctor = Dokter::find($id);
            if (!$doctor) {
                return response()->json(['error' => 'Doctor not found'], 404);
            }

            $validator = Validator::make($request->all(), [
                'nama_dokter' => 'required|string|max:255',
                'email' => 'required|string|email|max:255|unique:users,email,' . $doctor->user_id,
                'password' => 'nullable|string|min:6',
                'spesialisasi' => 'required|string',
                'jadwal_praktek' => 'required|string',
            ]);

            if ($validator->fails()) {
                return response()->json(['error' => $validator->errors()->first()], 400);
            }

            $doctorUser = User::find($doctor->user_id);
            if (!$doctorUser) {
                return response()->json(['error' => 'Associated user not found'], 404);
            }

            $doctorUser->nama = $request->nama_dokter;
            $doctorUser->email = $request->email;
            if ($request->password) {
                $doctorUser->password = Hash::make($request->password);
            }
            $doctorUser->save();

            $doctor->nama_dokter = $request->nama_dokter;
            $doctor->spesialisasi = $request->spesialisasi;
            $doctor->jadwal_praktek = $request->jadwal_praktek;
            $doctor->save();

            return response()->json([
                'message' => 'Doctor updated successfully'
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Server error updating doctor: ' . $e->getMessage()], 500);
        }
    }

    // Admin Doctors management - Delete Doctor
    public function destroyDoctor(Request $request, $id)
    {
        try {
            $user = $request->user();
            if ($user->role !== 'admin') {
                return response()->json(['error' => 'Access denied: insufficient permissions'], 403);
            }

            $doctor = Dokter::find($id);
            if (!$doctor) {
                return response()->json(['error' => 'Doctor not found'], 404);
            }

            // Delete user (cascade will delete doctor)
            User::destroy($doctor->user_id);

            return response()->json(['message' => 'Doctor deleted successfully']);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Server error deleting doctor: ' . $e->getMessage()], 500);
        }
    }

    // Admin Patients management - Get all detailed patients
    public function patients(Request $request)
    {
        try {
            $user = $request->user();
            if ($user->role !== 'admin') {
                return response()->json(['error' => 'Access denied: insufficient permissions'], 403);
            }

            $patients = Pasien::with('user')->orderBy('id', 'desc')->get()->map(function ($p) {
                return [
                    'id' => $p->id,
                    'nama' => $p->user->nama ?? '',
                    'email' => $p->user->email ?? '',
                    'tanggal_lahir' => $p->tanggal_lahir,
                    'alamat' => $p->alamat,
                    'no_hp' => $p->no_hp,
                    'user_id' => $p->user_id
                ];
            });

            return response()->json($patients);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Server error fetching patients: ' . $e->getMessage()], 500);
        }
    }

    // Admin Payments management - Mark payment invoice as Paid manually
    public function approvePayment(Request $request, $id)
    {
        try {
            $user = $request->user();
            if ($user->role !== 'admin') {
                return response()->json(['error' => 'Access denied: insufficient permissions'], 403);
            }

            $payment = Payment::find($id);
            if (!$payment) {
                return response()->json(['error' => 'Payment invoice not found'], 404);
            }

            $payment->update([
                'status' => 'Paid'
            ]);

            return response()->json(['message' => 'Payment approved as paid']);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Server error approving payment: ' . $e->getMessage()], 500);
        }
    }
}
