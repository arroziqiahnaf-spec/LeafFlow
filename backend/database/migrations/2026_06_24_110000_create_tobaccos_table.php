<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::create('tobaccos', function (Blueprint $table) {
            $table->id();
            $table->string('nama');
            $table->string('jenis'); // Virginia, Na-Oogst, Rajangan
            $table->string('asal'); // Pamekasan, Sumenep, Sampang, Bangkalan
            $table->integer('kadar_air'); // e.g. 12 for 12%
            $table->integer('stok'); // in Kg
            $table->double('harga', 15, 2); // Price per Kg
            $table->string('kualitas'); // Kualitas A, Kualitas B, Kualitas C
            $table->text('foto')->nullable(); // image url or base64 representation
            $table->timestamps();
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::dropIfExists('tobaccos');
    }
};
