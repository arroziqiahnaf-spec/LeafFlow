import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Image,
  Dimensions,
  SafeAreaView,
  StatusBar,
  ActivityIndicator,
  Alert
} from 'react-native';

const { width } = Dimensions.get('window');

// API Server Configuration (falls back to local mock data if not running)
const API_URL = 'http://localhost:8000/api';

// Initial Mock Data
const INITIAL_TOBACCOS = [
  {
    id: 1,
    nama: 'Tembakau Virginia Pamekasan',
    jenis: 'Virginia',
    asal: 'Pamekasan',
    kadar_air: 12,
    stok: 200,
    harga: 38000,
    kualitas: 'Kualitas A',
    foto: 'tobacco',
  },
  {
    id: 2,
    nama: 'Tembakau Na-Oogst Sumenep',
    jenis: 'Na-Oogst',
    asal: 'Sumenep',
    kadar_air: 14,
    stok: 500,
    harga: 45000,
    kualitas: 'Kualitas A',
    foto: 'tobacco',
  },
  {
    id: 3,
    nama: 'Tembakau Rajangan Sampang',
    jenis: 'Rajangan',
    asal: 'Sampang',
    kadar_air: 11,
    stok: 300,
    harga: 35000,
    kualitas: 'Kualitas B',
    foto: 'tobacco',
  }
];

const INITIAL_ORDERS = [
  {
    id: 1,
    invoice: 'INV-2024-05-001',
    user_id: 4,
    user_name: 'PT Gudang Garam',
    tanggal: '2026-05-15',
    total: 7600000, // 200 Kg
    status: 'Selesai',
    items: [
      { nama: 'Tembakau Virginia Pamekasan', qty: 200, harga: 38000 }
    ],
    shipment: {
      resi: 'TRK-MD-09871',
      kurir: 'Truk Logistik LeafFlow',
      tujuan: 'Gudang Sentral Sampang',
      latitude: -7.2000,
      longitude: 113.2500,
      status: 'selesai',
      estimasi_tiba: '15 Mei 2026, 14:00 WIB',
      jarak_km: 0
    }
  },
  {
    id: 2,
    invoice: 'INV-2024-05-002',
    user_id: 4,
    user_name: 'PT Gudang Garam',
    tanggal: '2026-05-16',
    total: 5700000, // 150 Kg
    status: 'Diproses',
    items: [
      { nama: 'Tembakau Virginia Pamekasan', qty: 150, harga: 38000 }
    ],
    shipment: {
      resi: 'TRK-MD-09872',
      kurir: 'Truk Supply Chain LeafFlow',
      tujuan: 'Gudang Utama Pamekasan',
      latitude: -7.1850,
      longitude: 113.3500,
      status: 'dikirim',
      estimasi_tiba: '16 Mei 2026, 10:30 WIB',
      jarak_km: 18
    }
  }
];

const NOTIFICATIONS = [
  { id: 1, title: 'Pesanan Dibuat', body: 'Invoice INV-2024-05-002 berhasil dibuat oleh PT Gudang Garam.', time: '1 jam yang lalu' },
  { id: 2, title: 'Pengiriman Dimulai', body: 'Truk Supply Chain telah berangkat dari lokasi petani Pamekasan.', time: '45 menit yang lalu' },
  { id: 3, title: 'Pembayaran Dikonfirmasi', body: 'Pembayaran untuk INV-2024-05-001 selesai diverifikasi.', time: '1 hari yang lalu' }
];

