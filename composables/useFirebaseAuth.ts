import { getApps, initializeApp } from 'firebase/app'
import {
  browserLocalPersistence,
  browserSessionPersistence,
  getAuth,
  GoogleAuthProvider,
  onAuthStateChanged,
  setPersistence,
  signInWithPopup,
  signOut,
  type Auth,
  type User
} from 'firebase/auth'
import { doc, getDoc, getFirestore, serverTimestamp, setDoc, type Firestore } from 'firebase/firestore'

const AUTH_USER_NAME_STORAGE_KEY = 'portfolio_auth_user_name'

export const useFirebaseAuth = () => {
  const config = useRuntimeConfig()

  const authUserName = ref('')
  const authError = ref('')
  const isAuthLoading = ref(false)
  const isAuthResolved = ref(false)
  const firebaseAuth = ref<Auth | null>(null)
  const firebaseDb = ref<Firestore | null>(null)

  let removeAuthListener: (() => void) | null = null

  const firebaseReady = computed(() => {
    return Boolean(
      config.public.firebaseApiKey &&
      config.public.firebaseAuthDomain &&
      config.public.firebaseProjectId &&
      config.public.firebaseAppId
    )
  })

  const syncUserInFirestore = async (user: User) => {
    if (!firebaseDb.value) {
      return
    }

    const userRef = doc(firebaseDb.value, 'usuarios', user.uid)
    const userSnapshot = await getDoc(userRef)

    const userData = {
      uid: user.uid,
      displayName: user.displayName ?? '',
      email: user.email ?? '',
      photoURL: user.photoURL ?? '',
      providerId: user.providerData[0]?.providerId ?? 'google.com',
      lastLoginAt: serverTimestamp()
    }

    if (userSnapshot.exists()) {
      await setDoc(userRef, userData, { merge: true })
      return
    }

    await setDoc(
      userRef,
      {
        ...userData,
        createdAt: serverTimestamp()
      },
      { merge: true }
    )
  }

  const initializeFirebaseAuth = async () => {
    if (!firebaseReady.value) {
      authError.value = 'Configura las credenciales de Firebase para activar el inicio de sesión con Google.'
      isAuthResolved.value = true
      return
    }

    if (process.client) {
      const cachedUserName = window.localStorage.getItem(AUTH_USER_NAME_STORAGE_KEY)
      if (cachedUserName) {
        authUserName.value = cachedUserName
      }
    }

    const app =
      getApps()[0] ??
      initializeApp({
        apiKey: config.public.firebaseApiKey,
        authDomain: config.public.firebaseAuthDomain,
        projectId: config.public.firebaseProjectId,
        appId: config.public.firebaseAppId
      })

    firebaseAuth.value = getAuth(app)
    firebaseDb.value = getFirestore(app)

    try {
      await setPersistence(firebaseAuth.value, browserLocalPersistence)
    } catch (error) {
      try {
        await setPersistence(firebaseAuth.value, browserSessionPersistence)
      } catch {
        const message = error instanceof Error ? error.message : 'No se pudo configurar la persistencia de sesión.'
        authError.value = message
      }
    }

    removeAuthListener?.()
    removeAuthListener = onAuthStateChanged(firebaseAuth.value, (user) => {
      authUserName.value = user?.displayName || user?.email?.split('@')[0] || ''

      if (process.client) {
        if (authUserName.value) {
          window.localStorage.setItem(AUTH_USER_NAME_STORAGE_KEY, authUserName.value)
        } else {
          window.localStorage.removeItem(AUTH_USER_NAME_STORAGE_KEY)
        }
      }

      isAuthResolved.value = true
    })
  }

  const loginWithGoogle = async () => {
    if (!firebaseAuth.value) {
      authError.value = 'No se pudo inicializar Firebase Auth. Revisa tus variables de entorno.'
      return false
    }

    authError.value = ''
    isAuthLoading.value = true

    try {
      const provider = new GoogleAuthProvider()
      const credentials = await signInWithPopup(firebaseAuth.value, provider)
      const user = credentials.user

      authUserName.value = user.displayName || user.email?.split('@')[0] || ''

      if (process.client && authUserName.value) {
        window.localStorage.setItem(AUTH_USER_NAME_STORAGE_KEY, authUserName.value)
      }

      try {
        await syncUserInFirestore(user)
      } catch (error) {
        const message = error instanceof Error ? error.message : 'No se pudo guardar el usuario en Firestore.'
        authError.value = `Sesión iniciada, pero falló el guardado en Firestore: ${message}`
      }

      return true
    } catch (error) {
      const message = error instanceof Error ? error.message : 'No se pudo iniciar sesión con Google.'
      authError.value = message
      return false
    } finally {
      isAuthLoading.value = false
    }
  }

  const logout = async () => {
    if (!firebaseAuth.value) {
      authError.value = 'No se pudo cerrar sesión porque Firebase Auth no está disponible.'
      return false
    }

    authError.value = ''

    try {
      await signOut(firebaseAuth.value)
      authUserName.value = ''

      if (process.client) {
        window.localStorage.removeItem(AUTH_USER_NAME_STORAGE_KEY)
      }

      return true
    } catch (error) {
      const message = error instanceof Error ? error.message : 'No se pudo cerrar sesión.'
      authError.value = message
      return false
    }
  }

  onMounted(() => {
    void initializeFirebaseAuth()
  })

  onBeforeUnmount(() => {
    removeAuthListener?.()
    removeAuthListener = null
  })

  return {
    authUserName,
    authError,
    isAuthLoading,
    isAuthResolved,
    firebaseReady,
    initializeFirebaseAuth,
    loginWithGoogle,
    logout
  }
}
