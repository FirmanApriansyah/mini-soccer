"use client"

import React, { useState } from 'react';
import Image from 'next/image';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Calendar, Clock, MapPin, CheckCircle2, LayoutDashboard, ListChecks, Receipt, Menu, X, Upload, QrCode, AlertCircle, LogOut } from 'lucide-react';

interface Field {
  id: number;
  name: string;
  type: string;
  price: number;
  available: boolean;
}

interface TimeSlot {
  id: number;
  time: string;
  available: boolean;
}

interface BookingHistory {
  id: number;
  field: Field;
  date: string;
  time: TimeSlot;
  createdAt: string;
  paymentStatus: 'pending' | 'paid' | 'verified';
  paymentProof?: string;
}

type TabType = 'dashboard' | 'booking' | 'history';
type PaymentStep = 'qr' | 'upload' | 'success';

const DashboardClient = () => {
  const [activeTab, setActiveTab] = useState<TabType>('dashboard');
  const [selectedField, setSelectedField] = useState<Field | null>(null);
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [selectedTime, setSelectedTime] = useState<TimeSlot | null>(null);
  const [bookingConfirmed, setBookingConfirmed] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [bookingHistory, setBookingHistory] = useState<BookingHistory[]>([]);
  const [paymentStep, setPaymentStep] = useState<PaymentStep>('qr');
  const [currentBooking, setCurrentBooking] = useState<BookingHistory | null>(null);
  const [uploadedProof, setUploadedProof] = useState<string | null>(null);
  const [showLogoutConfirm, setShowLogoutConfirm] = useState(false);

  const fields: Field[] = [
    { id: 1, name: 'Lapangan A', type: '', price: 150000, available: true },
    { id: 2, name: 'Lapangan B', type: '', price: 150000, available: true },
    { id: 3, name: 'Lapangan C', type: '', price: 80000, available: false },
    { id: 4, name: 'Lapangan D', type: '', price: 200000, available: true },
    { id: 5, name: 'Lapangan E', type: '', price: 120000, available: true },
    { id: 6, name: 'Lapangan F', type: '', price: 100000, available: false },
  ];

  const timeSlots: TimeSlot[] = [
    { id: 1, time: '08:00 - 10:00', available: true },
    { id: 2, time: '10:00 - 12:00', available: true },
    { id: 3, time: '12:00 - 14:00', available: false },
    { id: 4, time: '14:00 - 16:00', available: true },
    { id: 5, time: '16:00 - 18:00', available: true },
    { id: 6, time: '18:00 - 20:00', available: false },
    { id: 7, time: '20:00 - 22:00', available: true },
  ];

  const handleLogout = () => {
    setActiveTab('dashboard');
    setSelectedField(null);
    setSelectedDate('');
    setSelectedTime(null);
    setBookingConfirmed(false);
    setSidebarOpen(false);
    setBookingHistory([]);
    setPaymentStep('qr');
    setCurrentBooking(null);
    setUploadedProof(null);
    setShowLogoutConfirm(false);
  };

  const handleBooking = () => {
    if (selectedField && selectedDate && selectedTime) {
      const newBooking: BookingHistory = {
        id: Date.now(),
        field: selectedField,
        date: selectedDate,
        time: selectedTime,
        createdAt: new Date().toISOString(),
        paymentStatus: 'pending'
      };
      setCurrentBooking(newBooking);
      setBookingConfirmed(true);
      setPaymentStep('qr');
    }
  };

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUploadedProof(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmitPayment = () => {
    if (currentBooking && uploadedProof) {
      const updatedBooking = {
        ...currentBooking,
        paymentStatus: 'verified' as const,
        paymentProof: uploadedProof
      };
      setBookingHistory([updatedBooking, ...bookingHistory]);
      setPaymentStep('success');
    }
  };

  const resetBooking = () => {
    setSelectedField(null);
    setSelectedDate('');
    setSelectedTime(null);
    setBookingConfirmed(false);
    setPaymentStep('qr');
    setCurrentBooking(null);
    setUploadedProof(null);
    setActiveTab('dashboard');
  };

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat('id-ID', {
      style: 'currency',
      currency: 'IDR',
      minimumFractionDigits: 0,
    }).format(price);
  };

  const getAvailableFieldsCount = () => {
    const bookedFieldIds = bookingHistory.map(booking => booking.field.id);
    return fields.filter(field => field.available && !bookedFieldIds.includes(field.id)).length;
  };

  const isFieldBooked = (fieldId: number) => {
    return bookingHistory.some(booking => booking.field.id === fieldId);
  };

  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'booking', label: 'Booking Lapangan', icon: ListChecks },
    { id: 'history', label: 'Riwayat Booking', icon: Receipt },
  ];



  const renderPaymentQR = () => (
    <Card className="bg-white text-black border-2 border-gray-200">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <QrCode className="w-16 h-16 text-black" />
        </div>
        <CardTitle className="text-3xl">Pembayaran</CardTitle>
        <CardDescription className="text-lg text-gray-600">
          Scan QR Code untuk melakukan pembayaran
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="bg-gray-100 p-6 rounded-lg space-y-3">
          <div className="flex items-center gap-3">
            <MapPin className="w-5 h-5" />
            <div>
              <p className="text-sm text-gray-600">Lapangan</p>
              <p className="font-semibold">{currentBooking?.field.name} - {currentBooking?.field.type}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Calendar className="w-5 h-5" />
            <div>
              <p className="text-sm text-gray-600">Tanggal</p>
              <p className="font-semibold">{currentBooking && new Date(currentBooking.date).toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
            </div>
          </div>
          <div className="flex items-center gap-3">
            <Clock className="w-5 h-5" />
            <div>
              <p className="text-sm text-gray-600">Waktu</p>
              <p className="font-semibold">{currentBooking?.time.time}</p>
            </div>
          </div>
          <div className="pt-3 border-t border-gray-300">
            <p className="text-sm text-gray-600">Total Pembayaran</p>
            <p className="text-2xl font-bold">{formatPrice(currentBooking?.field.price || 0)}</p>
          </div>
        </div>

        <div className="bg-white border-4 border-black p-4 rounded-lg">
          <div className="text-center mb-3">
            <p className="font-bold text-lg">Scan QR Code QRIS</p>
            <p className="text-sm text-gray-600">Semua E-Wallet & Mobile Banking</p>
          </div>
          <div className="bg-white rounded-lg flex items-center justify-center">
            <Image 
              src="/code-qr.png" 
              alt="QRIS QR Code" 
              width={384}
              height={384}
              className="w-full max-w-sm mx-auto"
              priority
            />
          </div>
          <div className="mt-3 text-center">
            <p className="text-xs text-gray-500">Scan dengan aplikasi pembayaran Anda</p>
          </div>
        </div>

        <div className="bg-yellow-50 border-2 border-yellow-200 rounded-lg p-4 flex gap-3">
          <AlertCircle className="w-5 h-5 text-yellow-600 shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold text-yellow-900 mb-1">Instruksi Pembayaran:</p>
            <ol className="text-yellow-800 space-y-1 list-decimal list-inside">
              <li>Scan QR Code menggunakan aplikasi e-wallet Anda</li>
              <li>Pastikan nominal pembayaran sesuai</li>
              <li>Setelah pembayaran berhasil, upload bukti transfer</li>
            </ol>
          </div>
        </div>

        <Button 
          onClick={() => setPaymentStep('upload')}
          className="w-full bg-black hover:bg-gray-800 text-white"
        >
          Sudah Bayar, Upload Bukti
        </Button>

        <Button 
          onClick={resetBooking}
          variant="outline"
          className="w-full border-2 border-gray-300 hover:bg-gray-100"
        >
          Batal
        </Button>
      </CardContent>
    </Card>
  );

  const renderPaymentUpload = () => (
    <Card className="bg-white text-black border-2 border-gray-200">
      <CardHeader className="text-center">
        <CardTitle className="text-3xl">Upload Bukti Pembayaran</CardTitle>
        <CardDescription className="text-lg text-gray-600">
          Upload screenshot atau foto bukti transfer Anda
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="bg-gray-100 p-4 rounded-lg">
          <p className="text-sm text-gray-600 mb-1">Total yang harus dibayar</p>
          <p className="text-2xl font-bold">{formatPrice(currentBooking?.field.price || 0)}</p>
        </div>

        <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-gray-400 transition-colors">
          <input
            type="file"
            id="payment-proof"
            accept="image/*"
            onChange={handleFileUpload}
            className="hidden"
          />
          <label htmlFor="payment-proof" className="cursor-pointer">
            {uploadedProof ? (
              <div className="space-y-4">
                <Image 
                  src={uploadedProof} 
                  alt="Bukti Pembayaran" 
                  width={256}
                  height={256}
                  className="max-h-64 mx-auto rounded-lg border-2 border-gray-200"
                />
                <p className="text-sm text-green-600 font-semibold">✓ Bukti pembayaran berhasil diupload</p>
                <Button
                  type="button"
                  variant="outline"
                  className="border-2 border-gray-300"
                  onClick={(e) => {
                    e.preventDefault();
                    document.getElementById('payment-proof')?.click();
                  }}
                >
                  Ganti Gambar
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <Upload className="w-16 h-16 mx-auto text-gray-400" />
                <div>
                  <p className="font-semibold text-lg mb-1">Klik untuk upload</p>
                  <p className="text-sm text-gray-500">atau drag and drop file di sini</p>
                  <p className="text-xs text-gray-400 mt-2">PNG, JPG, atau JPEG (Max. 5MB)</p>
                </div>
              </div>
            )}
          </label>
        </div>

        <div className="bg-blue-50 border-2 border-blue-200 rounded-lg p-4 flex gap-3">
          <AlertCircle className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
          <div className="text-sm text-blue-800">
            <p className="font-semibold mb-1">Pastikan bukti pembayaran:</p>
            <ul className="space-y-1 list-disc list-inside">
              <li>Terlihat jelas dan tidak blur</li>
              <li>Menampilkan nominal yang sesuai</li>
              <li>Menampilkan tanggal dan waktu transaksi</li>
            </ul>
          </div>
        </div>

        <div className="flex gap-3">
          <Button 
            onClick={() => setPaymentStep('qr')}
            variant="outline"
            className="flex-1 border-2 border-gray-300 hover:bg-gray-100"
          >
            Kembali
          </Button>
          <Button 
            onClick={handleSubmitPayment}
            disabled={!uploadedProof}
            className="flex-1 bg-black hover:bg-gray-800 text-white disabled:bg-gray-300 disabled:cursor-not-allowed"
          >
            Submit Bukti Pembayaran
          </Button>
        </div>
      </CardContent>
    </Card>
  );

  const renderPaymentSuccess = () => (
    <Card className="bg-white text-black border-2 border-gray-200">
      <CardHeader className="text-center">
        <div className="flex justify-center mb-4">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center">
            <CheckCircle2 className="w-12 h-12 text-green-600" />
          </div>
        </div>
        <CardTitle className="text-3xl">Pembayaran Berhasil!</CardTitle>
        <CardDescription className="text-lg text-gray-600">
          Bukti pembayaran telah diterima dan sedang diverifikasi
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        <div className="bg-gray-100 p-6 rounded-lg space-y-4">
          <div>
            <p className="text-sm text-gray-600">Booking ID</p>
            <p className="font-bold text-lg">#{currentBooking?.id}</p>
          </div>
          <div className="border-t border-gray-300 pt-3">
            <p className="text-sm text-gray-600 mb-2">Detail Booking</p>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-sm">Lapangan</span>
                <span className="font-semibold">{currentBooking?.field.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Tanggal</span>
                <span className="font-semibold">
                  {currentBooking && new Date(currentBooking.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm">Waktu</span>
                <span className="font-semibold">{currentBooking?.time.time}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-gray-300">
                <span className="text-sm">Total Bayar</span>
                <span className="font-bold text-lg">{formatPrice(currentBooking?.field.price || 0)}</span>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-green-50 border-2 border-green-200 rounded-lg p-4 text-center">
          <p className="text-sm text-green-800">
            <span className="font-semibold">Terima kasih!</span> Kami akan memverifikasi pembayaran Anda dalam 1x24 jam. Notifikasi akan dikirim ke email Anda.
          </p>
        </div>

        <Button 
          onClick={resetBooking}
          className="w-full bg-black hover:bg-gray-800 text-white"
        >
          Kembali ke Dashboard
        </Button>
      </CardContent>
    </Card>
  );

  const renderDashboard = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">Dashboard</h2>
        <Card className="bg-slate-900 text-white text-center font-semibold text-xl">Ringkasan lapangan dan booking hari ini</Card>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        <Card className="bg-white text-black border-2 border-gray-200">
          <CardHeader>
            <CardTitle className="text-lg">Total Lapangan</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold">{fields.length}</p>
          </CardContent>
        </Card>

        <Card className="bg-white text-black border-2 border-gray-200">
          <CardHeader>
            <CardTitle className="text-lg">Tersedia</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold text-green-600">
              {getAvailableFieldsCount()}
            </p>
          </CardContent>
        </Card>

        <Card className="bg-white text-black border-2 border-gray-200">
          <CardHeader>
            <CardTitle className="text-lg">Total Booking</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-4xl font-bold">{bookingHistory.length}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="bg-white text-black border-2 border-gray-200">
        <CardHeader>
          <CardTitle className="text-2xl">Lapangan Tersedia</CardTitle>
          <CardDescription className="text-gray-600">
            Lihat semua lapangan yang tersedia
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
            {fields.map((field) => {
              const isBooked = isFieldBooked(field.id);
              const isAvailable = field.available && !isBooked;
              
              return (
                <div
                  key={field.id}
                  className={`
                    p-4 border-2 rounded-lg transition-all
                    ${!isAvailable ? 'opacity-50 bg-gray-100' : 'bg-white'}
                    border-gray-300
                  `}
                >
                  <div className="flex justify-between items-start mb-2">
                    <div>
                      <h3 className="font-bold text-lg">{field.name}</h3>
                      <p className="text-sm text-gray-600">{field.type}</p>
                    </div>
                    {isAvailable ? (
                      <Badge className="bg-black text-white hover:bg-gray-800">
                        Tersedia
                      </Badge>
                    ) : (
                      <Badge variant="secondary" className="bg-gray-300 text-gray-700">
                        {isBooked ? 'Terbooking' : 'Penuh'}
                      </Badge>
                    )}
                  </div>
                  <p className="text-xl font-bold mt-3">{formatPrice(field.price)}</p>
                  <p className="text-xs text-gray-500">per 2 jam</p>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );

  const renderBooking = () => {
    if (bookingConfirmed) {
      if (paymentStep === 'qr') return renderPaymentQR();
      if (paymentStep === 'upload') return renderPaymentUpload();
      if (paymentStep === 'success') return renderPaymentSuccess();
    }

    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-3xl font-bold mb-2">Booking Lapangan</h2>
          <Card className='bg-slate-900 text-white text-center font-semibold text-xl'>Pilih lapangan dan jadwal untuk booking</Card>
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-6">
            <Card className="bg-white text-black border-2 border-gray-200">
              <CardHeader>
                <CardTitle className="text-2xl">Pilih Lapangan</CardTitle>
                <CardDescription className="text-gray-600">
                  Pilih lapangan yang ingin Anda booking
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid md:grid-cols-2 gap-4">
                  {fields.map((field) => {
                    const isBooked = isFieldBooked(field.id);
                    const isAvailable = field.available && !isBooked;
                    
                    return (
                      <div
                        key={field.id}
                        onClick={() => isAvailable && setSelectedField(field)}
                        className={`
                          p-4 border-2 rounded-lg cursor-pointer transition-all
                          ${!isAvailable ? 'opacity-50 cursor-not-allowed bg-gray-100' : ''}
                          ${selectedField?.id === field.id 
                            ? 'border-black bg-gray-100' 
                            : 'border-gray-300 hover:border-gray-400 bg-white'
                          }
                        `}
                      >
                        <div className="flex justify-between items-start mb-2">
                          <div>
                            <h3 className="font-bold text-lg">{field.name}</h3>
                            <p className="text-sm text-gray-600">{field.type}</p>
                          </div>
                          {isAvailable ? (
                            <Badge className="bg-black text-white hover:bg-gray-800">
                              Tersedia
                            </Badge>
                          ) : (
                            <Badge variant="secondary" className="bg-gray-300 text-gray-700">
                              {isBooked ? 'Terbooking' : 'Penuh'}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xl font-bold mt-3">{formatPrice(field.price)}</p>
                        <p className="text-xs text-gray-500">per 2 jam</p>
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>

            {selectedField && (
              <Card className="bg-white text-black border-2 border-gray-200">
                <CardHeader>
                  <CardTitle className="text-2xl">Pilih Tanggal & Waktu</CardTitle>
                  <CardDescription className="text-gray-600">
                    Tentukan jadwal untuk {selectedField.name}
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold mb-2">Tanggal</label>
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      min={new Date().toISOString().split('T')[0]}
                      className="w-full p-3 border-2 border-gray-300 rounded-lg focus:border-black focus:outline-none"
                    />
                  </div>

                  {selectedDate && (
                    <div>
                      <label className="block text-sm font-semibold mb-2">Waktu</label>
                      <div className="grid grid-cols-2 gap-3">
                        {timeSlots.map((slot) => (
                          <button
                            key={slot.id}
                            onClick={() => slot.available && setSelectedTime(slot)}
                            disabled={!slot.available}
                            className={`
                              p-3 border-2 rounded-lg transition-all text-left
                              ${!slot.available ? 'opacity-50 cursor-not-allowed bg-gray-100' : ''}
                              ${selectedTime?.id === slot.id 
                                ? 'border-black bg-gray-100' 
                                : 'border-gray-300 hover:border-gray-400 bg-white'
                              }
                            `}
                          >
                            <div className="flex items-center gap-2">
                              <Clock className="w-4 h-4" />
                              <span className="font-medium">{slot.time}</span>
                            </div>
                            {!slot.available && (
                              <span className="text-xs text-gray-500 mt-1 block">Tidak tersedia</span>
                            )}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </CardContent>
              </Card>
            )}
          </div>

          <div>
            <Card className="bg-white text-black border-2 border-gray-200 sticky top-6">
              <CardHeader>
                <CardTitle className="text-2xl">Ringkasan Booking</CardTitle>
              </CardHeader>
              <CardContent>
                {!selectedField ? (
                  <div className="text-center py-8 text-gray-500">
                    <MapPin className="w-12 h-12 mx-auto mb-3 opacity-50" />
                    <p>Pilih lapangan untuk memulai booking</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="pb-4 border-b border-gray-200">
                      <p className="text-sm text-gray-600 mb-1">Lapangan</p>
                      <p className="font-semibold">{selectedField.name}</p>
                      <p className="text-sm text-gray-600">{selectedField.type}</p>
                    </div>

                    {selectedDate && (
                      <div className="pb-4 border-b border-gray-200">
                        <p className="text-sm text-gray-600 mb-1">Tanggal</p>
                        <p className="font-semibold">
                          {new Date(selectedDate).toLocaleDateString('id-ID', { 
                            weekday: 'long', 
                            year: 'numeric', 
                            month: 'long', 
                            day: 'numeric' 
                          })}
                        </p>
                      </div>
                    )}

                    {selectedTime && (
                      <div className="pb-4 border-b border-gray-200">
                        <p className="text-sm text-gray-600 mb-1">Waktu</p>
                        <p className="font-semibold">{selectedTime.time}</p>
                      </div>
                    )}

                    <div className="pt-2">
                      <p className="text-sm text-gray-600 mb-1">Total Pembayaran</p>
                      <p className="text-3xl font-bold">{formatPrice(selectedField.price)}</p>
                    </div>

                    <Button
                      onClick={handleBooking}
                      disabled={!selectedDate || !selectedTime}
                      className="w-full bg-black hover:bg-gray-800 text-white disabled:bg-gray-300 disabled:text-gray-500 disabled:cursor-not-allowed"
                    >
                      {!selectedDate || !selectedTime ? 'Lengkapi Data' : 'Lanjut ke Pembayaran'}
                    </Button>

                    <Button
                      onClick={() => {
                        setSelectedField(null);
                        setSelectedDate('');
                        setSelectedTime(null);
                      }}
                      variant="outline"
                      className="w-full border-2 border-gray-300 hover:bg-gray-100"
                    >
                      Reset Pilihan
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  };

  const renderHistory = () => (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold mb-2">Riwayat Booking</h2>
        <Card className='bg-slate-900 text-white text-center font-semibold text-xl'>Lihat semua booking yang telah Anda lakukan</Card>
      </div>

      {bookingHistory.length === 0 ? (
        <Card className="bg-white text-black border-2 border-gray-200">
          <CardContent className="text-center py-12">
            <Receipt className="w-16 h-16 mx-auto mb-4 opacity-50" />
            <p className="text-gray-500 text-lg">Belum ada riwayat booking</p>
            <p className="text-gray-400 text-sm mt-2">Booking akan muncul di sini setelah Anda melakukan booking</p>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-4">
          {bookingHistory.map((booking) => (
            <Card key={booking.id} className="bg-white text-black border-2 border-gray-200">
              <CardContent className="p-6">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <p className="text-xs text-gray-500">Booking ID: #{booking.id}</p>
                    <p className="text-lg font-bold mt-1">{booking.field.name} - {booking.field.type}</p>
                  </div>
                  {booking.paymentStatus === 'verified' ? (
                    <Badge className="bg-green-600 text-white hover:bg-green-700">
                      Verified
                    </Badge>
                  ) : (
                    <Badge className="bg-yellow-500 text-white hover:bg-yellow-600">
                      Pending
                    </Badge>
                  )}
                </div>
                
                <div className="grid md:grid-cols-2 gap-4 mb-4">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm">
                      <Calendar className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-600">Tanggal:</span>
                      <span className="font-semibold">{new Date(booking.date).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm">
                      <Clock className="w-4 h-4 text-gray-500" />
                      <span className="text-gray-600">Waktu:</span>
                      <span className="font-semibold">{booking.time.time}</span>
                    </div>
                  </div>
                  <div className="text-right">
                    <p className="text-sm text-gray-600">Total Pembayaran</p>
                    <p className="font-bold text-2xl">{formatPrice(booking.field.price)}</p>
                  </div>
                </div>

                {booking.paymentProof && (
                  <div className="border-t-2 border-gray-200 pt-4">
                    <p className="text-sm font-semibold mb-2">Bukti Pembayaran:</p>
                    <Image 
                      src={booking.paymentProof} 
                      alt="Bukti Pembayaran" 
                      width={192}
                      height={192}
                      className="max-h-48 rounded-lg border-2 border-gray-200 cursor-pointer hover:border-gray-400 transition-colors"
                      onClick={() => window.open(booking.paymentProof, '_blank')}
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );

  return (
    <div className="flex h-screen bg-black overflow-hidden">
      {showLogoutConfirm && (
        <div className="fixed inset-0 z-100 flex items-center justify-center bg-black/50 backdrop-blur-sm">
          <Card className="w-full max-w-md mx-4 bg-white border-2 border-gray-200">
            <CardHeader>
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center">
                  <LogOut className="w-8 h-8 text-red-600" />
                </div>
              </div>
              <CardTitle className="text-2xl text-center">Konfirmasi Logout</CardTitle>
              <CardDescription className="text-center text-lg">
                Apakah Anda yakin ingin keluar dari aplikasi?
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button
                onClick={handleLogout}
                className="w-full bg-red-600 hover:bg-red-700 text-white"
              >
                Ya, Logout
              </Button>
              <Button
                onClick={() => setShowLogoutConfirm(false)}
                variant="outline"
                className="w-full border-2 border-gray-300 hover:bg-gray-100"
              >
                Batal
              </Button>
            </CardContent>
          </Card>
        </div>
      )}
      
      <aside className={`
        fixed lg:static inset-y-0 left-0 z-50 w-64 bg-white border-r-2 border-gray-200
        transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
      `}>
        <div className="flex flex-col h-full">
          <div className="p-6 border-b-2 border-gray-200">
            <div className="flex items-center justify-between">
              <h1 className="text-3xl font-bold text-black">Mini Soccer</h1>
              <button
                onClick={() => setSidebarOpen(false)}
                className="lg:hidden text-black"
              >
                <X className="w-6 h-6" />
              </button>
            </div>
            <p className="text-md text-gray-600 mt-1">Booking Lapangan</p>
          </div>

          <nav className="flex-1 p-4 space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id as TabType);
                    setSidebarOpen(false);
                  }}
                  className={`
                    w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all
                    ${activeTab === item.id 
                      ? 'bg-black text-white' 
                      : 'text-black hover:bg-gray-100'
                    }
                  `}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="p-4 border-t-2 border-gray-200 space-y-3">
            <button
              onClick={() => setShowLogoutConfirm(true)}
              className="w-full flex items-center justify-center gap-3 px-4 py-3 rounded-lg text-red-600 hover:bg-red-50 transition-all border-2 border-red-200 hover:border-red-300"
            >
              <LogOut className="w-5 h-5" />
              <span className="font-medium">Logout</span>
            </button>
            <p className="text-xs text-gray-500 text-center">© 2025 Mini Soccer</p>
          </div>
        </div>
      </aside>

      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/80 bg-opacity-20 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <main className="flex-1 overflow-auto">
        <div className="lg:hidden bg-white border-b-2 border-gray-200 p-4 flex items-center gap-4">
          <button
            onClick={() => setSidebarOpen(true)}
            className="text-black"
          >
            <Menu className="w-6 h-6" />
          </button>
          <h2 className="text-xl font-bold text-black">Mini Soccer</h2>
        </div>

        <div className="p-6">
          {activeTab === 'dashboard' && renderDashboard()}
          {activeTab === 'booking' && renderBooking()}
          {activeTab === 'history' && renderHistory()}
        </div>
      </main>
    </div>
  );
};

export default DashboardClient;