export default function App() {
  // Navigation & Session State
  const [currentScreen, setCurrentScreen] = useState('Splash'); // Splash, Login, Register, ForgotPassword, Main, DetailPesanan, Tracking
  const [activeTab, setActiveTab] = useState('Beranda'); // Beranda, Stok, Pesanan, Notifikasi, Akun
  const [currentUser, setCurrentUser] = useState(null); // stores user object
  const [screenParams, setScreenParams] = useState(null); // custom payload between screens
  const [offlineMode, setOfflineMode] = useState(true);

  // Core Data Stores (State)
  const [tobaccos, setTobaccos] = useState(INITIAL_TOBACCOS);
  const [orders, setOrders] = useState(INITIAL_ORDERS);
  const [notifications, setNotifications] = useState(NOTIFICATIONS);

  // Search & Filter
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');

  // Input states
  const [loginEmail, setLoginEmail] = useState('');
  const [loginPassword, setLoginPassword] = useState('');
  const [regName, setRegName] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regRole, setRegRole] = useState('petani'); // petani, pengepul, gudang, industri

  // Form states for Petani input
  const [newTobaccoName, setNewTobaccoName] = useState('');
  const [newTobaccoJenis, setNewTobaccoJenis] = useState('Virginia');
  const [newTobaccoAsal, setNewTobaccoAsal] = useState('Pamekasan');
  const [newTobaccoKadar, setNewTobaccoKadar] = useState('');
  const [newTobaccoStok, setNewTobaccoStok] = useState('');
  const [newTobaccoHarga, setNewTobaccoHarga] = useState('');
  const [newTobaccoKualitas, setNewTobaccoKualitas] = useState('Kualitas A');

  // Load backend or check offline connection
  useEffect(() => {
    fetch(API_URL + '/tobaccos')
      .then(res => res.json())
      .then(data => {
        setTobaccos(data);
        setOfflineMode(false);
      })
      .catch(err => {
        console.log('Using offline mock mode: Server is not running.');
        setOfflineMode(true);
      });
  }, []);

  const handleLogin = () => {
    if (!loginEmail || !loginPassword) {
      Alert.alert('Eror', 'Harap isi semua kolom');
      return;
    }

    if (offlineMode) {
      // Offline mock authentication
      let role = 'petani';
      let name = 'Pak Joko (Petani)';
      
      if (loginEmail.includes('pengepul')) {
        role = 'pengepul';
        name = 'H. Maduri (Pengepul)';
      } else if (loginEmail.includes('gudang')) {
        role = 'gudang';
        name = 'Admin Gudang Pamekasan';
      } else if (loginEmail.includes('industri')) {
        role = 'industri';
        name = 'PT Gudang Garam (Industri)';
      }

      setCurrentUser({
        name: name,
        email: loginEmail,
        role: role
      });
      setCurrentScreen('Main');
      setActiveTab('Beranda');
    } else {
      // Connect to Laravel Sanctum
      fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: loginEmail, password: loginPassword })
      })
        .then(res => {
          if (!res.ok) throw new Error('Login Gagal');
          return res.json();
        })
        .then(data => {
          setCurrentUser(data.user);
          setCurrentScreen('Main');
        })
        .catch(err => {
          Alert.alert('Error', 'Email atau password salah.');
        });
    }
  };

  const handleRegister = () => {
    if (!regName || !regEmail || !regPassword) {
      Alert.alert('Eror', 'Harap isi semua kolom');
      return;
    }

    if (offlineMode) {
      setCurrentUser({
        name: regName,
        email: regEmail,
        role: regRole
      });
      setCurrentScreen('Main');
      setActiveTab('Beranda');
    } else {
      fetch(`${API_URL}/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: regName,
          email: regEmail,
          password: regPassword,
          password_confirmation: regPassword,
          role: regRole
        })
      })
        .then(res => res.json())
        .then(data => {
          setCurrentUser(data.user);
          setCurrentScreen('Main');
        })
        .catch(err => {
          Alert.alert('Eror', 'Pendaftaran gagal.');
        });
    }
  };

  const handleInputPanen = () => {
    if (!newTobaccoName || !newTobaccoKadar || !newTobaccoStok || !newTobaccoHarga) {
      Alert.alert('Eror', 'Harap isi semua kolom panen.');
      return;
    }

    const payload = {
      id: tobaccos.length + 1,
      nama: newTobaccoName,
      jenis: newTobaccoJenis,
      asal: newTobaccoAsal,
      kadar_air: parseInt(newTobaccoKadar),
      stok: parseInt(newTobaccoStok),
      harga: parseFloat(newTobaccoHarga),
      kualitas: newTobaccoKualitas,
      foto: 'tobacco'
    };

    setTobaccos([payload, ...tobaccos]);
    Alert.alert('Sukses', 'Hasil panen berhasil diinput!');
    // Reset fields
    setNewTobaccoName('');
    setNewTobaccoKadar('');
    setNewTobaccoStok('');
    setNewTobaccoHarga('');
    setActiveTab('Stok');
  };

  const handlePesanTembakau = (tobacco) => {
    const qty = 100; // default order quantity
    const total = tobacco.harga * qty;
    const invoiceNum = `INV-2026-06-00${orders.length + 1}`;
    
    const newOrder = {
      id: orders.length + 1,
      invoice: invoiceNum,
      user_id: 4,
      user_name: currentUser ? currentUser.name : 'PT Gudang Garam',
      tanggal: new Date().toISOString().split('T')[0],
      total: total,
      status: 'Menunggu',
      items: [
        { nama: tobacco.nama, qty: qty, harga: tobacco.harga }
      ],
      shipment: {
        resi: 'TRK-MD-' + Math.floor(10000 + Math.random() * 90000),
        kurir: 'Truk Supply Chain LeafFlow',
        tujuan: 'Gudang Sentral Sampang',
        latitude: -7.1614,
        longitude: 113.4824,
        status: 'dibuat',
        estimasi_tiba: '18 Juni 2026, 12:00 WIB',
        jarak_km: 35
      }
    };

    setOrders([newOrder, ...orders]);
    setNotifications([
      {
        id: notifications.length + 1,
        title: 'Pesanan Baru Dibuat',
        body: `Pemesanan ${tobacco.nama} sebanyak ${qty} Kg telah diajukan.`,
        time: 'Baru saja'
      },
      ...notifications
    ]);

    Alert.alert('Sukses', `Berhasil memesan ${qty} Kg! Silakan cek di tab Pesanan.`);
    setActiveTab('Pesanan');
  };

  const updateShipmentStatusOffline = (orderId, newStatus) => {
    setOrders(orders.map(o => {
      if (o.id === orderId) {
        const updatedStatus = newStatus === 'selesai' ? 'Selesai' : (newStatus === 'dibuat' ? 'Menunggu' : 'Diproses');
        return {
          ...o,
          status: updatedStatus,
          shipment: {
            ...o.shipment,
            status: newStatus,
            jarak_km: newStatus === 'selesai' ? 0 : (newStatus === 'tiba' ? 1 : 12)
          }
        };
      }
      return o;
    }));
  };

  // Render Splash Screen
  if (currentScreen === 'Splash') {
    return (
      <View style={styles.splashContainer}>
        <StatusBar barStyle="light-content" />
        <View style={styles.splashContent}>
          <Image source={require('./assets/logo.png')} style={styles.splashLogo} />
          <Text style={styles.splashTitle}>LeafFlow</Text>
          <Text style={styles.splashSubtitle}>Digital Supply Chain Tembakau Madura</Text>
        </View>
        <Image source={require('./assets/bg.png')} style={styles.splashBg} />
        <TouchableOpacity style={styles.splashButton} onPress={() => setCurrentScreen('Login')}>
          <Text style={styles.splashButtonText}>Mulai Aplikasi</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Render Login Screen
  if (currentScreen === 'Login') {
    return (
      <ScrollView contentContainerStyle={styles.authContainer}>
        <Image source={require('./assets/logo.png')} style={styles.authLogo} />
        <Text style={styles.authTitle}>Selamat Datang di LeafFlow</Text>
        <Text style={styles.authSubtitle}>Silakan login ke akun rantai pasok Anda</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email</Text>
          <TextInput
            placeholder="petani@leafflow.com / industri@leafflow.com"
            value={loginEmail}
            onChangeText={setLoginEmail}
            style={styles.input}
            autoCapitalize="none"
          />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Password</Text>
          <TextInput
            placeholder="Password"
            value={loginPassword}
            onChangeText={setLoginPassword}
            secureTextEntry
            style={styles.input}
            autoCapitalize="none"
          />
        </View>

        <TouchableOpacity onPress={() => setCurrentScreen('ForgotPassword')}>
          <Text style={styles.forgotText}>Lupa Password?</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.primaryButton} onPress={handleLogin}>
          <Text style={styles.primaryButtonText}>Masuk</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.outlineButton} onPress={() => setCurrentScreen('Register')}>
          <Text style={styles.outlineButtonText}>Daftar Akun Baru</Text>
        </TouchableOpacity>

        <Text style={styles.offlineIndicator}>
          {offlineMode ? "🟢 Offline Demo Mode (Ketik email containing 'pengepul'/'gudang'/'industri' untuk menguji role)" : "🌐 Connected to Laravel API"}
        </Text>
      </ScrollView>
    );
  }

  // Render Register Screen
  if (currentScreen === 'Register') {
    return (
      <ScrollView contentContainerStyle={styles.authContainer}>
        <Text style={styles.authTitle}>Daftar Akun Baru</Text>
        <Text style={styles.authSubtitle}>Pilih peran Anda dalam rantai pasok tembakau</Text>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Nama Lengkap</Text>
          <TextInput placeholder="Contoh: Pak Joko" value={regName} onChangeText={setRegName} style={styles.input} />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email</Text>
          <TextInput placeholder="email@domain.com" value={regEmail} onChangeText={setRegEmail} style={styles.input} autoCapitalize="none" />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Password</Text>
          <TextInput placeholder="Password" value={regPassword} onChangeText={setRegPassword} secureTextEntry style={styles.input} autoCapitalize="none" />
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Peran Rantai Pasok</Text>
          <View style={styles.roleGrid}>
            {['petani', 'pengepul', 'gudang', 'industri'].map((role) => (
              <TouchableOpacity
                key={role}
                style={[styles.roleBtn, regRole === role && styles.roleBtnActive]}
                onPress={() => setRegRole(role)}
              >
                <Text style={[styles.roleBtnText, regRole === role && styles.roleBtnTextActive]}>
                  {role.toUpperCase()}
                </Text>
              </TouchableOpacity>
            ))}
          </View>
        </View>

        <TouchableOpacity style={styles.primaryButton} onPress={handleRegister}>
          <Text style={styles.primaryButtonText}>Daftar Akun</Text>
        </TouchableOpacity>

        <TouchableOpacity style={styles.outlineButton} onPress={() => setCurrentScreen('Login')}>
          <Text style={styles.outlineButtonText}>Kembali ke Login</Text>
        </TouchableOpacity>
      </ScrollView>
    );
  }

  // Forgot Password Screen
  if (currentScreen === 'ForgotPassword') {
    return (
      <View style={[styles.authContainer, { justifyContent: 'center' }]}>
        <Text style={styles.authTitle}>Lupa Password</Text>
        <Text style={styles.authSubtitle}>Masukkan email Anda untuk menerima instruksi reset</Text>
        <TextInput placeholder="email@domain.com" style={styles.input} />
        <TouchableOpacity style={styles.primaryButton} onPress={() => {
          Alert.alert('Link dikirim', 'Instruksi reset password dikirim ke email Anda.');
          setCurrentScreen('Login');
        }}>
          <Text style={styles.primaryButtonText}>Kirim Instruksi</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.outlineButton} onPress={() => setCurrentScreen('Login')}>
          <Text style={styles.outlineButtonText}>Kembali</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // Render Order Detail Screen
  if (currentScreen === 'DetailPesanan') {
    const order = screenParams;
    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => setCurrentScreen('Main')}>
            <Text style={styles.backBtn}>← Kembali</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Detail Pesanan</Text>
          <View style={{ width: 60 }} />
        </View>

        <ScrollView contentContainerStyle={styles.detailContainer}>
          <View style={styles.detailCard}>
            <View style={styles.rowBetween}>
              <Text style={styles.invNumber}>{order.invoice}</Text>
              <View style={[styles.statusBadge, { backgroundColor: order.status === 'Selesai' ? '#E8F5E9' : (order.status === 'Diproses' ? '#FFFDE7' : '#FFE0B2') }]}>
                <Text style={[styles.statusText, { color: order.status === 'Selesai' ? '#1B5E20' : (order.status === 'Diproses' ? '#F57F17' : '#E65100') }]}>
                  {order.status}
                </Text>
              </View>
            </View>
            <Text style={styles.detailSub}>Tanggal Pesan: {order.tanggal}</Text>
            <Text style={styles.detailSub}>Total Pembayaran: Rp{order.total.toLocaleString()}</Text>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Produk Yang Dipesan</Text>
          </View>

          {order.items.map((item, idx) => (
            <View key={idx} style={styles.productRow}>
              <Image source={require('./assets/tobacco.png')} style={styles.smallProductImg} />
              <View style={{ flex: 1, marginLeft: 12 }}>
                <Text style={styles.productName}>{item.nama}</Text>
                <Text style={styles.productQty}>{item.qty} Kg</Text>
                <Text style={styles.productPrice}>Rp{item.harga.toLocaleString()}/Kg</Text>
              </View>
            </View>
          ))}

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Informasi Pengiriman</Text>
          </View>

          <View style={styles.detailCard}>
            <Text style={styles.shipInfoLabel}>Tujuan Gudang: <Text style={styles.shipInfoValue}>{order.shipment?.tujuan || 'Gudang Sentral Pamekasan'}</Text></Text>
            <Text style={styles.shipInfoLabel}>Kurir: <Text style={styles.shipInfoValue}>{order.shipment?.kurir}</Text></Text>
            <Text style={styles.shipInfoLabel}>Nomor Resi: <Text style={styles.shipInfoValue}>{order.shipment?.resi || '-'}</Text></Text>
            <Text style={styles.shipInfoLabel}>Estimasi Tiba: <Text style={styles.shipInfoValue}>{order.shipment?.estimasi_tiba}</Text></Text>
          </View>

          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Status Perjalanan</Text>
          </View>

          <View style={styles.timeline}>
            {[
              { title: 'Pesanan dibuat', done: true },
              { title: 'Dalam pengiriman', done: order.shipment?.status === 'dikirim' || order.shipment?.status === 'tiba' || order.shipment?.status === 'selesai' },
              { title: 'Tiba di gudang', done: order.shipment?.status === 'tiba' || order.shipment?.status === 'selesai' },
              { title: 'Selesai', done: order.shipment?.status === 'selesai' }
            ].map((step, idx) => (
              <View key={idx} style={styles.timelineRow}>
                <View style={[styles.timelineDot, step.done && styles.timelineDotActive]} />
                <Text style={[styles.timelineText, step.done && styles.timelineTextActive]}>{step.title}</Text>
              </View>
            ))}
          </View>

          {order.shipment && (
            <TouchableOpacity style={styles.trackingButton} onPress={() => {
              setScreenParams(order);
              setCurrentScreen('Tracking');
            }}>
              <Text style={styles.trackingButtonText}>🚚 Lacak Lokasi Pengiriman</Text>
            </TouchableOpacity>
          )}
        </ScrollView>
      </SafeAreaView>
    );
  }

  // Render Tracking Screen
  if (currentScreen === 'Tracking') {
    const order = screenParams;
    const shipment = order.shipment;

    return (
      <SafeAreaView style={styles.safeArea}>
        <View style={styles.header}>
          <TouchableOpacity onPress={() => {
            setScreenParams(order);
            setCurrentScreen('DetailPesanan');
          }}>
            <Text style={styles.backBtn}>← Detail</Text>
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Lacak Pengiriman</Text>
          <View style={{ width: 60 }} />
        </View>

        <View style={styles.trackingMapContainer}>
          {/* Simulated Premium SVG Map route visualization */}
          <View style={styles.mockMapContainer}>
            <Text style={styles.mapPinLabel}>🗺️ PETA DIGITAL MADURA</Text>
            
            {/* SVG Path Route Visualizer */}
            <View style={styles.svgMap}>
              {/* Route Line */}
              <View style={styles.mapRouteLine} />
              
              {/* Markers */}
              <View style={[styles.mapMarker, { left: 40, bottom: 50, backgroundColor: '#388E3C' }]}>
                <Text style={styles.markerEmoji}>🌾</Text>
                <Text style={styles.markerText}>Petani</Text>
              </View>

              <View style={[styles.mapMarker, { left: 160, bottom: 90, backgroundColor: '#FF8F00' }]}>
                <Text style={styles.markerEmoji}>🚚</Text>
                <Text style={styles.markerText}>Truk</Text>
              </View>

              <View style={[styles.mapMarker, { right: 40, bottom: 40, backgroundColor: '#0288D1' }]}>
                <Text style={styles.markerEmoji}>🏭</Text>
                <Text style={styles.markerText}>Gudang</Text>
              </View>
            </View>
          </View>

          <View style={styles.trackingDetailsCard}>
            <Text style={styles.trackingOrderInv}>{order.invoice}</Text>
            <Text style={styles.trackingKurirName}>{shipment.kurir}</Text>
            <View style={styles.trackingRow}>
              <View style={styles.trackingColumn}>
                <Text style={styles.trackingLabel}>Jarak Tersisa</Text>
                <Text style={styles.trackingValue}>{shipment.status === 'selesai' ? '0' : shipment.jarak_km} Km</Text>
              </View>
              <View style={styles.trackingColumn}>
                <Text style={styles.trackingLabel}>Estimasi Tiba</Text>
                <Text style={styles.trackingValue}>{shipment.status === 'selesai' ? 'Tiba' : '16 Mei 2026'}</Text>
                <Text style={styles.trackingSubValue}>10:30 WIB</Text>
              </View>
            </View>

            {/* Simulated Live update slider control (highly premium and wows users) */}
            <Text style={styles.simulationTitle}>Simulasi Perjalanan Truk:</Text>
            <View style={styles.simButtonsRow}>
              <TouchableOpacity style={[styles.simBtn, shipment.status === 'dikirim' && styles.simBtnActive]} onPress={() => updateShipmentStatusOffline(order.id, 'dikirim')}>
                <Text style={styles.simBtnText}>Dikirim</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.simBtn, shipment.status === 'tiba' && styles.simBtnActive]} onPress={() => updateShipmentStatusOffline(order.id, 'tiba')}>
                <Text style={styles.simBtnText}>Tiba di Gudang</Text>
              </TouchableOpacity>
              <TouchableOpacity style={[styles.simBtn, shipment.status === 'selesai' && styles.simBtnActive]} onPress={() => updateShipmentStatusOffline(order.id, 'selesai')}>
                <Text style={styles.simBtnText}>Selesai</Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </SafeAreaView>
    );
  }

  // Render Main Pages (Beranda, Stok, Pesanan, Notifikasi, Akun)
  return (
    <SafeAreaView style={styles.safeArea}>
      {/* Header */}
      <View style={styles.header}>
        <View>
          <Text style={styles.welcomeText}>Selamat Datang,</Text>
          <Text style={styles.userName}>{currentUser ? currentUser.name : 'Tamu LeafFlow'}</Text>
          <View style={styles.roleBadgeContainer}>
            <Text style={styles.roleBadgeText}>Peran: {currentUser ? currentUser.role.toUpperCase() : 'TAMU'}</Text>
          </View>
        </View>
        <TouchableOpacity style={styles.bellBtn} onPress={() => setActiveTab('Notifikasi')}>
          <Text style={styles.bellIcon}>🔔</Text>
          {notifications.length > 0 && <View style={styles.bellBadge} />}
        </TouchableOpacity>
      </View>

      <ScrollView contentContainerStyle={styles.mainContainer}>
        {/* TAB 1: BERANDA */}
        {activeTab === 'Beranda' && (
          <View>
            {/* Offline Alert */}
            {offlineMode && (
              <View style={styles.offlineBanner}>
                <Text style={styles.offlineBannerText}>🟢 Berjalan dalam Mode Simulasi (REST API offline)</Text>
              </View>
            )}

            {/* Statistics Cards */}
            <View style={styles.statsGrid}>
              <View style={styles.statsCard}>
                <Text style={styles.statsLabel}>Total Stok</Text>
                <Text style={styles.statsValue}>1.250 Kg</Text>
              </View>
              <View style={styles.statsCard}>
                <Text style={styles.statsLabel}>Pesanan Masuk</Text>
                <Text style={styles.statsValue}>{orders.length} Pesanan</Text>
              </View>
              <View style={styles.statsCard}>
                <Text style={styles.statsLabel}>Pengiriman</Text>
                <Text style={styles.statsValue}>
                  {orders.filter(o => o.status === 'Diproses').length} Proses
                </Text>
              </View>
              <View style={styles.statsCard}>
                <Text style={styles.statsLabel}>Total Transaksi</Text>
                <Text style={styles.statsValue}>Rp{(45750000 + (orders.length > 2 ? orders[0].total : 0)).toLocaleString()}</Text>
              </View>
            </View>

            {/* Dashboard Role Actions */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Modul {currentUser ? currentUser.role.toUpperCase() : 'TAMU'}</Text>
            </View>

            {/* Petani Panel */}
            {currentUser?.role === 'petani' && (
              <View style={styles.rolePanelCard}>
                <Text style={styles.panelTitle}>🌾 Input Hasil Panen Tembakau</Text>
                
                <TextInput placeholder="Nama Tembakau (contoh: Virginia Super)" value={newTobaccoName} onChangeText={setNewTobaccoName} style={styles.panelInput} />
                
                <View style={styles.rowBetween}>
                  <View style={{ flex: 1, marginRight: 8 }}>
                    <Text style={styles.panelInputLabel}>Jenis Tembakau</Text>
                    <View style={styles.pickerContainer}>
                      {['Virginia', 'Na-Oogst', 'Rajangan'].map(opt => (
                        <TouchableOpacity key={opt} style={[styles.pickerOpt, newTobaccoJenis === opt && styles.pickerOptActive]} onPress={() => setNewTobaccoJenis(opt)}>
                          <Text style={[styles.pickerOptText, newTobaccoJenis === opt && styles.pickerOptTextActive]}>{opt}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                  <View style={{ flex: 1 }}>
                    <Text style={styles.panelInputLabel}>Kabupaten Asal</Text>
                    <View style={styles.pickerContainer}>
                      {['Pamekasan', 'Sumenep', 'Sampang'].map(opt => (
                        <TouchableOpacity key={opt} style={[styles.pickerOpt, newTobaccoAsal === opt && styles.pickerOptActive]} onPress={() => setNewTobaccoAsal(opt)}>
                          <Text style={[styles.pickerOptText, newTobaccoAsal === opt && styles.pickerOptTextActive]}>{opt}</Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </View>
                </View>

                <View style={styles.rowBetween}>
                  <TextInput placeholder="Kadar Air (%)" value={newTobaccoKadar} onChangeText={setNewTobaccoKadar} keyboardType="numeric" style={[styles.panelInput, { flex: 1, marginRight: 8 }]} />
                  <TextInput placeholder="Stok (Kg)" value={newTobaccoStok} onChangeText={setNewTobaccoStok} keyboardType="numeric" style={[styles.panelInput, { flex: 1, marginRight: 8 }]} />
                  <TextInput placeholder="Harga / Kg" value={newTobaccoHarga} onChangeText={setNewTobaccoHarga} keyboardType="numeric" style={[styles.panelInput, { flex: 1.5 }]} />
                </View>

                <View style={styles.inputGroup}>
                  <Text style={styles.panelInputLabel}>Grade Kualitas</Text>
                  <View style={styles.pickerContainer}>
                    {['Kualitas A', 'Kualitas B', 'Kualitas C'].map(opt => (
                      <TouchableOpacity key={opt} style={[styles.pickerOpt, newTobaccoKualitas === opt && styles.pickerOptActive]} onPress={() => setNewTobaccoKualitas(opt)}>
                        <Text style={[styles.pickerOptText, newTobaccoKualitas === opt && styles.pickerOptTextActive]}>{opt}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </View>

                <TouchableOpacity style={styles.primaryButton} onPress={handleInputPanen}>
                  <Text style={styles.primaryButtonText}>Simpan & Terbitkan Hasil Panen</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Pengepul Panel */}
            {currentUser?.role === 'pengepul' && (
              <View style={styles.rolePanelCard}>
                <Text style={styles.panelTitle}>📦 Kelola Pembelian Petani</Text>
                <Text style={styles.panelSubText}>Anda dapat melakukan pembelian tembakau langsung dari Petani dan mendistribusikannya ke Gudang Sentral.</Text>
                <TouchableOpacity style={styles.primaryButton} onPress={() => setActiveTab('Stok')}>
                  <Text style={styles.primaryButtonText}>Beli dari Petani</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Gudang Panel */}
            {currentUser?.role === 'gudang' && (
              <View style={styles.rolePanelCard}>
                <Text style={styles.panelTitle}>🏭 Penerimaan Barang & Quality Check</Text>
                <Text style={styles.panelSubText}>Periksa kiriman yang tiba dari pengepul/truk petani dan lakukan quality control kadar air tembakau.</Text>
                <TouchableOpacity style={styles.primaryButton} onPress={() => setActiveTab('Pesanan')}>
                  <Text style={styles.primaryButtonText}>Lihat Daftar Penerimaan</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Industri Panel */}
            {currentUser?.role === 'industri' && (
              <View style={styles.rolePanelCard}>
                <Text style={styles.panelTitle}>🛒 Pemesanan Tembakau</Text>
                <Text style={styles.panelSubText}>Lakukan pembelian tembakau dalam kuantitas besar untuk kebutuhan produksi pabrik rokok/mitra.</Text>
                <TouchableOpacity style={styles.primaryButton} onPress={() => setActiveTab('Stok')}>
                  <Text style={styles.primaryButtonText}>Cari Tembakau & Order</Text>
                </TouchableOpacity>
              </View>
            )}

            {/* Riwayat Transaksi Terbaru */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Riwayat Transaksi Terbaru</Text>
            </View>

            {orders.map((order) => (
              <TouchableOpacity
                key={order.id}
                style={styles.transactionCard}
                onPress={() => {
                  setScreenParams(order);
                  setCurrentScreen('DetailPesanan');
                }}
              >
                <View style={styles.rowBetween}>
                  <Text style={styles.invText}>{order.invoice}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: order.status === 'Selesai' ? '#E8F5E9' : (order.status === 'Diproses' ? '#FFFDE7' : '#FFE0B2') }]}>
                    <Text style={[styles.statusText, { color: order.status === 'Selesai' ? '#1B5E20' : (order.status === 'Diproses' ? '#F57F17' : '#E65100') }]}>
                      {order.status}
                    </Text>
                  </View>
                </View>
                <Text style={styles.transDesc}>{order.items[0]?.nama || 'Pemesanan Tembakau'}</Text>
                <View style={styles.rowBetween}>
                  <Text style={styles.transUser}>{order.user_name || 'Petani Pamekasan'}</Text>
                  <Text style={styles.transPrice}>Rp{order.total.toLocaleString()}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* TAB 2: STOK */}
        {activeTab === 'Stok' && (
          <View>
            {/* Search Bar */}
            <View style={styles.searchContainer}>
              <TextInput
                placeholder="Cari tembakau..."
                value={searchQuery}
                onChangeText={setSearchQuery}
                style={styles.searchInput}
              />
            </View>

            {/* Category Filters */}
            <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.filtersScroll}>
              {['Semua', 'Virginia', 'Na-Oogst', 'Rajangan'].map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={[styles.filterChip, selectedCategory === cat && styles.filterChipActive]}
                  onPress={() => setSelectedCategory(cat)}
                >
                  <Text style={[styles.filterChipText, selectedCategory === cat && styles.filterChipTextActive]}>
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>

            {/* Product Cards */}
            {tobaccos
              .filter(item => selectedCategory === 'Semua' || item.jenis === selectedCategory)
              .filter(item => item.nama.toLowerCase().includes(searchQuery.toLowerCase()))
              .map((item) => (
                <View key={item.id} style={styles.productCard}>
                  <Image source={require('./assets/tobacco.png')} style={styles.productCardImg} />
                  <View style={styles.productCardContent}>
                    <View style={styles.rowBetween}>
                      <Text style={styles.productCardName}>{item.nama}</Text>
                      <View style={styles.qualityBadge}>
                        <Text style={styles.qualityBadgeText}>{item.kualitas}</Text>
                      </View>
                    </View>
                    <Text style={styles.productCardLoc}>📍 Asal: {item.asal}</Text>
                    <Text style={styles.productCardText}>Kadar Air: <Text style={{ color: '#1B5E20', fontWeight: 'bold' }}>{item.kadar_air}%</Text></Text>
                    <Text style={styles.productCardText}>Stok: {item.stok} Kg</Text>
                    <Text style={styles.productCardPrice}>Rp{item.harga.toLocaleString()} / Kg</Text>

                    {currentUser?.role === 'industri' ? (
                      <TouchableOpacity style={styles.buyBtn} onPress={() => handlePesanTembakau(item)}>
                        <Text style={styles.buyBtnText}>🛒 Pesan Sekarang</Text>
                      </TouchableOpacity>
                    ) : (
                      <TouchableOpacity style={styles.detailBtn} onPress={() => Alert.alert(item.nama, `Asal: ${item.asal}\nKualitas: ${item.kualitas}\nKadar Air: ${item.kadar_air}%`)}>
                        <Text style={styles.detailBtnText}>Detail Tembakau</Text>
                      </TouchableOpacity>
                    )}
                  </View>
                </View>
              ))}
          </View>
        )}

        {/* TAB 3: PESANAN */}
        {activeTab === 'Pesanan' && (
          <View>
            <Text style={styles.tabHeading}>Daftar Pesanan</Text>
            {orders.map((order) => (
              <TouchableOpacity
                key={order.id}
                style={styles.orderCard}
                onPress={() => {
                  setScreenParams(order);
                  setCurrentScreen('DetailPesanan');
                }}
              >
                <View style={styles.rowBetween}>
                  <Text style={styles.orderInv}>{order.invoice}</Text>
                  <View style={[styles.statusBadge, { backgroundColor: order.status === 'Selesai' ? '#E8F5E9' : (order.status === 'Diproses' ? '#FFFDE7' : '#FFE0B2') }]}>
                    <Text style={[styles.statusText, { color: order.status === 'Selesai' ? '#1B5E20' : (order.status === 'Diproses' ? '#F57F17' : '#E65100') }]}>
                      {order.status}
                    </Text>
                  </View>
                </View>
                <Text style={styles.orderDate}>Tanggal: {order.tanggal}</Text>
                <Text style={styles.orderTotal}>Total: Rp{order.total.toLocaleString()}</Text>
                <Text style={styles.orderDetailLink}>Lihat detail & lacak →</Text>
              </TouchableOpacity>
            ))}
          </View>
        )}

        {/* TAB 4: NOTIFIKASI */}
        {activeTab === 'Notifikasi' && (
          <View>
            <Text style={styles.tabHeading}>Pemberitahuan</Text>
            {notifications.map((notif) => (
              <View key={notif.id} style={styles.notifCard}>
                <View style={styles.rowBetween}>
                  <Text style={styles.notifTitle}>{notif.title}</Text>
                  <Text style={styles.notifTime}>{notif.time}</Text>
                </View>
                <Text style={styles.notifBody}>{notif.body}</Text>
              </View>
            ))}
          </View>
        )}

        {/* TAB 5: AKUN */}
        {activeTab === 'Akun' && (
          <View style={styles.profileContainer}>
            <View style={styles.avatarCard}>
              <View style={styles.avatarImgPlaceholder}>
                <Text style={styles.avatarText}>{currentUser ? currentUser.name[0] : 'U'}</Text>
              </View>
              <Text style={styles.profileName}>{currentUser ? currentUser.name : 'Pengguna LeafFlow'}</Text>
              <Text style={styles.profileEmail}>{currentUser ? currentUser.email : 'user@leafflow.com'}</Text>
              <View style={styles.profileRoleBadge}>
                <Text style={styles.profileRoleText}>{currentUser ? currentUser.role.toUpperCase() : 'TAMU'}</Text>
              </View>
            </View>

            <TouchableOpacity style={styles.logoutButton} onPress={() => {
              setCurrentUser(null);
              setCurrentScreen('Login');
            }}>
              <Text style={styles.logoutButtonText}>Keluar Akun</Text>
            </TouchableOpacity>
          </View>
        )}
      </ScrollView>

      {/* Bottom Navigation */}
      <View style={styles.bottomNav}>
        {[
          { key: 'Beranda', label: 'Beranda', icon: '🏠' },
          { key: 'Stok', label: 'Stok', icon: '📦' },
          { key: 'Pesanan', label: 'Pesanan', icon: '🛒' },
          { key: 'Notifikasi', label: 'Notifikasi', icon: '🔔' },
          { key: 'Akun', label: 'Akun', icon: '👤' }
        ].map((tab) => (
          <TouchableOpacity
            key={tab.key}
            style={[styles.bottomTab, activeTab === tab.key && styles.bottomTabActive]}
            onPress={() => setActiveTab(tab.key)}
          >
            <Text style={styles.tabIcon}>{tab.icon}</Text>
            <Text style={[styles.tabLabel, activeTab === tab.key && styles.tabLabelActive]}>
              {tab.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  // Global & Safe Area styles
  safeArea: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  splashContainer: {
    flex: 1,
    backgroundColor: '#1B5E20',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 50,
  },
  splashContent: {
    alignItems: 'center',
    marginTop: 80,
  },
  splashLogo: {
    width: 120,
    height: 120,
    resizeMode: 'contain',
  },
  splashTitle: {
    fontSize: 36,
    fontWeight: 'bold',
    color: '#ffffff',
    marginTop: 20,
  },
  splashSubtitle: {
    fontSize: 16,
    color: '#E8F5E9',
    marginTop: 10,
    textAlign: 'center',
  },
  splashBg: {
    width: '100%',
    height: 200,
    resizeMode: 'cover',
    position: 'absolute',
    bottom: 120,
    opacity: 0.6,
  },
  splashButton: {
    backgroundColor: '#ffffff',
    paddingHorizontal: 50,
    paddingVertical: 15,
    borderRadius: 30,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 10,
    elevation: 5,
  },
  splashButtonText: {
    color: '#1B5E20',
    fontSize: 18,
    fontWeight: 'bold',
  },

  // Auth style templates
  authContainer: {
    flexGrow: 1,
    padding: 30,
    backgroundColor: '#ffffff',
    justifyContent: 'center',
  },
  authLogo: {
    width: 80,
    height: 80,
    alignSelf: 'center',
    marginBottom: 20,
  },
  authTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1B5E20',
    textAlign: 'center',
    marginBottom: 8,
  },
  authSubtitle: {
    fontSize: 14,
    color: '#757575',
    textAlign: 'center',
    marginBottom: 30,
  },
  inputGroup: {
    marginBottom: 20,
  },
  label: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#212121',
    marginBottom: 8,
  },
  input: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    backgroundColor: '#FAFAFA',
  },
  forgotText: {
    color: '#1B5E20',
    fontWeight: 'bold',
    textAlign: 'right',
    marginBottom: 24,
  },
  primaryButton: {
    backgroundColor: '#1B5E20',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 16,
  },
  primaryButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  outlineButton: {
    borderWidth: 2,
    borderColor: '#1B5E20',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  outlineButtonText: {
    color: '#1B5E20',
    fontSize: 16,
    fontWeight: 'bold',
  },
  offlineIndicator: {
    fontSize: 12,
    color: '#9E9E9E',
    textAlign: 'center',
    marginTop: 20,
  },
  roleGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    marginTop: 8,
  },
  roleBtn: {
    width: '48%',
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    alignItems: 'center',
    marginBottom: 12,
  },
  roleBtnActive: {
    borderColor: '#1B5E20',
    backgroundColor: '#E8F5E9',
  },
  roleBtnText: {
    color: '#757575',
    fontWeight: 'bold',
  },
  roleBtnTextActive: {
    color: '#1B5E20',
  },

  // Main UI Shell
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: '#ffffff',
    paddingHorizontal: 20,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#EEEEEE',
  },
  welcomeText: {
    fontSize: 12,
    color: '#757575',
  },
  userName: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
  },
  roleBadgeContainer: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 4,
    marginTop: 4,
    alignSelf: 'flex-start',
  },
  roleBadgeText: {
    color: '#1B5E20',
    fontSize: 10,
    fontWeight: 'bold',
  },
  bellBtn: {
    position: 'relative',
    padding: 8,
  },
  bellIcon: {
    fontSize: 22,
  },
  bellBadge: {
    position: 'absolute',
    top: 6,
    right: 6,
    width: 8,
    height: 8,
    backgroundColor: '#D32F2F',
    borderRadius: 4,
  },
  offlineBanner: {
    backgroundColor: '#E8F5E9',
    padding: 12,
    borderRadius: 8,
    marginHorizontal: 16,
    marginTop: 16,
    borderWidth: 1,
    borderColor: '#C8E6C9',
  },
  offlineBannerText: {
    color: '#1B5E20',
    fontWeight: 'bold',
    fontSize: 12,
    textAlign: 'center',
  },

  // Dashboard Statistics Grid
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    padding: 16,
  },
  statsCard: {
    width: '48%',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  statsLabel: {
    fontSize: 12,
    color: '#757575',
    marginBottom: 6,
  },
  statsValue: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1B5E20',
  },

  // Role Action Panels
  rolePanelCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginHorizontal: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  panelTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1B5E20',
    marginBottom: 12,
  },
  panelSubText: {
    fontSize: 13,
    color: '#757575',
    marginBottom: 16,
  },
  panelInput: {
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    padding: 10,
    marginBottom: 12,
    backgroundColor: '#FAFAFA',
  },
  panelInputLabel: {
    fontSize: 11,
    fontWeight: 'bold',
    color: '#757575',
    marginBottom: 4,
  },
  pickerContainer: {
    flexDirection: 'row',
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    overflow: 'hidden',
    marginBottom: 12,
  },
  pickerOpt: {
    flex: 1,
    paddingVertical: 10,
    alignItems: 'center',
    backgroundColor: '#ffffff',
  },
  pickerOptActive: {
    backgroundColor: '#1B5E20',
  },
  pickerOptText: {
    fontSize: 10,
    color: '#757575',
    fontWeight: 'bold',
  },
  pickerOptTextActive: {
    color: '#ffffff',
  },

  // Layout structures
  mainContainer: {
    paddingBottom: 100,
  },
  sectionHeader: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 8,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212121',
  },
  rowBetween: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },

  // Transactions list
  transactionCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 1,
  },
  invText: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1B5E20',
  },
  statusBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  statusText: {
    fontSize: 11,
    fontWeight: 'bold',
  },
  transDesc: {
    fontSize: 13,
    color: '#212121',
    marginTop: 6,
  },
  transUser: {
    fontSize: 12,
    color: '#757575',
    marginTop: 4,
  },
  transPrice: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#212121',
  },

  // Catalog tab templates
  searchContainer: {
    padding: 16,
  },
  searchInput: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  filtersScroll: {
    paddingHorizontal: 16,
    marginBottom: 16,
  },
  filterChip: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#E0E0E0',
    borderRadius: 20,
    marginRight: 10,
  },
  filterChipActive: {
    backgroundColor: '#1B5E20',
  },
  filterChipText: {
    color: '#757575',
    fontWeight: 'bold',
  },
  filterChipTextActive: {
    color: '#ffffff',
  },
  productCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    marginHorizontal: 16,
    marginBottom: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 3,
  },
  productCardImg: {
    width: '100%',
    height: 150,
    resizeMode: 'cover',
  },
  productCardContent: {
    padding: 16,
  },
  productCardName: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212121',
  },
  qualityBadge: {
    backgroundColor: '#E8F5E9',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  qualityBadgeText: {
    color: '#1B5E20',
    fontSize: 11,
    fontWeight: 'bold',
  },
  productCardLoc: {
    fontSize: 12,
    color: '#757575',
    marginTop: 6,
    marginBottom: 6,
  },
  productCardText: {
    fontSize: 12,
    color: '#212121',
    marginBottom: 4,
  },
  productCardPrice: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#1B5E20',
    marginTop: 6,
  },
  buyBtn: {
    backgroundColor: '#1B5E20',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 12,
  },
  buyBtnText: {
    color: '#ffffff',
    fontWeight: 'bold',
  },
  detailBtn: {
    borderWidth: 1,
    borderColor: '#1B5E20',
    borderRadius: 8,
    paddingVertical: 10,
    alignItems: 'center',
    marginTop: 12,
  },
  detailBtnText: {
    color: '#1B5E20',
    fontWeight: 'bold',
  },

  // Order Details Styles
  tabHeading: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
    margin: 16,
  },
  orderCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    borderLeftWidth: 4,
    borderLeftColor: '#1B5E20',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 1,
  },
  orderInv: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#212121',
  },
  orderDate: {
    fontSize: 12,
    color: '#757575',
    marginTop: 6,
  },
  orderTotal: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1B5E20',
    marginTop: 4,
  },
  orderDetailLink: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#1B5E20',
    textAlign: 'right',
    marginTop: 8,
  },
  detailContainer: {
    padding: 16,
  },
  detailCard: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  invNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1B5E20',
  },
  detailSub: {
    fontSize: 13,
    color: '#757575',
    marginTop: 6,
  },
  productRow: {
    flexDirection: 'row',
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 12,
    marginBottom: 12,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 1,
  },
  smallProductImg: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },
  productName: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#212121',
  },
  productQty: {
    fontSize: 12,
    color: '#757575',
    marginTop: 2,
  },
  productPrice: {
    fontSize: 13,
    color: '#1B5E20',
    fontWeight: 'bold',
    marginTop: 2,
  },
  shipInfoLabel: {
    fontSize: 13,
    color: '#757575',
    marginBottom: 6,
  },
  shipInfoValue: {
    fontWeight: 'bold',
    color: '#212121',
  },

  // Timeline
  timeline: {
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  timelineRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
  },
  timelineDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#E0E0E0',
    marginRight: 16,
  },
  timelineDotActive: {
    backgroundColor: '#1B5E20',
  },
  timelineText: {
    fontSize: 14,
    color: '#9E9E9E',
  },
  timelineTextActive: {
    color: '#212121',
    fontWeight: 'bold',
  },
  trackingButton: {
    backgroundColor: '#1B5E20',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
    marginBottom: 30,
  },
  trackingButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  // Tracking view
  trackingMapContainer: {
    flex: 1,
  },
  mockMapContainer: {
    flex: 1,
    minHeight: 280,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
  },
  mapPinLabel: {
    position: 'absolute',
    top: 16,
    backgroundColor: 'rgba(255,255,255,0.9)',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 15,
    fontSize: 11,
    fontWeight: 'bold',
    color: '#1B5E20',
  },
  svgMap: {
    width: '80%',
    height: 160,
    position: 'relative',
  },
  mapRouteLine: {
    position: 'absolute',
    left: 60,
    bottom: 60,
    width: '65%',
    height: 6,
    backgroundColor: '#1B5E20',
    borderRadius: 3,
  },
  mapMarker: {
    position: 'absolute',
    width: 60,
    paddingVertical: 4,
    borderRadius: 10,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  markerEmoji: {
    fontSize: 16,
  },
  markerText: {
    fontSize: 8,
    color: '#ffffff',
    fontWeight: 'bold',
  },
  trackingDetailsCard: {
    backgroundColor: '#ffffff',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 24,
    shadowColor: '#000',
    shadowOpacity: 0.1,
    shadowRadius: 15,
    elevation: 10,
  },
  trackingOrderInv: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
  },
  trackingKurirName: {
    fontSize: 14,
    color: '#757575',
    marginBottom: 16,
  },
  trackingRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginBottom: 20,
  },
  trackingColumn: {
    flex: 1,
  },
  trackingLabel: {
    fontSize: 12,
    color: '#9E9E9E',
    marginBottom: 4,
  },
  trackingValue: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#212121',
  },
  trackingSubValue: {
    fontSize: 11,
    color: '#757575',
  },
  simulationTitle: {
    fontSize: 12,
    fontWeight: 'bold',
    color: '#757575',
    marginBottom: 8,
  },
  simButtonsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  simBtn: {
    flex: 1,
    paddingVertical: 10,
    marginRight: 6,
    borderWidth: 1,
    borderColor: '#E0E0E0',
    borderRadius: 8,
    alignItems: 'center',
  },
  simBtnActive: {
    backgroundColor: '#1B5E20',
    borderColor: '#1B5E20',
  },
  simBtnText: {
    fontSize: 11,
    color: '#757575',
    fontWeight: 'bold',
  },

  // Notification page
  notifCard: {
    backgroundColor: '#ffffff',
    borderRadius: 12,
    padding: 16,
    marginHorizontal: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOpacity: 0.03,
    shadowRadius: 5,
    elevation: 1,
  },
  notifTitle: {
    fontSize: 14,
    fontWeight: 'bold',
    color: '#1B5E20',
  },
  notifTime: {
    fontSize: 11,
    color: '#9E9E9E',
  },
  notifBody: {
    fontSize: 13,
    color: '#424242',
    marginTop: 6,
  },

  // Profile page
  profileContainer: {
    alignItems: 'center',
    padding: 24,
  },
  avatarCard: {
    width: '100%',
    backgroundColor: '#ffffff',
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
    marginBottom: 24,
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 10,
    elevation: 2,
  },
  avatarImgPlaceholder: {
    width: 80,
    height: 80,
    borderRadius: 40,
    backgroundColor: '#E8F5E9',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  avatarText: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#1B5E20',
  },
  profileName: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#212121',
  },
  profileEmail: {
    fontSize: 14,
    color: '#757575',
    marginTop: 4,
  },
  profileRoleBadge: {
    backgroundColor: '#1B5E20',
    paddingHorizontal: 16,
    paddingVertical: 6,
    borderRadius: 20,
    marginTop: 12,
  },
  profileRoleText: {
    color: '#ffffff',
    fontSize: 12,
    fontWeight: 'bold',
  },
  logoutButton: {
    width: '100%',
    backgroundColor: '#D32F2F',
    borderRadius: 12,
    paddingVertical: 16,
    alignItems: 'center',
  },
  logoutButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: 'bold',
  },

  // Bottom navigation styles
  bottomNav: {
    flexDirection: 'row',
    height: 64,
    backgroundColor: '#ffffff',
    borderTopWidth: 1,
    borderTopColor: '#EEEEEE',
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  bottomTab: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    width: width / 5,
  },
  bottomTabActive: {
    borderTopWidth: 2,
    borderTopColor: '#1B5E20',
  },
  tabIcon: {
    fontSize: 20,
  },
  tabLabel: {
    fontSize: 10,
    color: '#757575',
    marginTop: 4,
  },
  tabLabelActive: {
    color: '#1B5E20',
    fontWeight: 'bold',
  },
  backBtn: {
    fontSize: 15,
    fontWeight: 'bold',
    color: '#1B5E20',
    padding: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#212121',
  },
});
