<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use App\Models\Order;
use App\Models\Shipment;
use Carbon\Carbon;

class OrderController extends Controller
{
    public function index(Request $request)
    {
        $user = $request->user();
        if (!$user) {
            return response(Order::with(['user', 'shipment'])->orderBy('created_at', 'desc')->get(), 200);
        }

        // Filter based on user role
        if ($user->role == 'industri' || $user->role == 'pengepul') {
            $orders = Order::where('user_id', $user->id)
                ->with(['user', 'shipment'])
                ->orderBy('created_at', 'desc')
                ->get();
        } else {
            // Gudang and Petani see all orders
            $orders = Order::with(['user', 'shipment'])
                ->orderBy('created_at', 'desc')
                ->get();
        }

        return response($orders, 200);
    }

    public function store(Request $request)
    {
        $user = $request->user();
        $fields = $request->validate([
            'total' => 'required|numeric',
            'status' => 'required|string|in:Selesai,Diproses,Menunggu',
            'kurir' => 'sometimes|string',
            'estimasi_tiba' => 'sometimes|string'
        ]);

        // Generate invoice number e.g. INV-2026-06-001
        $dateStr = Carbon::now()->format('Y-m');
        $dateStrOnlyNumbers = str_replace('-', '', $dateStr); // 202606
        $latestOrder = Order::where('invoice', 'like', 'INV-' . $dateStr . '-%')->latest()->first();
        
        $number = 1;
        if ($latestOrder) {
            $parts = explode('-', $latestOrder->invoice);
            $lastNum = (int) end($parts);
            $number = $lastNum + 1;
        }
        
        $invoice = 'INV-' . $dateStr . '-' . str_pad($number, 3, '0', STR_PAD_LEFT);

        $order = Order::create([
            'invoice' => $invoice,
            'user_id' => $user ? $user->id : 4, // PT Gudang Garam ID default if testing
            'tanggal' => Carbon::now()->format('Y-m-d'),
            'total' => $fields['total'],
            'status' => $fields['status']
        ]);

        // Automatically create a shipment tracking item
        $shipment = Shipment::create([
            'order_id' => $order->id,
            'resi' => 'TRK-MD-' . rand(10000, 99999),
            'kurir' => $fields['kurir'] ?? 'Truk Supply Chain LeafFlow',
            'latitude' => -7.1614, // Starts at Petani Pamekasan
            'longitude' => 113.4824,
            'status' => 'dibuat',
            'estimasi_tiba' => $fields['estimasi_tiba'] ?? Carbon::now()->addDays(2)->format('d M Y') . ', 10:30 WIB'
        ]);

        return response(Order::with(['user', 'shipment'])->find($order->id), 201);
    }

    public function show($id)
    {
        $order = Order::with(['user', 'shipment'])->find($id);
        if (!$order) {
            return response(['message' => 'Pesanan tidak ditemukan'], 404);
        }
        return response($order, 200);
    }

    public function updateStatus(Request $request, $id)
    {
        $order = Order::find($id);
        if (!$order) {
            return response(['message' => 'Pesanan tidak ditemukan'], 404);
        }

        $fields = $request->validate([
            'status' => 'required|string|in:Selesai,Diproses,Menunggu'
        ]);

        $order->status = $fields['status'];
        $order->save();

        // Sync with shipment status
        if ($order->shipment) {
            $shipmentStatus = 'dibuat';
            if ($order->status == 'Diproses') {
                $shipmentStatus = 'dikirim';
            } elseif ($order->status == 'Selesai') {
                $shipmentStatus = 'selesai';
            }
            $order->shipment->status = $shipmentStatus;
            $order->shipment->save();
        }

        return response(Order::with(['user', 'shipment'])->find($order->id), 200);
    }
}
