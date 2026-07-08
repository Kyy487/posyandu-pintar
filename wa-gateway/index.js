const { Client, LocalAuth } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');
const express = require('express');

const app = express();
app.use(express.json());

// Inisialisasi WhatsApp Client dengan penyimpanan sesi lokal
const client = new Client({
    authStrategy: new LocalAuth(),
    puppeteer: {
        args: ['--no-sandbox', '--disable-setuid-sandbox']
    }
});

// Menampilkan QR Code di terminal saat pertama kali dijalankan
client.on('qr', (qr) => {
    console.log('SCAN QR CODE INI MENGGUNAKAN WHATSAPP ANDA (Sebagai Pengirim):');
    qrcode.generate(qr, { small: true });
});

client.on('ready', () => {
    console.log('✅ WhatsApp Gateway Ready! Siap mengirim pesan.');
});

client.on('auth_failure', () => {
    console.error('❌ Autentikasi gagal. Silakan hapus folder .wwebjs_auth dan coba lagi.');
});

client.initialize();

// Endpoint REST API untuk menerima perintah dari Laravel
app.post('/api/send', async (req, res) => {
    const { phone, message } = req.body;

    if (!phone || !message) {
        return res.status(400).json({ status: 'error', message: 'Nomor HP dan Pesan wajib diisi.' });
    }

    try {
        // Format nomor Indonesia: ubah awalan '0' atau '+62' menjadi '62' lalu tambah '@c.us'
        let formattedPhone = phone.toString().replace(/[^0-9]/g, '');
        if (formattedPhone.startsWith('0')) {
            formattedPhone = '62' + formattedPhone.substring(1);
        }
        
        const waId = `${formattedPhone}@c.us`;
        
        await client.sendMessage(waId, message);
        console.log(`[LOG] Pesan terkirim ke: ${phone}`);
        
        res.json({ status: 'success', message: 'Pesan berhasil dikirim' });
    } catch (error) {
        console.error(`[ERROR] Gagal mengirim ke ${phone}:`, error.message);
        res.status(500).json({ status: 'error', message: error.message });
    }
});

const PORT = 3001;
app.listen(PORT, () => {
    console.log(`🚀 WA Gateway API berjalan di http://localhost:${PORT}`);
});