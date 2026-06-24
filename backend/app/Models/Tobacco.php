<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Factories\HasFactory;
use Illuminate\Database\Eloquent\Model;

class Tobacco extends Model
{
    use HasFactory;

    protected $table = 'tobaccos';

    protected $fillable = [
        'nama',
        'jenis',
        'asal',
        'kadar_air',
        'stok',
        'harga',
        'kualitas',
        'foto',
    ];
}
