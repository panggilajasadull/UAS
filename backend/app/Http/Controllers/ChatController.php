<?php

namespace App\Http\Controllers;

use App\Models\Appointment;
use App\Models\Message;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Validator;

class ChatController extends Controller
{
    // Get chat logs
    public function show(Request $request, $appointmentId)
    {
        try {
            $appointment = Appointment::with(['pasien', 'dokter'])->find($appointmentId);
            if (!$appointment) {
                return response()->json(['error' => 'Appointment not found'], 404);
            }

            $user = $request->user();
            if ($user->role !== 'admin' && $user->id !== $appointment->pasien->user_id && $user->id !== $appointment->dokter->user_id) {
                return response()->json(['error' => 'Access denied: not participant of this consultation'], 403);
            }

            $chatLogs = Message::where('appointment_id', $appointmentId)
                ->with('sender')
                ->orderBy('id', 'asc')
                ->get()
                ->map(function ($msg) {
                    return [
                        'id' => $msg->id,
                        'message' => $msg->message,
                        'timestamp' => $msg->timestamp,
                        'sender_id' => $msg->sender_id,
                        'sender_name' => $msg->sender->nama ?? '',
                        'sender_role' => $msg->sender->role ?? ''
                    ];
                });

            return response()->json($chatLogs);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Server error fetching chat logs: ' . $e->getMessage()], 500);
        }
    }

    // Post chat message
    public function store(Request $request, $appointmentId)
    {
        $validator = Validator::make($request->all(), [
            'message' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()->first()], 400);
        }

        try {
            $appointment = Appointment::with(['pasien', 'dokter'])->find($appointmentId);
            if (!$appointment) {
                return response()->json(['error' => 'Appointment not found'], 404);
            }

            if ($appointment->status !== 'Approved' && $appointment->status !== 'Completed') {
                return response()->json(['error' => 'Consultation chat is only active for approved appointments'], 400);
            }

            $user = $request->user();
            if ($user->id !== $appointment->pasien->user_id && $user->id !== $appointment->dokter->user_id) {
                return response()->json(['error' => 'Access denied: not participant of this consultation'], 403);
            }

            $timestamp = date('c'); // ISO 8601 string format: 2026-06-23T16:34:00+07:00

            $msg = Message::create([
                'appointment_id' => $appointmentId,
                'sender_id' => $user->id,
                'message' => $request->message,
                'timestamp' => $timestamp
            ]);

            return response()->json([
                'id' => $msg->id,
                'appointment_id' => (int)$appointmentId,
                'sender_id' => $user->id,
                'message' => $msg->message,
                'timestamp' => $msg->timestamp,
                'sender_name' => $user->nama,
                'sender_role' => $user->role
            ], 201);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Server error sending message: ' . $e->getMessage()], 500);
        }
    }
}
