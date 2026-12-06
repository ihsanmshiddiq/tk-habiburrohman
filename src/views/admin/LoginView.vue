<script setup>
import { onMounted, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import AppButton from '@/components/common/AppButton.vue'
import AppIcon from '@/components/common/AppIcon.vue'
import AppInput from '@/components/common/AppInput.vue'
import FormField from '@/components/common/FormField.vue'
import { useAuth } from '@/composables/useAuth'
import { isFirebaseConfigured } from '@/firebase'
import { setSeo } from '@/utils/seo'

const route = useRoute()
const router = useRouter()
const { login, loading, error } = useAuth()

const email = ref('')
const password = ref('')
const showPassword = ref(false)
const localError = ref('')

function redirectTarget() {
  const redirect = route.query.redirect
  return typeof redirect === 'string' && redirect.startsWith('/admin') ? redirect : '/admin'
}

async function onSubmit() {
  localError.value = ''
  if (!email.value.trim() || !password.value) {
    localError.value = 'Email dan password wajib diisi.'
    return
  }
  try {
    await login(email.value.trim(), password.value)
    router.push(redirectTarget())
  } catch {
    // Pesan error ditampilkan melalui composable useAuth.
  }
}

onMounted(() => {
  setSeo({ title: 'Masuk Admin', noindex: true })
})
</script>

<template>
  <div class="login">
    <div class="login__panel">
      <div class="login__glow" aria-hidden="true"></div>
      <RouterLink to="/" class="login__brand">
        <img src="/logo-tk-habiburrohman.png" alt="Logo TK Habiburrohman" width="52" height="52" />
        <span>
          <strong>TK Habiburrohman</strong>
          <small>Islamic School Kindergarten</small>
        </span>
      </RouterLink>

      <div class="login__panel-copy">
        <p class="login__eyebrow">Admin CMS</p>
        <h1>Kelola konten website sekolah</h1>
        <p>
          Perbarui profil, program, kegiatan, fasilitas, galeri, pendaftaran, dan pengumuman tanpa
          mengubah kode.
        </p>
      </div>

      <div class="login__panel-footer">
        <AppIcon name="leaf" :size="18" />
        <span>Content-driven, admin-managed.</span>
      </div>
    </div>

    <div class="login__main">
      <div class="login__card">
        <RouterLink to="/" class="login__back">
          <AppIcon name="arrow-left" :size="15" />
          Kembali ke website
        </RouterLink>
        <h2 class="login__title">Masuk ke dashboard</h2>
        <p class="login__subtitle">Gunakan akun admin yang dibuat melalui Firebase Authentication.</p>

        <div v-if="!isFirebaseConfigured" class="login__alert login__alert--warning" role="status">
          <AppIcon name="alert" :size="18" />
          <p>
            Firebase belum dikonfigurasi. Isi file <code>.env</code> sesuai panduan README sebelum
            masuk.
          </p>
        </div>

        <form class="login__form" novalidate @submit.prevent="onSubmit">
          <FormField label="Email" html-for="login-email" required>
            <AppInput
              id="login-email"
              v-model="email"
              type="email"
              icon="mail"
              autocomplete="email"
              placeholder="admin@sekolah.com"
            />
          </FormField>

          <FormField label="Password" html-for="login-password" required>
            <div class="login__password">
              <AppInput
                id="login-password"
                v-model="password"
                :type="showPassword ? 'text' : 'password'"
                icon="lock"
                autocomplete="current-password"
                placeholder="Password admin"
              />
              <button
                type="button"
                class="login__toggle"
                :aria-label="showPassword ? 'Sembunyikan password' : 'Tampilkan password'"
                @click="showPassword = !showPassword"
              >
                <AppIcon :name="showPassword ? 'eye-off' : 'eye'" :size="17" />
              </button>
            </div>
          </FormField>

          <div v-if="localError || error" class="login__alert" role="alert">
            <AppIcon name="alert" :size="18" />
            <p>{{ localError || error }}</p>
          </div>

          <AppButton type="submit" block :loading="loading" :disabled="!isFirebaseConfigured">
            Masuk
          </AppButton>
        </form>

        <p class="login__note">
          Tidak ada registrasi publik. Akun admin dibuat manual, lalu didaftarkan di koleksi
          Firestore <code>admins</code> (ID dokumen = UID akun). Langkahnya ada di README.
        </p>
      </div>
    </div>
  </div>
</template>

<style scoped>
.login {
  min-height: 100vh;
  display: grid;
  grid-template-columns: minmax(0, 0.95fr) minmax(0, 1.05fr);
  background: var(--cream);
}

.login__panel {
  position: relative;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  gap: 2rem;
  padding: clamp(1.75rem, 4vw, 3rem);
  background:
    radial-gradient(circle at 80% 15%, rgba(229, 184, 63, 0.18), transparent 45%),
    linear-gradient(160deg, var(--green-800), var(--green-950));
  color: var(--cream);
}

.login__glow {
  position: absolute;
  right: -120px;
  bottom: -160px;
  width: 460px;
  height: 460px;
  border-radius: 50%;
  background: radial-gradient(circle, rgba(239, 160, 167, 0.22), transparent 65%);
}

.login__brand {
  position: relative;
  display: inline-flex;
  align-items: center;
  gap: 0.7rem;
  color: var(--white);
}

.login__brand img {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  background: var(--white);
  padding: 2px;
}

.login__brand span {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}

.login__brand strong {
  font-family: var(--font-heading);
  font-size: 1rem;
}

.login__brand small {
  font-size: 0.66rem;
  letter-spacing: 0.09em;
  text-transform: uppercase;
  color: var(--gold-300);
}

.login__panel-copy {
  position: relative;
  max-width: 440px;
}

.login__eyebrow {
  margin: 0 0 0.6rem;
  font-family: var(--font-heading);
  font-size: 0.68rem;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--gold-300);
}

