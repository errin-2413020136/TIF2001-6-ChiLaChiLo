const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
const USERNAME_PATTERN = /^[a-zA-Z0-9_.-]{3,30}$/

export function getAuthValidationError({
  mode,
  username = '',
  email = '',
  password = '',
  confirmPassword = '',
}) {
  if (mode === 'register' && !USERNAME_PATTERN.test(username.trim())) {
    return 'Username harus 3-30 karakter dan hanya boleh berisi huruf, angka, titik, garis bawah, atau tanda hubung.'
  }

  if (!EMAIL_PATTERN.test(email.trim())) {
    return 'Masukkan alamat email dengan format yang valid.'
  }

  if (password.length < 8) {
    return 'Kata sandi harus memiliki minimal 8 karakter.'
  }

  if (mode === 'register' && password !== confirmPassword) {
    return 'Konfirmasi kata sandi belum sama.'
  }

  return ''
}
