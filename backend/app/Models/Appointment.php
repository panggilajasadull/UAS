<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Model;

class Appointment extends Model
{
    protected $table = 'appointments';

    protected $fillable = [
        'pasien_id',
        'doctor_id',
        'tanggal_konsultasi',
        'status'
    ];

    public function pasien()
    {
        return $this->belongsTo(Pasien::class, 'pasien_id');
    }

    public function dokter()
    {
        return $this->belongsTo(Dokter::class, 'doctor_id');
    }

    public function payment()
    {
        return $this->hasOne(Payment::class, 'appointment_id');
    }

    public function messages()
    {
        return $this->hasMany(Message::class, 'appointment_id');
    }
}
