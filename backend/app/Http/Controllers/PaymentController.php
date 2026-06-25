<?php

namespace App\Http\Controllers;

use App\Models\Payment;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class PaymentController extends Controller
{
    // Get Payments list (Filtered by Role)
    public function index(Request $request)
    {
        try {
            $user = $request->user();
            $query = Payment::with(['appointment.pasien.user', 'appointment.dokter']);

            if ($user->role === 'pasien') {
                $query->whereHas('appointment.pasien', function ($q) use ($user) {
                    $q->where('user_id', $user->id);
                });
            } elseif ($user->role === 'dokter') {
                $query->whereHas('appointment.dokter', function ($q) use ($user) {
                    $q->where('user_id', $user->id);
                });
            }

            $payments = $query->orderBy('id', 'desc')->get()->map(function ($py) {
                return [
                    'id' => $py->id,
                    'metode_pembayaran' => $py->metode_pembayaran,
                    'total_bayar' => $py->total_bayar,
                    'status' => $py->status,
                    'appointment_id' => $py->appointment_id,
                    'tanggal_konsultasi' => $py->appointment->tanggal_konsultasi ?? '',
                    'nama_pasien' => $py->appointment->pasien->user->nama ?? '',
                    'nama_dokter' => $py->appointment->dokter->nama_dokter ?? '',
                ];
            });

            return response()->json($payments);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Server error fetching payments: ' . $e->getMessage()], 500);
        }
    }

    // Pay Invoice Simulator (Pasien Only)
    public function pay(Request $request, $id)
    {
        $validator = Validator::make($request->all(), [
            'metode_pembayaran' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()->first()], 400);
        }

        try {
            $user = $request->user();
            if ($user->role !== 'pasien') {
                return response()->json(['error' => 'Access denied: patients only'], 403);
            }

            // Verify payment belongs to patient
            $payment = Payment::where('id', $id)
                ->whereHas('appointment.pasien', function ($q) use ($user) {
                    $q->where('user_id', $user->id);
                })->first();

            if (!$payment) {
                return response()->json(['error' => 'Payment invoice not found or unauthorized'], 404);
            }

            $payment->update([
                'status' => 'Paid',
                'metode_pembayaran' => $request->metode_pembayaran
            ]);

            return response()->json(['message' => 'Payment simulated successfully']);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Server error processing payment: ' . $e->getMessage()], 500);
        }
    }
}
