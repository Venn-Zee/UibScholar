// Terjemahan Inggris. Key = teks sumber (Bahasa Indonesia) persis seperti dipakai di t("...").
// Cakupan: autentikasi, onboarding, verifikasi email, approval, syarat & ketentuan, dan portal admin.
const en: Record<string, string> = {
  // ===== Nama peran (ditampilkan di banyak layar) =====
  Dosen: "Lecturer",
  Mahasiswa: "Student",
  Umum: "General",

  // ===== (onboarding)/welcome.tsx =====
  "Jelajahi Penelitian Sivitas UIB": "Explore UIB Academic Community Research",
  "Temukan penelitian dari dosen, mahasiswa, dan alumni dalam satu platform terverifikasi.":
    "Find research from lecturers, students, and alumni in one verified platform.",
  "Temukan Penelitian yang Relevan": "Find Relevant Research",
  "Cari penelitian berdasarkan topik, peneliti, program studi, dan kata kunci dengan mudah.":
    "Easily search research by topic, researcher, study program, and keyword.",
  "Perluas Wawasan Akademik": "Broaden Your Academic Insight",
  "Temukan berbagai penelitian, bandingkan informasi, dan dapatkan wawasan baru untuk mendukung penelitianmu.":
    "Discover a wide range of research, compare information, and gain new insights to support your own research.",
  Mulai: "Get Started",
  Lewati: "Skip",
  Lanjut: "Next",

  // ===== (onboarding)/role.tsx =====
  "Pilih peran kamu": "Choose your role",

  // ===== (auth)/login.tsx =====
  "Terlalu banyak percobaan masuk. Form dikunci sementara.": "Too many sign-in attempts. The form is temporarily locked.",
  "Masukkan identitas dan kata sandi.": "Enter your ID and password.",
  "Identitas atau kata sandi salah.": "Incorrect ID or password.",
  "Sisa {count} percobaan sebelum form dikunci.": "{count} attempt(s) left before the form is locked.",
  "Gagal masuk. Silakan coba kembali.": "Sign-in failed. Please try again.",
  "Masukkan {label} terlebih dahulu.": "Please enter your {label} first.",
  "Jika identitas tersebut terdaftar, tautan atur ulang kata sandi akan dikirim ke email akun kamu. Silakan periksa kotak masuk atau folder spam.":
    "If that ID is registered, a password reset link will be sent to your account email. Please check your inbox or spam folder.",
  "Permintaan atur ulang kata sandi belum dapat diproses. Silakan coba kembali.":
    "Your password reset request could not be processed yet. Please try again.",
  "Masuk sebagai {role}": "Sign in as {role}",
  "Masuk ke Akun Anda": "Sign in to Your Account",
  "Kata sandi": "Password",
  "Terkunci ({countdown})": "Locked ({countdown})",
  Masuk: "Sign In",
  "Terlalu banyak percobaan masuk.": "Too many sign-in attempts.",
  "Form dapat digunakan kembali dalam {countdown}.": "The form can be used again in {countdown}.",
  "Mengirim tautan...": "Sending link...",
  "Lupa kata sandi?": "Forgot password?",
  "Belum punya akun?": "Don't have an account?",
  Daftar: "Sign Up",
  "Gunakan email dan kata sandi.": "Use your email and password.",
  "Gunakan identitas kampus dan kata sandi.": "Use your campus ID and password.",

  // ===== (auth)/register.tsx =====
  "Nama lengkap wajib diisi.": "Full name is required.",
  "Format email tidak valid.": "Invalid email format.",
  "Memeriksa email...": "Checking email...",
  "Email sudah terdaftar.": "This email is already registered.",
  "Email belum berhasil diperiksa.": "The email could not be checked yet.",
  "NIDN harus tepat 10 digit angka.": "NIDN must be exactly 10 digits.",
  "NPM harus tepat 7 digit angka.": "NPM must be exactly 7 digits.",
  "Memeriksa {label}...": "Checking {label}...",
  "{label} sudah terdaftar.": "This {label} is already registered.",
  "{label} belum berhasil diperiksa.": "The {label} could not be checked yet.",
  "{label} tersedia.": "{label} is available.",
  "Kata sandi belum memenuhi semua persyaratan.": "The password does not meet all requirements.",
  "Konfirmasi kata sandi tidak sama.": "Password confirmation does not match.",
  "Gagal memeriksa data registrasi. Coba kembali.": "Failed to check registration data. Please try again.",
  "Registrasi gagal.": "Registration failed.",
  "Daftar sebagai {role}": "Sign up as {role}",
  "Nama lengkap": "Full name",
  "Email tersedia.": "Email is available.",
  "Minimal 8 karakter": "At least 8 characters",
  "Huruf kapital": "Uppercase letter",
  Angka: "Number",
  Simbol: "Symbol",
  "Konfirmasi kata sandi": "Confirm password",
  "Kata sandi cocok.": "Passwords match.",

  // ===== verify-email.tsx =====
  "Gagal mengirim": "Failed to send",
  "Email dikirim": "Email sent",
  "Tautan verifikasi baru telah dikirim.": "A new verification link has been sent.",
  "Verifikasi Email": "Email Verification",
  "Periksa email kamu": "Check your email",
  "Kami mengirim tautan verifikasi ke:": "We sent a verification link to:",
  "Buka email tersebut, lalu tekan tautan Verifikasi Email. Setelah email terverifikasi, UIBScholar akan mengarahkan kamu ke halaman masuk sebagai {role}.":
    "Open that email, then tap the Email Verification link. Once your email is verified, UIBScholar will take you to the sign-in page as {role}.",
  "Periksa juga folder Spam jika email belum terlihat.": "Also check your Spam folder if you can't see the email.",
  "Kirim ulang email": "Resend email",
  "Kembali ke Halaman Masuk": "Back to Sign In",

  // ===== auth/callback.tsx =====
  "Memverifikasi email...": "Verifying email...",
  "Verifikasi gagal.": "Verification failed.",
  "Verifikasi gagal": "Verification failed",
  "Tautan verifikasi tidak valid atau sudah digunakan.": "The verification link is invalid or has already been used.",
  "Ke Halaman Masuk": "Go to Sign In",
  "Email berhasil diverifikasi. Mengarahkan ke halaman masuk...": "Email verified successfully. Redirecting to sign in...",

  // ===== auth/reset-password.tsx =====
  "Huruf kapital (A-Z)": "Uppercase letter (A-Z)",
  "Huruf kecil (a-z)": "Lowercase letter (a-z)",
  "Angka (0-9)": "Number (0-9)",
  "Karakter khusus (!@#$%)": "Special character (!@#$%)",
  "Tautan reset tidak valid. Silakan minta tautan baru.": "The reset link is invalid. Please request a new link.",
  "Sesi pemulihan tidak berhasil dibuat.": "The recovery session could not be created.",
  "Tautan tidak valid atau sudah digunakan.": "The link is invalid or has already been used.",
  "Konfirmasi kata sandi tidak sesuai.": "Password confirmation does not match.",
  "Sesi pemulihan tidak tersedia. Silakan minta tautan baru.": "The recovery session is not available. Please request a new link.",
  "Gagal memperbarui kata sandi.": "Failed to update password.",
  "Pemulihan Akun": "Account Recovery",
  "Memverifikasi tautan pemulihan...": "Verifying recovery link...",
  "Kata Sandi Berhasil Diubah": "Password Changed Successfully",
  "Kata sandi akun kamu sudah berhasil diperbarui. Silakan masuk menggunakan kata sandi baru.":
    "Your account password has been updated successfully. Please sign in with your new password.",
  "Tautan Tidak Valid": "Invalid Link",
  "Verifikasi Pemulihan Akun": "Verify Account Recovery",
  "Tautan reset sudah digunakan, tidak valid, atau kedaluwarsa. Silakan minta tautan baru.":
    "The reset link has already been used, is invalid, or has expired. Please request a new link.",
  "Tekan tombol di bawah untuk memverifikasi tautan dari email sebelum membuat kata sandi baru.":
    "Tap the button below to verify the link from your email before creating a new password.",
  "Verifikasi Tautan": "Verify Link",
  "Minta Tautan Baru": "Request New Link",
  "Buat Kata Sandi Baru": "Create a New Password",
  "Buat kata sandi baru yang kuat untuk akun UIBScholar kamu.": "Create a strong new password for your UIBScholar account.",
  "Kata sandi baru": "New password",
  "Persyaratan kata sandi:": "Password requirements:",
  "Kata sandi memenuhi semua persyaratan.": "The password meets all requirements.",
  "Konfirmasi kata sandi baru": "Confirm new password",
  "Kata sandi belum cocok.": "Passwords do not match yet.",
  "Menyimpan...": "Saving...",
  "Simpan Kata Sandi Baru": "Save New Password",

  // ===== approval.tsx =====
  "Verifikasi Ditolak": "Verification Rejected",
  "Menunggu Persetujuan": "Awaiting Approval",
  "Pihak kampus belum menyetujui verifikasi identitas kamu. Hubungi admin UIBScholar untuk informasi lebih lanjut.":
    "The campus has not approved your identity verification. Contact a UIBScholar admin for more information.",
  "Email kamu sudah terverifikasi. Akun sedang menunggu pemeriksaan dan persetujuan admin kampus. Kamu akan mendapatkan akses setelah akun disetujui.":
    "Your email has been verified. Your account is awaiting review and approval by a campus admin. You will get access once your account is approved.",
  PERAN: "ROLE",
  IDENTITAS: "IDENTITY",
  "Status: Ditolak": "Status: Rejected",
  "Status: Menunggu": "Status: Pending",
  Keluar: "Log Out",

  // ===== terms.tsx =====
  "Syarat & Ketentuan": "Terms & Conditions",
  "Teks Syarat & Ketentuan resmi menunggu dari pihak UIB / LPPM.":
    "The official Terms & Conditions text is pending from UIB / LPPM.",
  "Gambaran prinsip yang sudah disepakati di aplikasi:": "Outline of the principles agreed upon in the app:",
  "UIBScholar menyimpan metadata penelitian dan tautan ke halaman jurnal, bukan file PDF.":
    "UIBScholar stores research metadata and links to journal pages, not PDF files.",
  "Penelitian ditampilkan sebagai Terverifikasi setelah tautan dan metadata diperiksa admin.":
    "Research is shown as Verified after the link and metadata have been checked by an admin.",
  "Pengguna bertanggung jawab atas kebenaran data yang diajukan.": "Users are responsible for the accuracy of the data they submit.",

  // ===== context/auth.tsx (pesan error) =====
  "Periksa identitas dan kata sandi.": "Check your ID and password.",
  "Layanan masuk tidak dapat dihubungi. Silakan coba kembali.": "The sign-in service cannot be reached. Please try again.",
  "Gagal masuk. Periksa kembali data kamu.": "Sign-in failed. Please check your details.",
  "Sesi masuk tidak berhasil diterima.": "The sign-in session was not received successfully.",
  "Sesi masuk tidak ditemukan.": "Sign-in session not found.",
  "Profil tidak ditemukan. Silakan hubungi administrator.": "Profile not found. Please contact the administrator.",
  "Peran akun tidak sesuai pilihan.": "The account role does not match the selected role.",
  "Email wajib diisi.": "Email is required.",
  "NPM/NIDN wajib diisi.": "NPM/NIDN is required.",
  "Kata sandi minimal 8 karakter.": "Password must be at least 8 characters.",

  // ===== admin/login.tsx =====
  "Email dan kata sandi wajib diisi.": "Email and password are required.",
  "Akun ini tidak memiliki akses administrator.": "This account does not have administrator access.",
  "Email atau kata sandi salah.": "Incorrect email or password.",
  "Email belum diverifikasi.": "Email has not been verified.",
  "Terjadi kesalahan saat masuk sebagai administrator.": "An error occurred while signing in as administrator.",
  "Masuk Admin": "Admin Sign In",
  "Portal Administrator": "Administrator Portal",
  "Masuk Administrator": "Administrator Sign In",
  "Masuk untuk mengelola verifikasi akun kampus.": "Sign in to manage campus account verification.",
  "Email Administrator": "Administrator email",
  "Memeriksa akun...": "Checking account...",
  "Masuk sebagai Administrator": "Sign In as Administrator",
  "Kembali ke halaman utama": "Back to home page",
  "UIBScholar · Akses Administrator": "UIBScholar · Administrator Access",

  // ===== admin/index.tsx =====
  "Gagal memuat data pengguna.": "Failed to load user data.",
  "Gagal memperbarui status pengguna.": "Failed to update user status.",
  "Memeriksa akses administrator...": "Checking administrator access...",
  "Dasbor Admin": "Admin Dashboard",
  "Kelola verifikasi akun sivitas akademika UIB.": "Manage account verification for the UIB academic community.",
  "Status Pendaftaran": "Registration Status",
  Menunggu: "Pending",
  Disetujui: "Approved",
  Ditolak: "Rejected",
  "Cari Pengguna": "Search Users",
  "Nama, NPM/NIDN, atau email...": "Name, NPM/NIDN, or email...",
  "{count} pengguna": "{count} user(s)",
  "Tidak ada pengguna": "No users",
  "Data akan muncul otomatis saat tersedia.": "Data will appear automatically when available.",
  "Nama belum tersedia": "Name not available",
  "NPM / NIDN / Identitas": "NPM / NIDN / ID",
  "Tidak tersedia": "Not available",
  "Tanggal Pendaftaran": "Registration Date",
  "Cabut Persetujuan": "Revoke Approval",
  "Setujui Kembali": "Approve Again",
  Setujui: "Approve",
  Tolak: "Reject",
};

export default en;
