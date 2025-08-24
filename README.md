# NoteFlow - Aplikasi Manajemen Aktivitas Harian

NoteFlow adalah aplikasi React Native modern untuk mengelola aktivitas harian dengan fitur CRUD lengkap, splash screen yang menarik, dan UI yang interaktif.

## 🚀 Fitur Utama

### ✨ Splash Screen
- Animasi loading yang smooth dengan gradient background
- Logo aplikasi dengan efek fade dan scale
- Transisi otomatis ke halaman utama

### 📋 Manajemen Aktivitas (CRUD)
- **Create**: Tambah aktivitas baru dengan detail lengkap
- **Read**: Lihat semua aktivitas dengan filter dan pencarian
- **Update**: Edit aktivitas yang sudah ada
- **Delete**: Hapus aktivitas dengan konfirmasi

### 🎯 Fitur Aktivitas
- **Kategori**: Pekerjaan, Pribadi, Kesehatan, Pendidikan, Sosial, Lainnya
- **Prioritas**: Rendah, Sedang, Tinggi, Mendesak
- **Tanggal & Waktu**: Date/time picker yang user-friendly
- **Status**: Tandai aktivitas sebagai selesai/belum selesai
- **Deskripsi**: Tambahkan detail aktivitas

### 📊 Dashboard & Statistik
- Progress harian dengan persentase penyelesaian
- Statistik kategori aktivitas
- Quick actions untuk akses cepat
- Upcoming activities preview

### 📅 Kalender
- Tampilan kalender visual dengan indikator aktivitas
- Filter aktivitas berdasarkan tanggal
- Timeline aktivitas harian

### 👤 Profil & Pengaturan
- Statistik personal (total, selesai, pending)
- Tingkat penyelesaian aktivitas
- Pengaturan aplikasi
- Manajemen data (export, backup, reset)

## 🛠️ Teknologi yang Digunakan

- **React Native**: Framework mobile cross-platform
- **Expo**: Platform development dan deployment
- **TypeScript**: Type safety dan development experience yang lebih baik
- **Expo Router**: Navigation dengan file-based routing
- **AsyncStorage**: Local storage untuk data persistence
- **Expo Linear Gradient**: Gradient backgrounds yang menarik
- **React Native Vector Icons**: Icon set yang lengkap
- **DateTimePicker**: Date dan time selection

## 📱 Struktur Aplikasi

```
app/
├── (tabs)/                 # Tab navigation
│   ├── index.tsx          # Halaman beranda
│   ├── activities.tsx     # Manajemen aktivitas
│   ├── calendar.tsx       # Tampilan kalender
│   └── profile.tsx        # Profil & pengaturan
├── add-activity.tsx       # Form tambah aktivitas
├── edit-activity.tsx      # Form edit aktivitas
├── index.tsx             # Splash screen
└── _layout.tsx           # Root layout

components/
└── ui/                   # Reusable UI components
    ├── Button.tsx
    ├── ActivityCard.tsx
    └── index.ts

services/
└── ActivityService.ts    # Service untuk CRUD aktivitas

types/
└── Activity.ts          # TypeScript interfaces

utils/
└── helpers.ts           # Utility functions
```

## 🎨 Design System

### Warna Utama
- **Primary**: #667eea (Biru gradient)
- **Secondary**: #764ba2 (Ungu gradient)
- **Success**: #10B981 (Hijau)
- **Danger**: #EF4444 (Merah)
- **Warning**: #F59E0B (Kuning)

### Kategori Warna
- **Pekerjaan**: #3B82F6 (Biru)
- **Pribadi**: #10B981 (Hijau)
- **Kesehatan**: #EF4444 (Merah)
- **Pendidikan**: #8B5CF6 (Ungu)
- **Sosial**: #F59E0B (Kuning)
- **Lainnya**: #6B7280 (Abu-abu)

## 📋 Instalasi & Setup

1. **Clone repository**
   ```bash
   git clone <repository-url>
   cd noteflow
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Jalankan aplikasi**
   ```bash
   npm start
   ```

4. **Test di device**
   - Scan QR code dengan Expo Go (Android)
   - Scan QR code dengan Camera app (iOS)
   - Atau tekan 'w' untuk web preview

## 🔄 State Management

Aplikasi menggunakan AsyncStorage untuk menyimpan data aktivitas secara lokal. Data structure:

```typescript
interface Activity {
  id: string;
  title: string;
  description?: string;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  category: ActivityCategory;
  priority: Priority;
  isCompleted: boolean;
  createdAt: string;
  updatedAt: string;
}
```

## 🎯 Fitur Mendatang

- [ ] Notifikasi push untuk reminder
- [ ] Dark mode support
- [ ] Export data ke CSV/JSON
- [ ] Backup cloud (Google Drive/iCloud)
- [ ] Widget untuk quick access
- [ ] Recurring activities
- [ ] Activity templates
- [ ] Time tracking
- [ ] Analytics & insights

## 🤝 Kontribusi

Kontribusi sangat diterima! Silakan buat issue atau pull request untuk:
- Bug fixes
- Feature improvements
- Documentation updates
- UI/UX enhancements

## 📄 License

MIT License - lihat file LICENSE untuk detail lengkap.

## 👨‍💻 Developer

Dibuat dengan ❤️ menggunakan React Native dan Expo.

---

**NoteFlow** - Kelola aktivitas harian Anda dengan mudah dan menyenangkan!