.login__panel-copy h1 {
  margin: 0 0 0.8rem;
  color: var(--white);
  font-size: clamp(1.7rem, 3.2vw, 2.4rem);
  line-height: 1.15;
}

.login__panel-copy p {
  margin: 0;
  font-size: 0.925rem;
  line-height: 1.75;
  color: rgba(248, 245, 233, 0.75);
}

.login__panel-footer {
  position: relative;
  display: flex;
  align-items: center;
  gap: 0.45rem;
  font-size: 0.75rem;
  color: rgba(248, 245, 233, 0.55);
}

.login__main {
  display: grid;
  place-items: center;
  padding: clamp(1.5rem, 5vw, 3rem);
}

.login__card {
  width: min(100%, 410px);
}

.login__back {
  display: inline-flex;
  align-items: center;
  gap: 0.35rem;
  margin-bottom: 1.5rem;
  font-size: 0.8rem;
  font-weight: 600;
  color: var(--muted);
}

.login__back:hover {
  color: var(--green-700);
}

.login__title {
  margin: 0 0 0.35rem;
  font-size: 1.6rem;
}

.login__subtitle {
  margin: 0 0 1.5rem;
  font-size: 0.875rem;
  color: var(--muted);
  line-height: 1.6;
}

.login__form {
  display: flex;
  flex-direction: column;
  gap: 1rem;
}

.login__password {
  position: relative;
}

.login__password :deep(input) {
  padding-right: 2.8rem;
}

.login__toggle {
  position: absolute;
  right: 0.35rem;
  top: 50%;
  transform: translateY(-50%);
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border: 0;
  border-radius: 8px;
  background: transparent;
  color: var(--muted);
}

.login__toggle:hover {
  background: var(--cream-200);
  color: var(--ink);
}

.login__alert {
  display: flex;
  align-items: flex-start;
  gap: 0.5rem;
  padding: 0.75rem 0.85rem;
  border-radius: var(--radius-sm);
  border: 1px solid #f0d4d4;
  background: var(--danger-soft);
  color: var(--danger);
}

.login__alert--warning {
  border-color: var(--gold-300);
  background: var(--gold-100);
  color: #7a5c0f;
  margin-bottom: 1rem;
}

.login__alert p {
  margin: 0;
  font-size: 0.82rem;
  line-height: 1.5;
}

.login__alert code {
  background: rgba(255, 255, 255, 0.6);
  padding: 0 0.25rem;
  border-radius: 4px;
}

.login__note {
  margin: 1.25rem 0 0;
  font-size: 0.75rem;
  line-height: 1.6;
  color: var(--muted);
}

.login__note code {
  background: var(--cream-200);
  padding: 0.05rem 0.3rem;
  border-radius: 4px;
}

@media (max-width: 860px) {
  .login {
    grid-template-columns: 1fr;
  }

  .login__panel {
    gap: 1.5rem;
    padding-block: 1.5rem;
  }

  .login__panel-copy h1 {
    font-size: 1.6rem;
  }

  .login__panel-footer {
    display: none;
  }
}
</style>
