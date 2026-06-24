<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Shipment;

class ShipmentController extends Controller
{
    public function index()
    {
        return response(Shipment::with('order')->get(), 200);
    }

    public function showByOrder($orderId)
    {
        $shipment = Shipment::where('order_id', $orderId)->first();
        if (!$shipment) {
            return response(['message' => 'Pengiriman tidak ditemukan untuk pesanan ini'], 404);
        }
        return response($shipment, 200);
    }

    public function updateLocation(Request $request, $id)
    {
        $shipment = Shipment::find($id);
        if (!$shipment) {
            return response(['message' => 'Pengiriman tidak ditemukan'], 404);
        }

        $fields = $request->validate([
            'latitude' => 'required|numeric',
            'longitude' => 'required|numeric',
            'status' => 'sometimes|string|in:dibuat,dikirim,tiba,selesai',
            'estimasi_tiba' => 'sometimes|string'
        ]);

        $shipment->update($fields);

        // Update corresponding order status if shipment is done
        if (isset($fields['status']) && $fields['status'] == 'selesai') {
            $order = $shipment->order;
            if ($order) {
                $order->status = 'Selesai';
                $order->save();
            }
        }

        return response($shipment, 200);
    }
}
