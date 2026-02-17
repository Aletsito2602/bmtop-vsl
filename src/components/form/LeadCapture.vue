<template>
  <Transition name="fade">
    <div
      v-show="showPopup"
      class="bg-dark-blur z-1000 fixed inset-0 grid w-full cursor-pointer place-items-center"
      @click="closePopup"
    >
      <div
        @click.stop
        class="relative mx-4 w-full max-w-md cursor-default"
      >
        <div class="surface-base rounded-lg p-8 shadow-xl md:p-10">
          <!-- Formulario -->
          <template v-if="!showCoupon">
            <div class="mb-4 rounded-md bg-accent/10 px-4 py-3 text-center">
              <p class="text-sm font-semibold text-accent">
                Obtene un cupón de $10 de descuento
              </p>
              <p class="text-xs opacity-70">
                para la compra del curso de Barmitzva
              </p>
            </div>

            <h3 class="mb-2 text-xl font-bold">
              Déjanos tus datos y recibí tu cupón
            </h3>
            <p class="mb-6 text-sm opacity-70">
              Completa el formulario y te enviamos tu código de descuento al instante
            </p>

            <form @submit.prevent="submit" class="grid gap-5">
              <div class="input-group">
                <input
                  type="text"
                  name="name"
                  placeholder=" "
                  class="peer"
                  v-model="form.name"
                />
                <label
                  class="peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:left-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-primary"
                >
                  Nombre *
                </label>
              </div>

              <div class="input-group">
                <input
                  type="email"
                  name="email"
                  placeholder=" "
                  class="peer"
                  v-model="form.email"
                />
                <label
                  class="peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:left-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-primary"
                >
                  Correo electrónico *
                </label>
              </div>

              <div class="input-group">
                <input
                  type="text"
                  name="country"
                  placeholder=" "
                  class="peer"
                  v-model="form.country"
                />
                <label
                  class="peer-placeholder-shown:translate-y-0 peer-placeholder-shown:scale-100 peer-focus:left-0 peer-focus:-translate-y-6 peer-focus:scale-75 peer-focus:text-primary"
                >
                  País *
                </label>
              </div>

              <button
                class="btn surface-accent mt-2 w-full"
                type="submit"
                :disabled="!canSubmit"
              >
                Quiero mi cupón de descuento
              </button>
            </form>

            <button
              class="mt-4 block w-full text-center text-xs opacity-40 transition-opacity hover:opacity-70"
              @click="closePopup"
            >
              No gracias, quiero seguir viendo
            </button>
          </template>

          <!-- Cupón revelado -->
          <template v-else>
            <div class="text-center">
              <p class="mb-2 text-sm font-semibold text-accent uppercase tracking-wide">
                Tu cupón de descuento
              </p>
              <h3 class="mb-4 text-2xl font-bold">
                $10 OFF en tu curso de Barmitzva
              </h3>
              <div
                class="coupon-box mx-auto mb-4 cursor-pointer rounded-lg border-2 border-dashed border-accent bg-accent/10 px-6 py-4"
                @click="copyCoupon"
              >
                <p class="text-3xl font-extrabold tracking-widest text-accent">
                  BMTOP10
                </p>
                <p class="mt-1 text-xs opacity-60">
                  {{ copied ? 'Copiado!' : 'Toca para copiar' }}
                </p>
              </div>
              <p class="mb-6 text-sm opacity-70">
                Usá este código al momento de comprar tu curso en BarmitzvaTop
              </p>
              <a
                href="https://barmitzvatop.com"
                target="_blank"
                class="btn surface-accent w-full inline-flex justify-center"
              >
                Ir a BarmitzvaTop y usar mi cupón
              </a>
              <button
                class="mt-4 block w-full text-center text-xs opacity-40 transition-opacity hover:opacity-70"
                @click="closePopup"
              >
                Cerrar
              </button>
            </div>
          </template>
        </div>

        <Loading :loading="loading" />
      </div>
    </div>
  </Transition>
</template>

<script setup>
import { ref, reactive, computed, onMounted, onUnmounted } from "vue";
import { useAsyncValidator } from "@vueuse/integrations/useAsyncValidator";
import Loading from "@components/common/Loading.vue";
import "vue3-toastify/dist/index.css";
import { toast } from "vue3-toastify";

const STORAGE_KEY = "lead_popup_shown";

const showPopup = ref(false);
const showCoupon = ref(false);
const copied = ref(false);
const loading = ref(false);
const triggered = ref(false);

const form = reactive({ name: "", email: "", country: "" });

const rules = {
  email: [{ type: "email", required: true }],
  name: [{ type: "string", required: true }],
  country: [{ type: "string", required: true }],
};

const { pass, isFinished } = useAsyncValidator(form, rules);

const canSubmit = computed(() => {
  return !loading.value && isFinished.value && pass.value;
});

const closePopup = () => {
  showPopup.value = false;
  localStorage.setItem(STORAGE_KEY, "true");
};

const onScroll = () => {
  if (triggered.value) return;

  const scrollTop = window.scrollY;
  const docHeight = document.documentElement.scrollHeight - window.innerHeight;
  const scrollPercent = (scrollTop / docHeight) * 100;

  if (scrollPercent >= 60) {
    triggered.value = true;
    showPopup.value = true;
    window.removeEventListener("scroll", onScroll);
  }
};

onMounted(() => {
  const params = new URLSearchParams(window.location.search);
  if (params.has("popup")) {
    localStorage.removeItem(STORAGE_KEY);
    showPopup.value = true;
    return;
  }
  if (localStorage.getItem(STORAGE_KEY)) return;
  window.addEventListener("scroll", onScroll, { passive: true });
});

onUnmounted(() => {
  window.removeEventListener("scroll", onScroll);
});

const copyCoupon = async () => {
  try {
    await navigator.clipboard.writeText("BMTOP10");
    copied.value = true;
    setTimeout(() => (copied.value = false), 2000);
  } catch {
    copied.value = false;
  }
};

const submit = async () => {
  loading.value = true;

  try {
    const res = await fetch("/api/leads/submit", {
      method: "POST",
      body: JSON.stringify({
        name: form.name,
        email: form.email,
        country: form.country,
      }),
      headers: { "Content-Type": "application/json" },
    });

    const data = await res.json();

    if (data.status === "ok") {
      if (typeof fbq === "function") {
        fbq("track", "Lead");
      }
      showCoupon.value = true;
    } else {
      toast.error("Hubo un error, intenta de nuevo.");
    }
  } catch (e) {
    console.error("Lead submit error:", e);
    toast.error("Hubo un error, intenta de nuevo.");
  } finally {
    loading.value = false;
  }
};
</script>

<style lang="postcss" scoped>
.z-1000 {
  z-index: 1000;
}

.input-group {
  @apply relative isolate;
  input {
    @apply block w-full appearance-none border-0 border-b border-gray-500 bg-transparent px-0 py-2.5 text-sm text-current focus:border-primary focus:outline-none focus:ring-0;
  }
  label {
    @apply pointer-events-none absolute left-0 top-3 z-10 origin-[0] -translate-y-6 scale-75 transform text-sm text-current duration-300;
  }
}
</style>
