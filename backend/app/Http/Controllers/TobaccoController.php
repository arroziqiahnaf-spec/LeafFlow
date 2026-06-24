<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Tobacco;

class TobaccoController extends Controller
{
    public function index(Request $request)
    {
        $query = Tobacco::query();

        if ($request->has('search') && $request->search != '') {
            $query->where('nama', 'like', '%' . $request->search . '%')
                  ->orWhere('asal', 'like', '%' . $request->search . '%');
        }

        if ($request->has('jenis') && $request->jenis != '' && $request->jenis != 'Semua') {
            $query->where('jenis', $request->jenis);
        }

        return response($query->orderBy('created_at', 'desc')->get(), 200);
    }

    public function store(Request $request)
    {
        $fields = $request->validate([
            'nama' => 'required|string',
            'jenis' => 'required|string|in:Virginia,Na-Oogst,Rajangan',
            'asal' => 'required|string',
            'kadar_air' => 'required|integer',
            'stok' => 'required|integer',
            'harga' => 'required|numeric',
            'kualitas' => 'required|string|in:Kualitas A,Kualitas B,Kualitas C',
            'foto' => 'nullable|string'
        ]);

        // Default placeholder photo if not uploaded
        if (empty($fields['foto'])) {
            $fields['foto'] = 'https://res.cloudinary.com/demo/image/upload/v1625068000/tobacco1.jpg';
        }

        $tobacco = Tobacco::create($fields);

        return response($tobacco, 201);
    }

    public function show($id)
    {
        $tobacco = Tobacco::find($id);
        if (!$tobacco) {
            return response(['message' => 'Tembakau tidak ditemukan'], 404);
        }
        return response($tobacco, 200);
    }

    public function update(Request $request, $id)
    {
        $tobacco = Tobacco::find($id);
        if (!$tobacco) {
            return response(['message' => 'Tembakau tidak ditemukan'], 404);
        }

        $fields = $request->validate([
            'nama' => 'sometimes|string',
            'jenis' => 'sometimes|string|in:Virginia,Na-Oogst,Rajangan',
            'asal' => 'sometimes|string',
            'kadar_air' => 'sometimes|integer',
            'stok' => 'sometimes|integer',
            'harga' => 'sometimes|numeric',
            'kualitas' => 'sometimes|string|in:Kualitas A,Kualitas B,Kualitas C',
            'foto' => 'sometimes|string'
        ]);

        $tobacco->update($fields);

        return response($tobacco, 200);
    }

    public function destroy($id)
    {
        $tobacco = Tobacco::find($id);
        if (!$tobacco) {
            return response(['message' => 'Tembakau tidak ditemukan'], 404);
        }

        $tobacco->delete();

        return response(['message' => 'Tembakau berhasil dihapus'], 200);
    }
}
