<?php

namespace App\Http\Controllers;

use App\Models\User;
use App\Models\Pasien;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;

class AuthController extends Controller
{
    // Register Patient
    public function register(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'nama' => 'required|string|max:255',
            'email' => 'required|string|email|max:255|unique:users',
            'password' => 'required|string|min:6',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()->first()], 400);
        }

        try {
            // Create user
            $user = User::create([
                'nama' => $request->nama,
                'email' => $request->email,
                'password' => Hash::make($request->password),
                'role' => 'pasien'
            ]);

            // Create patient details
            Pasien::create([
                'user_id' => $user->id,
                'tanggal_lahir' => $request->tanggal_lahir ?? '',
                'alamat' => $request->alamat ?? '',
                'no_hp' => $request->no_hp ?? ''
            ]);

            return response()->json(['message' => 'Patient registered successfully'], 201);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Server error during registration: ' . $e->getMessage()], 500);
        }
    }

    // Login for all roles
    public function login(Request $request)
    {
        $validator = Validator::make($request->all(), [
            'email' => 'required|string|email',
            'password' => 'required|string',
        ]);

        if ($validator->fails()) {
            return response()->json(['error' => $validator->errors()->first()], 400);
        }

        try {
            $user = User::where('email', $request->email)->first();

            if (!$user || !Hash::check($request->password, $user->password)) {
                return response()->json(['error' => 'Invalid email or password'], 400);
            }

            // Get profile ID based on role
            $profileId = null;
            if ($user->role === 'pasien') {
                $pasien = $user->pasien;
                if ($pasien) {
                    $profileId = $pasien->id;
                }
            } elseif ($user->role === 'dokter') {
                $dokter = $user->dokter;
                if ($dokter) {
                    $profileId = $dokter->id;
                }
            }

            // Create Sanctum Token
            $token = $user->createToken('auth_token')->plainTextToken;

            return response()->json([
                'token' => $token,
                'user' => [
                    'id' => $user->id,
                    'nama' => $user->nama,
                    'email' => $user->email,
                    'role' => $user->role,
                    'profileId' => $profileId
                ]
            ]);
        } catch (\Exception $e) {
            return response()->json(['error' => 'Server error during login: ' . $e->getMessage()], 500);
        }
    }

    // Get current profile details
    public function me(Request $request)
    {
        $user = $request->user();

        $detail = null;
        if ($user->role === 'pasien') {
            $detail = $user->pasien;
        } elseif ($user->role === 'dokter') {
            $detail = $user->dokter;
        }

        return response()->json([
            'user' => [
                'id' => $user->id,
                'nama' => $user->nama,
                'email' => $user->email,
                'role' => $user->role
            ],
            'detail' => $detail ?: (object)[]
        ]);
    }
}
